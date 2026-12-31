for (const card of document.querySelectorAll('.relay-plan')) {
const de = document.documentElement.lang === 'de';
const numbers = new Intl.NumberFormat(document.documentElement.lang);
const choices = [...card.querySelectorAll('input[type=radio]')];
const [links, server] = card.querySelectorAll('input[type=number]');
const totals = card.querySelector('.relay-counts');
const bar = card.querySelector('.relay-bar');
const advice = card.querySelector('output strong');
function update() {
for (const input of [links, server]) input.setAttribute('aria-invalid', String(!input.validity.valid));
const bad = [links, server].find(input => !input.validity.valid);
totals.hidden = bar.hidden = Boolean(bad);
if (bad) {
const name = bad.labels[0].textContent.trim();
const from = numbers.format(bad.min), to = numbers.format(bad.max);
advice.textContent = de ? name + ' · Ganze Zahl von ' + from + ' bis ' + to + ' eingeben.'
: name + ' · Enter a whole number from ' + from + ' to ' + to + '.';
return;
}
const selected = choices.findIndex(choice => choice.checked);
const cap = Math.min(server.valueAsNumber, Number(choices[selected].value));
const saved = links.valueAsNumber;
const fits = Math.min(saved, cap);
const counts = [fits, saved - fits, cap - fits];
counts.forEach((n, i) => {
totals.children[i].querySelector('b').textContent = numbers.format(n);
bar.children[i].style.flexGrow = n;
});
if (saved > server.valueAsNumber) {
advice.textContent = de ? 'Auch mit allen Modulen reicht die Servergrenze nicht für alle Verbindungen.'
: 'Even with all modules fitted, the server limit keeps some links paused.';
} else {
const needed = choices.findIndex(choice => Number(choice.value) >= saved);
const count = de ? (needed === 1 ? '1 Modul' : needed + ' Module')
: (needed === 1 ? '1 module' : needed + ' modules');
advice.textContent = needed === 0
? (de ? 'Alle Verbindungen passen ohne Modul.' : 'All links fit without a module.')
: (de ? 'Für alle Verbindungen brauchst du mindestens ' + count + '.'
: 'All links fit with at least ' + count + '.');
}
}
update();
card.addEventListener('input', update);
for (const choice of choices) choice.hidden = false;
card.querySelector('.relay-live').hidden = false;
}