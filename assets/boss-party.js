for (const card of document.querySelectorAll('#boss-party')) {
const controls = card.querySelector('.party-controls');
const size = card.querySelector('#party-size');
const format = new Intl.NumberFormat(document.documentElement.lang);
const groups = new Map(Array.from(card.querySelectorAll('[data-groups]'), input => [input, JSON.parse(input.dataset.groups)]));
const rows = card.querySelectorAll('dl div');
function render() {
const values = groups.get(controls.querySelector(':checked'))[size.valueAsNumber - 1];
controls.querySelector('b').textContent = size.value;
rows.forEach((row, index) => {
row.querySelector('dd').textContent = format.format(values[index]);
const bar = row.querySelector('meter');
bar.max = values[values.length - 1];
bar.value = values[index];
});
}
controls.addEventListener('input', render);
render();
card.querySelector('.party-example').hidden = true;
controls.hidden = false;
}