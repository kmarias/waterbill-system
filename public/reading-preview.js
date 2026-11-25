// Shows "25 m³, about ₱450.00" under the reading field as the clerk types.
// The rates come from the page (data-* attributes set from src/billing.js), so they never drift.
const field = document.querySelector('#current_reading');
if (field) {
  const preview = document.createElement('p');
  preview.className = 'hint';
  preview.setAttribute('aria-live', 'polite');
  field.after(preview);

  const { previous, minCharge, freeM3, rate } = field.dataset;
  const update = () => {
    const used = Number(field.value) - Number(previous);
    if (!field.value || used < 0) { preview.textContent = ''; return; }
    const amount = Number(minCharge) + Math.max(0, used - Number(freeM3)) * Number(rate);
    preview.textContent = used + ' m³, about ₱' + amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  field.addEventListener('input', update);
}
