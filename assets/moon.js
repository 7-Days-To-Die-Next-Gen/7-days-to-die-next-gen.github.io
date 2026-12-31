(() => {
const fields = document.getElementById('moon-settings');
if (!fields) return;
const inputs = [...fields.querySelectorAll('input')];
const chart = fields.closest('.moon-chart').querySelector('dl');
const labels = [...chart.querySelectorAll('dt')];
const help = document.getElementById('moon-help');
function update() {
let error = '';
for (const input of inputs) {
const ok = input.validity.valid && Number.isInteger(input.valueAsNumber);
input.setAttribute('aria-invalid', String(!ok));
if (!ok) input.setAttribute('aria-errormessage', 'moon-help');
else input.removeAttribute('aria-errormessage');
if (!ok && !error) error = help.dataset.error.replace('#', input.max);
}
const [party, per, limit] = inputs.map(input => input.valueAsNumber);
const last = error ? labels.length : Math.max(party, labels.length);
labels.forEach((label, index) => {
const size = last - labels.length + index + 1;
label.textContent = size + ' ' + (size === 1 ? chart.dataset.one : chart.dataset.many);
if (!error && size === party) label.setAttribute('aria-current', 'true');
else label.removeAttribute('aria-current');
const row = label.nextElementSibling;
const bar = row.querySelector('span');
bar.hidden = Boolean(error);
const total = per * size;
const count = Math.min(total, limit);
if (!error) {
bar.style.width = size * 100 / last + '%';
bar.firstElementChild.style.width = count * 100 / total + '%';
}
row.querySelector('b').textContent = error ? '–' : count;
});
const total = party * per;
const result = error || party + ' × ' + per + ' = ' + total +
(total > limit ? ' → ' + limit : '') + ' ' + help.dataset.unit;
if (result !== help.textContent) help.textContent = result;
}
fields.addEventListener('input', update);
window.addEventListener('pageshow', update);
update();
document.getElementById('moon-example').hidden = true;
fields.hidden = false;
})();