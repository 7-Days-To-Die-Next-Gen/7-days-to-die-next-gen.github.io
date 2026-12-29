(() => {
'use strict';
const root = document.getElementById('self-test');
if (!root) return;
const de = document.documentElement.lang === 'de';
const t = (en, german) => de ? german : en;
const format = (v, precision = 2) => v.toLocaleString(de ? 'de-DE' : 'en-US', {maximumFractionDigits:precision});
const run = root.querySelector('#run-bench');
const pair = root.querySelector('#bench-result');
const readout = root.querySelector('#bench-state');
const progress = root.querySelector('progress');
const size = root.querySelector('select');
const start = run.textContent;
let job, timeout;
function stop(message) {
clearTimeout(timeout);
job?.terminate();
job = null;
run.textContent = start;
size.disabled = false;
progress.hidden = true;
pair.hidden = true;
readout.textContent = message;
}
const failed = t('No reliable reading. Keep this tab active and try again.', 'Keine verlässliche Messung. Lass den Tab aktiv und versuche es erneut.');
function finish(data) {
const {before, after} = data;
if (!Number.isFinite(before) || !Number.isFinite(after) || before <= 0 || after <= 0) return stop(failed);
const difference = Math.round((after / before - 1) * 1000) / 10;
if (!Number.isFinite(difference)) return stop(failed);
const label = difference === 0 ? t('Same time', 'Gleiche Zeit') :
format(Math.abs(difference)) + ' % ' + (difference < 0 ? t('less time', 'weniger Zeit') : t('more time', 'mehr Zeit'));
stop(t('Same order verified', 'Gleiche Reihenfolge bestätigt') + ' · ' + format(data.loops) + t(' sorts per round', ' Sortierungen je Runde'));
run.textContent = t('Run again', 'Erneut testen');
pair.querySelector('strong').textContent = label;
pair.querySelectorAll('.bench-line').forEach((row, i) => {
const value = i ? after : before;
row.querySelector('b').textContent = format(value, 3) + ' ms';
row.querySelector('i').style.width = (value / Math.max(before, after) * 100) + '%';
});
pair.hidden = false;
}
run.onclick = () => {
if (job) return stop(t('Test stopped.', 'Test abgebrochen.'));
stop(t('Warming up…', 'Aufwärmen…'));
try {
const worker = new Worker(root.dataset.worker);
job = worker;
run.textContent = t('Stop', 'Abbrechen');
size.disabled = true;
progress.value = 0;
progress.hidden = false;
worker.onmessage = ({data}) => {
if (worker !== job) return;
if (data.step === 0) {
progress.value = 0;
readout.textContent = t('Trying longer rounds…', 'Neuer Versuch mit längeren Runden…');
} else if (data.step) {
progress.value = data.step;
readout.textContent = t('Round ', 'Runde ') + data.step + ' / 8';
} else if (data.result) finish(data.result);
else stop(failed);
};
worker.onerror = () => { if (worker === job) stop(failed); };
timeout = setTimeout(() => stop(failed), 12000);
worker.postMessage(Number(size.value));
} catch { stop(failed); }
};
size.onchange = () => stop('');
window.addEventListener('pagehide', () => stop(''));
document.addEventListener('visibilitychange', () => { if (document.hidden && job) stop(failed); });
root.querySelector('#bench-tools').hidden = false;
})();