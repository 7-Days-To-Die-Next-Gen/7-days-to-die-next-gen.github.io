for (const panel of document.querySelectorAll('.casting-live')) {
const count = panel.querySelector('input[type=number]');
const fields = panel.querySelectorAll('output span');
const hint = panel.querySelector('output em');
const numbers = new Intl.NumberFormat(document.documentElement.lang);
function update() {
const valid = count.validity.valid;
count.setAttribute('aria-invalid', String(!valid));
hint.hidden = valid;
for (const field of fields) field.hidden = !valid;
if (!valid) return;
const recipe = panel.querySelector('input:checked').dataset;
const size = Number(recipe.size);
const bars = count.valueAsNumber;
const batches = Math.floor(bars / size);
const singles = bars % size;
const cost = batches * Number(recipe.iron) + singles * Number(recipe.one);
const lines = [];
if (batches) lines.push(numbers.format(batches) + ' × ' + size);
if (singles) lines.push(numbers.format(singles) + ' × 1');
const results = [lines.join(' + '), numbers.format(cost), numbers.format(cost - bars * Number(recipe.one))];
fields.forEach((field, i) => { field.querySelector('strong').textContent = results[i]; });
}
update();
panel.addEventListener('input', update);
panel.hidden = false;
}