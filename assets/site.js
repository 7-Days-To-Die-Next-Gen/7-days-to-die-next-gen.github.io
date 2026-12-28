const german = document.documentElement.lang === 'de';
const say = (en, de) => german ? de : en;
for (const b of document.querySelectorAll('.copy button')) b.onclick = async () => {
const text = b.parentElement.querySelector('code');
let done = true;
try { await navigator.clipboard.writeText(text.textContent); } catch {
getSelection().selectAllChildren(text);
done = document.execCommand('copy');
}
b.textContent = done ? say('Copied', 'Kopiert') : say('Press Ctrl+C', 'Strg+C drücken');
setTimeout(() => b.textContent = say('Copy', 'Kopieren'), 1800);
};
const offer = document.querySelector('.offer');
let quiet = false;
try { quiet = localStorage.getItem('language') === 'kept'; } catch { }
if (offer && !quiet && (navigator.language || 'en').startsWith('de') !== german) {
offer.hidden = false;
offer.querySelector('button').onclick = () => {
offer.hidden = true;
try { localStorage.setItem('language', 'kept'); } catch { }
};
}
const toggle = document.querySelector('.nav-toggle');
if (toggle) {
const menu = document.getElementById('primary');
const narrow = matchMedia('(max-width: 900px)');
function openMenu(open) {
toggle.hidden = !narrow.matches;
toggle.setAttribute('aria-expanded', String(open));
menu.hidden = narrow.matches && !open;
}
openMenu(false);
toggle.onclick = () => openMenu(menu.hidden);
menu.onclick = () => openMenu(false);
narrow.addEventListener('change', () => openMenu(false));
document.addEventListener('keydown', event => {
if (event.key === 'Escape' && narrow.matches && !menu.hidden) {
openMenu(false);
toggle.focus();
}
});
}
const find = document.getElementById('find');
if (find) {
const plain = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const items = [...document.querySelectorAll('.group li')].map(item => [item, plain(item.textContent)]);
find.parentElement.hidden = false;
const results = document.querySelector('.results');
find.oninput = () => {
const words = plain(find.value).split(/\s+/);
for (const [item, text] of items) item.hidden = !words.every(word => text.includes(word));
let left = 0;
for (const group of document.querySelectorAll('.group')) left += !(group.hidden = !group.querySelector('li:not([hidden])'));
document.querySelector('.none').hidden = left > 0;
for (const link of document.querySelectorAll('.jump a')) {
const group = document.getElementById(link.hash.slice(1));
if (group) link.hidden = group.hidden;
}
if (results) {
const count = items.filter(([item]) => !item.hidden).length;
results.textContent = say(count + ' of ' + items.length + ' guides', count + ' von ' + items.length + ' Anleitungen');
results.hidden = !count || !find.value.trim();
}
};
find.oninput();
}
const systems = {
win: { folder: 'C:\\7DTD-Friends', shell: 'PowerShell', check: 'Get-FileHash .\\ModSync-Player.zip' },
linux: { home: '/home/', shell: 'Terminal', check: 'sha256sum ModSync-Player.zip' },
mac: { home: '/Users/', shell: 'Terminal', check: 'shasum -a 256 ModSync-Player.zip' }
};
const user = document.getElementById('user');
let system = /mac/i.test(navigator.platform) ? 'mac' : /linux/i.test(navigator.platform) && !/android/i.test(navigator.userAgent) ? 'linux' : 'win';
function steps() {
if (!user) return;
const { home, folder: fixed, shell, check } = systems[system];
const folder = home ? home + (user.value.trim().replace(/["'/]/g, '') || '<name>') + '/7DTD-Friends' : fixed;
const lines = { folder, check, options: `-UserDataFolder="${folder}" -PlayerPrefsFile=true`,
terminal: `cd "$HOME/.steam/steam/steamapps/common/7 Days To Die" && SteamAppId=251570 SteamGameId=251570 ./7DaysToDie.x86_64 -UserDataFolder="${folder}" -PlayerPrefsFile=true -noeac` };
for (const [name, line] of Object.entries(lines)) document.querySelector(`[data-v=${name}]`).textContent = line;
document.querySelector('.user').hidden = !home;
for (const part of document.querySelectorAll('[data-on]')) part.hidden = !part.dataset.on.split(' ').includes(system);
for (const spot of document.querySelectorAll('[data-shell]')) spot.textContent = shell;
for (const b of document.querySelectorAll('[data-os]')) b.setAttribute('aria-pressed', b.dataset.os === system);
}
for (const b of document.querySelectorAll('[data-os]')) b.onclick = () => { system = b.dataset.os; steps(); };
if (user) user.oninput = steps;
const root = document.documentElement;
steps();
fetch('/join.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject()).then(join => {
const web = address => /^https:\/\//.test(address || '');
if (web(join.serverZip)) for (const link of document.querySelectorAll('[data-server]')) link.href = join.serverZip;
else root.classList.remove('served');
if (!web(join.zip)) return root.classList.remove('out');
for (const spot of document.querySelectorAll('[data-v]')) spot.textContent = join[spot.dataset.v] || '';
for (const link of document.querySelectorAll('[data-zip]')) link.href = join.zip;
const latest = document.querySelector('.latest');
if (latest && join.release) {
const known = JSON.parse(latest.dataset.days)[join.release], day = known || join.date, time = latest.querySelector('time'), link = latest.querySelector('a');
time.hidden = !/^\d{4}-\d\d-\d\d$/.test(day || '');
if (!time.hidden) {
time.dateTime = day;
time.textContent = new Date(day + 'T12:00').toLocaleDateString(german ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
link.href = link.pathname + (known ? '#v' + join.release : '');
}
if (join.folder) systems.win.folder = join.folder;
steps();
}).catch(() => root.classList.remove('out', 'served'));