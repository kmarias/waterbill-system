// npm run seed: three sample customers for development
const db = require('./db');

const customers = [
  { account_no: 'WB-0001', name: 'Ana Reyes', address: 'Purok 1, San Isidro' },
  { account_no: 'WB-0002', name: 'Ben Cruz', address: 'Purok 2, San Isidro' },
  { account_no: 'WB-0003', name: 'Carmen Dizon', address: 'Purok 3, San Isidro' },
];

(async () => {
  for (const c of customers) {
    const exists = await db('customers').where('account_no', c.account_no).first();
    if (!exists) await db('customers').insert(c);
  }
  console.log('Seeded', customers.length, 'customers');
  await db.destroy();
})();
