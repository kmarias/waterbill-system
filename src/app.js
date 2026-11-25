const path = require('path');
const express = require('express');
const db = require('./db');
const { computeAmount, dueDate, MIN_CHARGE, FREE_M3, RATE } = require('./billing');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(express.urlencoded({ extended: false }));                 // read form fields
app.use(express.static(path.join(__dirname, '..', 'public')));   // style.css, reading-preview.js

const MESSAGES = { created: 'Customer added.', bill: 'Bill created.', paid: 'Bill marked as paid.' };
const ACCOUNT_NO = /^WB-\d{4}$/;
const pad = (n) => String(n).padStart(2, '0');
const thisPeriod = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1);  // "2026-11", local time
// Water rates, so the reading preview in the browser uses the same numbers as billing.js
app.locals.rates = { MIN_CHARGE, FREE_M3, RATE };
// Show a date as YYYY-MM-DD, whether the database returned text or a Date
app.locals.day = (d) => (d instanceof Date ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) : String(d).slice(0, 10));

// Staff password (HTTP Basic auth). Off when STAFF_PASSWORD is empty, for example on your laptop.
app.use((req, res, next) => {
  const password = process.env.STAFF_PASSWORD;
  if (!password || req.path === '/health' || req.path === '/metrics') return next();
  const [scheme, encoded] = (req.headers.authorization || '').split(' ');
  const given = scheme === 'Basic' ? Buffer.from(encoded || '', 'base64').toString() : '';
  if (given === 'staff:' + password) return next();
  res.set('WWW-Authenticate', 'Basic realm="WaterBill"').status(401).send('Staff only');
});

// The message after a redirect, such as ?msg=paid
app.use((req, res, next) => {
  res.locals.message = MESSAGES[req.query.msg] || null;
  res.locals.section = req.path.startsWith('/customers') ? 'customers' : req.path === '/' ? 'dashboard' : '';
  next();
});

// F5: the dashboard
app.get('/', async (req, res) => {
  const count = async (query) => Number((await query.count({ n: '*' }).first()).n);
  const paid = await db('bills').where('status', 'paid')
    .where('paid_at', '>=', thisPeriod() + '-01').sum({ total: 'amount' }).first();
  res.render('dashboard', {
    customers: await count(db('customers')),
    unpaid: await count(db('bills').where('status', 'unpaid')),
    overdue: await count(db('bills').where('status', 'overdue')),
    collected: Number(paid.total || 0),
  });
});

// F1: list, search and add customers
async function findCustomers(q) {
  const query = db('customers').orderBy('name').limit(50);
  if (q) {
    const like = '%' + q.toLowerCase() + '%';
    query.whereRaw('LOWER(name) LIKE ?', [like]).orWhereRaw('LOWER(account_no) LIKE ?', [like]);
  }
  return query;
}

app.get('/customers', async (req, res) => {
  const q = String(req.query.q || '').trim();
  res.render('customers', { customers: await findCustomers(q), q, errors: {}, old: {} });
});

app.post('/customers', async (req, res) => {
  const old = {
    account_no: String(req.body.account_no || '').trim().toUpperCase(),
    name: String(req.body.name || '').trim(),
    address: String(req.body.address || '').trim(),
  };
  const errors = {};
  if (!ACCOUNT_NO.test(old.account_no)) errors.account_no = 'Use the format WB-0001.';
  else if (await db('customers').where('account_no', old.account_no).first()) errors.account_no = 'This account number is already used.';
  if (!old.name) errors.name = 'Enter the name.';
  else if (/[<>{}]/.test(old.name)) errors.name = 'Names cannot contain < > { or }.';
  if (!old.address) errors.address = 'Enter the address.';
  else if (/[<>{}]/.test(old.address)) errors.address = 'Addresses cannot contain < > { or }.';
  if (Object.keys(errors).length) {
    return res.status(422).render('customers', { customers: await findCustomers(''), q: '', errors, old });
  }
  await db('customers').insert(old);
  const customer = await db('customers').where('account_no', old.account_no).first();
  res.redirect('/customers/' + customer.id + '?msg=created');
});

// One customer, their bills, and the reading the next bill starts from
async function customerPage(id) {
  const customer = await db('customers').where({ id }).first();
  if (!customer) return null;
  const bills = await db('bills').where('customer_id', customer.id).orderBy('period', 'desc');
  return { customer, bills, previous: bills.length ? bills[0].current_reading : 0 };
}

app.get('/customers/:id', async (req, res) => {
  const page = await customerPage(req.params.id);
  if (!page) return res.status(404).send('Customer not found');
  res.render('customer', { ...page, error: null });
});

// F2, F3: a meter reading creates a bill
app.post('/customers/:id/bills', async (req, res) => {
  const page = await customerPage(req.params.id);
  if (!page) return res.status(404).send('Customer not found');

  const raw = String(req.body.current_reading || '').trim();
  const current = raw === '' ? NaN : Number(raw);
  const period = thisPeriod();
  let error = null;
  if (!Number.isInteger(current) || current < page.previous) error = 'The reading must be a whole number, at least ' + page.previous + '.';
  else if (page.bills.some((b) => b.period === period)) error = 'This customer already has a bill for ' + period + '.';
  if (error) return res.status(422).render('customer', { ...page, error });

  const consumption = current - page.previous;
  await db('bills').insert({
    customer_id: page.customer.id,
    period,
    previous_reading: page.previous,
    current_reading: current,
    consumption,
    amount: computeAmount(consumption),
    status: 'unpaid',
    due_date: dueDate(),
  });
  res.redirect('/customers/' + page.customer.id + '?msg=bill');
});

// F4: mark a bill paid (idempotent: paying twice changes nothing)
app.post('/bills/:id/pay', async (req, res) => {
  const bill = await db('bills').where({ id: req.params.id }).first();
  if (!bill) return res.status(404).send('Bill not found');
  if (bill.status !== 'paid') {
    await db('bills').where({ id: bill.id }).update({ status: 'paid', paid_at: db.fn.now() });
  }
  res.redirect('/customers/' + bill.customer_id + '?msg=paid');
});

// Health check for load balancers, Kubernetes and monitors
app.get('/health', async (req, res) => {
  try {
    await db.raw('SELECT 1');
    res.json({ status: 'ok', db: 'ok' });
  } catch {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});

module.exports = app;
