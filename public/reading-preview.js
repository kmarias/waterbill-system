// Shows "25 m³, about ₱450.00" under the reading field as the clerk types.
const field = document.querySelector('#current_reading');
if (field) {
  const preview = document.createElement('p');
  preview.className = 'hint';
  field.after(preview);

  const update = () => {
    const used = Number(field.value) - Number(field.dataset.previous);
    if (!field.value || used < 0) { preview.textContent = ''; return; }
    const amount = 150 + Math.max(0, used - 10) * 20;
    preview.textContent = used + ' m³, about ₱' + amount.toFixed(2);
  };

  field.addEventListener('input', update);
}
