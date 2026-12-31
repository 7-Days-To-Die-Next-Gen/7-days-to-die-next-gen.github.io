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
const failed = t('No reliable result. Run the test again.', 'Kein verlässliches Ergebnis. Starte den Test erneut.');
const hidden = t('Test stopped because the tab was hidden. Keep it visible during the test.',
'Der Tab war nicht sichtbar. Lass ihn während des Tests geöffnet und sichtbar.');
const deadline = t('The test took longer than 12 seconds. Close busy apps and try again.',
'Der Test hat länger als 12 Sekunden gedauert. Schließe rechenintensive Programme und versuche es erneut.');
const blocked = t('The browser could not start the test. Reload the page or try another browser.',
'Der Browser konnte den Test nicht starten. Lade die Seite neu oder versuche es in einem anderen Browser.');
const interrupted = t('The calculation was interrupted. Reload the page and try again.',
'Die Berechnung wurde unterbrochen. Lade die Seite neu und versuche es erneut.');
const clock = t('The browser timer could not measure both methods reliably. Try another browser.',
'Die Zeitmessung des Browsers war zu ungenau. Probiere einen anderen Browser aus.');
function finish(data) {
const {before, after} = data;
if (!Number.isSafeInteger(data.loops) || data.loops < 1 ||
!Number.isFinite(before) || !Number.isFinite(after) || before <= 0 || after <= 0) return stop(failed);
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
if (!data || data.failed) return stop(data?.clock ? clock : failed);
if (data.step === 0) {
progress.value = 0;
readout.textContent = t('Trying longer rounds…', 'Neuer Versuch mit längeren Runden…');
} else if (Number.isInteger(data.step) && data.step > 0 && data.step <= 8) {
progress.value = data.step;
readout.textContent = t('Round ', 'Runde ') + data.step + ' / 8';
} else if (data.result) finish(data.result);
else stop(failed);
};
worker.onerror = worker.onmessageerror = () => { if (worker === job) stop(interrupted); };
timeout = setTimeout(() => { if (worker === job) stop(deadline); }, 12000);
worker.postMessage(Number(size.value));
} catch { stop(blocked); }
};
size.onchange = () => stop('');
window.addEventListener('pagehide', () => stop(''));
document.addEventListener('visibilitychange', () => { if (document.hidden && job) stop(hidden); });
root.querySelector('#bench-tools').hidden = false;
})();