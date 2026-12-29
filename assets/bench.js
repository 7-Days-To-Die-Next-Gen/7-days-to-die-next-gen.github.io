(() => {
'use strict';
const root = document.querySelector('#self-test');
if (!root) return;
const de = document.documentElement.lang === 'de';
const t = (en, german) => de ? german : en;
const num = digits => new Intl.NumberFormat(de ? 'de-DE' : 'en-US', {maximumFractionDigits: digits});
const short = num(1), exact = num(3);
const results = root.querySelector('#bench-result');
const body = results.querySelector('tbody');
const errors = {
size: t('Choose a non-empty file up to 32 MiB.', 'Wähle eine nicht leere Datei bis 32 MiB.'),
duplicate: t('Choose one log and one CSV at most.', 'Wähle höchstens ein Protokoll und eine CSV.'),
log: t('Use one b16 client log with UI startup or a completed world load.', 'Nutze ein b16-Clientprotokoll mit UI-Start oder einem vollständig geladenen Spiel.'),
modded: t('This log contains Next Gen mods. Use an unmodified game for Vanilla.', 'Dieses Protokoll enthält Next-Gen-Mods. Starte Vanilla ohne Mods.'),
csv: t('Choose an original b16 perf_raw CSV with 100 to 250,000 frames.', 'Wähle eine originale perf_raw-CSV aus b16 mit 100 bis 250.000 Frames.'),
worker: t('File reading unavailable. Use manual timings below.', 'Dateien können nicht gelesen werden. Trage die Zeiten unten ein.')
};
const metrics = [
['startup', t('Startup to UI', 'Start bis UI'), 's'],
['load', t('World loading', 'Welt laden'), 's'],
['menu', t('Launch to menu', 'Start bis Menü'), 's'],
['play', t('Start to control', 'Laden bis Spiel'), 's'],
['cpu', t('Game CPU', 'Spiel-CPU'), '%'],
['fps', t('Average FPS', 'Ø FPS'), ''],
['p95', t('Frame time · p95', 'Framezeit · p95'), 'ms'],
['p99', t('Frame time · p99', 'Framezeit · p99'), 'ms'],
['slow', t('Frames over 50 ms', 'Frames über 50 ms'), '%'],
['rss', t('Peak RAM', 'RAM-Spitze'), 'MB'],
['enemies', t('Peak enemies', 'Gegner maximal'), ''],
['main', t('CPU main thread', 'CPU-Hauptthread'), 'ms'],
['render', t('CPU render thread', 'CPU-Renderthread'), 'ms'],
['gpu', t('GPU per frame', 'GPU pro Frame'), 'ms']
];
const tracks = [...root.querySelectorAll('fieldset')].map(setup);
const values = track => ({ ...track.log, ...track.csv, ...track.manual });
const units = (n, unit) => (unit === 's' || unit === 'ms' ? exact : short).format(n) + (unit ? ' ' + unit : '');
const pace = root.querySelector('.pacing');
const target = pace.querySelector('select');
target.onchange = showPacing;
function showPacing() {
const traces = pace.querySelector('.pace-traces');
traces.replaceChildren();
const recorded = tracks.filter(track => track.pacing);
pace.hidden = !recorded.length;
if (pace.hidden) return;
const rate = Number(target.value), budget = Math.floor(1000000 / rate) / 1000;
const max = Math.max(budget * 1.15, ...recorded.flatMap(track => track.pacing.peaks));
pace.querySelector('.pace-limit').textContent = t('Frames within ', 'Frames innerhalb von ') + units(budget, 'ms');
for (const {el, pacing} of recorded) {
const item = document.createElement('div');
const subtitle = document.createElement('p');
subtitle.textContent = el.querySelector('.bench-chip').textContent + ' · ' +
short.format(pacing.budgets[rate]) + ' %';
const chart = document.createElement('div');
chart.className = 'pace-trace';
chart.setAttribute('aria-hidden', 'true');
chart.style.setProperty('--budget', (100 * budget / max) + '%');
for (const peak of pacing.peaks) {
const bar = document.createElement('i');
bar.style.height = (100 * peak / max) + '%';
if (peak > budget) bar.className = 'miss';
chart.append(bar);
}
const worst = document.createElement('small');
worst.textContent = t('Slowest frame', 'Langsamster Frame') + ' #' + pacing.worst +
' · ' + units(Math.max(...pacing.peaks), 'ms');
item.append(subtitle, chart, worst);
traces.append(item);
}
}
function show() {
const [a, b] = tracks.map(values);
let paired = 0;
body.replaceChildren();
for (const [key, title, unit] of metrics) {
const pair = [a[key], b[key]];
if (!pair.some(Number.isFinite)) continue;
const row = body.insertRow();
const label = document.createElement('th');
label.scope = 'row';
label.textContent = title;
row.append(label);
const maximum = unit === '%' ? 100 : Math.max(a[key] || 0, b[key] || 0, .001);
for (const value of pair) {
const cell = row.insertCell();
cell.textContent = Number.isFinite(value) ? units(value, unit) : '—';
if (Number.isFinite(value)) {
const bar = document.createElement('i');
bar.style.setProperty('--value', (100 * value / maximum) + '%');
cell.append(bar);
}
}
const delta = row.insertCell();
delta.textContent = '—';
if (pair.every(Number.isFinite)) {
paired++;
const diff = Number((b[key] - a[key]).toFixed(unit === 's' || unit === 'ms' ? 3 : 1));
delta.textContent = (diff > 0 ? '+' : '') + units(diff, unit === '%' ? t('pp', 'Pkt.') : unit);
if (diff && key !== 'enemies' && key !== 'cpu') {
delta.className = (key === 'fps' ? diff > 0 : diff < 0) ? 'bench-gain' : 'bench-cost';
}
}
}
results.hidden = body.rows.length === 0;
const caution = [];
if (a.enemies !== undefined && b.enemies !== undefined && a.enemies !== b.enemies)
caution.push(t('Enemy counts differ. Match the scene before drawing conclusions.', 'Die Gegnerzahlen unterscheiden sich. Vergleiche möglichst dieselbe Szene.'));
if (['main', 'render', 'gpu'].some(key => b[key] !== undefined))
caution.push(t('Thread and GPU times come from the last recorded Horde Frame window. They can overlap.', 'Thread- und GPU-Zeiten stammen aus dem letzten aufgezeichneten Horde-Frame-Intervall. Sie können sich überschneiden.'));
if (tracks.some(track => track.log && !track.log.modded && track.el.id === 'next-gen'))
caution.push(t('No Next Gen marker found. Check the selected profile.', 'Kein Next-Gen-Hinweis gefunden. Prüfe das gewählte Profil.'));
root.querySelector('#bench-caution').textContent = caution.join(' ');
const headline = root.querySelector('#bench-verdict');
const key = ['play', 'load', 'menu', 'startup'].find(k => a[k] && b[k]);
if (key) {
const d = Number((b[key] - a[key]).toFixed(3));
const title = metrics.find(item => item[0] === key)[1];
const change = units(Math.abs(d), 's') + ' (' + short.format(Math.abs(d) / a[key] * 100) + ' %)';
headline.textContent = title + ' · ' + (d === 0 ? t('Same time', 'Gleiche Zeit') :
'Next Gen ' + change + (d < 0 ? t(' faster', ' schneller') : t(' slower', ' langsamer')));
} else headline.textContent = paired ? t('Compare the two runs below.', 'Vergleiche die beiden Durchläufe.') :
t('Add a matching measurement on the other side for a comparison.', 'Ergänze denselben Messwert auf der anderen Seite für einen Vergleich.');
}
function setup(el) {
const track = {el, manual: {}};
const input = el.querySelector('input[type=file]');
const status = el.querySelector('.bench-status');
const error = el.querySelector('.bench-error');
const clear = el.querySelector('.bench-clear');
const drop = el.querySelector('.bench-drop');
const fields = [...el.querySelectorAll('[data-value]')];
const clocks = [];
let job, timeout;
let fileError = '', manualError = '';
function cancel() {
clearTimeout(timeout);
job?.terminate();
job = null;
el.removeAttribute('aria-busy');
}
function refresh() {
const summary = [];
if (track.log) summary.push(t('Log read', 'Protokoll gelesen'));
if (track.csv) summary.push(short.format(track.csv.frames) + t(' frames', ' Frames'));
status.textContent = job ? t('Reading locally…', 'Lokales Auslesen…') : summary.join(' · ');
error.textContent = [fileError, manualError].filter(Boolean).join(' ');
clear.hidden = !job && !summary.length && !error.textContent && !fields.some(f => f.value || f.disabled);
show();
}
function failed(reason) {
fileError = errors[reason] + (track.log || track.csv ?
t(' Previous file results kept.', ' Die bisherigen Dateiergebnisse bleiben erhalten.') : '');
refresh();
}
function read(files) {
cancel();
if (!files.length || files.length > 2) return failed('duplicate');
if (files.some(file => !file.size || file.size > 32 * 1024 * 1024)) return failed('size');
try {
const worker = new Worker(root.dataset.worker);
job = worker;
el.setAttribute('aria-busy', 'true');
function done(data) {
if (job !== worker) return;
cancel();
if (data.error) return failed(data.error);
fileError = '';
Object.assign(track, data.values);
if (data.values.csv) showPacing();
refresh();
}
worker.onmessage = e => done(e.data);
worker.onerror = () => done({error:'worker'});
timeout = setTimeout(() => done({error:'worker'}), 15000);
worker.postMessage({files, vanilla: el.id === 'vanilla'});
refresh();
} catch {
cancel();
failed('worker');
}
}
input.onchange = () => {
const files = Array.from(input.files);
input.value = '';
if (files.length) read(files);
};
drop.ondragover = event => {
event.preventDefault();
drop.classList.add('over');
};
drop.ondragleave = () => drop.classList.remove('over');
drop.ondrop = event => {
event.preventDefault();
drop.classList.remove('over');
read(Array.from(event.dataTransfer.files));
};
function update() {
let message = '';
for (const field of fields) {
const key = field.dataset.value, cpu = key === 'cpu';
delete track.manual[key];
field.removeAttribute('aria-invalid');
const text = field.value.trim();
if (!text || field.disabled) continue;
const parts = cpu ? text.split(/\s+/) : [text];
const numbers = parts.map(s => /^\d{1,5}([.,]\d{1,3})?$/.test(s) ? Number(s.replace(',', '.')) : NaN);
if (!numbers.every(n => Number.isFinite(n) && (cpu ? n >= 0 && n <= 100 : n > 0 && n <= 86400))) {
field.setAttribute('aria-invalid', 'true');
message = cpu ? t('Use CPU readings from 0 to 100, separated by spaces.', 'CPU-Werte von 0 bis 100 durch Leerzeichen trennen.') :
t('Enter seconds above zero, up to 86,400.', 'Gib eine Zeit über null bis 86.400 Sekunden ein.');
} else track.manual[key] = numbers.reduce((a, b) => a + b) / numbers.length;
}
manualError = message;
refresh();
}
for (const field of fields) {
field.oninput = update;
if (field.dataset.value === 'cpu') continue;
const button = document.createElement('button');
button.type = 'button';
field.closest('label').after(button);
let began = null, timer;
const seconds = () => (performance.now() - began) / 1000;
const stop = () => {
clearInterval(timer);
began = null;
field.disabled = false;
button.textContent = t('Start timer', 'Stoppuhr starten');
button.setAttribute('aria-label', button.textContent + ' · ' + field.getAttribute('aria-label'));
button.removeAttribute('aria-pressed');
};
stop();
clocks.push(stop);
button.onclick = () => {
if (began !== null) {
field.value = seconds().toFixed(3).replace('.', de ? ',' : '.');
stop();
} else {
field.disabled = true;
field.value = '';
began = performance.now();
button.setAttribute('aria-pressed', 'true');
button.setAttribute('aria-label', t('Stop timer', 'Stoppuhr anhalten') + ' · ' + field.getAttribute('aria-label'));
const tick = () => { button.textContent = 'Stop · ' + short.format(seconds()) + ' s'; };
tick();
timer = setInterval(tick, 100);
}
update();
};
}
track.clear = () => {
cancel();
fileError = '';
clocks.forEach(stop => stop());
fields.forEach(f => { f.value = ''; });
delete track.log;
delete track.csv;
delete track.pacing;
showPacing();
input.value = '';
update();
};
clear.onclick = track.clear;
return track;
}
function reset() { target.value = "60"; tracks.forEach(track => track.clear()); }
root.querySelector('#bench-reset').onclick = reset;
window.addEventListener('pagehide', reset);
window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
root.querySelector('#bench-tools').hidden = false;
})();