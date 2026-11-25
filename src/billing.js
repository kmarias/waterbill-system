// Constants: values that never change
const MIN_CHARGE = 150;   // pesos, covers the first 10 m3
const FREE_M3 = 10;
const RATE = 20;          // pesos per m3 above 10
const DUE_DAYS = 15;

// A function with a check on its input
function computeAmount(consumption) {
  if (!Number.isInteger(consumption) || consumption < 0) {
    throw new RangeError('consumption must be a whole number, 0 or more');
  }
  const excess = Math.max(0, consumption - FREE_M3);
  return MIN_CHARGE + excess * RATE;
}

// Dates: the due date is 15 days after "from", as "YYYY-MM-DD" in local time
function dueDate(from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + DUE_DAYS);
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

// Export what other files may use
module.exports = { computeAmount, dueDate, MIN_CHARGE, FREE_M3, RATE, DUE_DAYS };
