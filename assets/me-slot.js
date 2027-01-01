for (const demo of document.querySelectorAll('#me-slot')) {
const controls = demo.querySelector('.slot-inputs');
const slot = controls.querySelector('input[type=range]');
const limit = Number(slot.max);
const results = demo.querySelectorAll('.slot-result');
function compare() {
const available = Number(controls.querySelector(':checked').value);
const stack = Math.min(available, limit);
const existing = slot.valueAsNumber;
controls.querySelector('b').textContent = existing;
results.forEach((row, index) => {
const wanted = index === 0 ? stack : Math.ceil(stack / 2);
const moved = Math.min(wanted, limit - existing);
row.querySelector('.slot-after').textContent = existing + moved;
row.querySelector('.slot-moved').textContent = moved;
row.querySelector('.slot-left').textContent = available - moved;
const [old, added] = row.querySelectorAll('i');
old.style.width = (100 * existing / limit) + '%';
added.style.width = (100 * moved / limit) + '%';
});
}
controls.addEventListener('input', compare);
compare();
demo.querySelector('.slot-example').hidden = true;
controls.hidden = false;
}