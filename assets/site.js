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
const narrow = matchMedia('(max-width: 1000px)');
const home = menu.querySelector('[aria-current=page]');
function openMenu(open) {
toggle.hidden = !narrow.matches;
toggle.setAttribute('aria-expanded', String(open));
menu.hidden = narrow.matches && !open;
}
function markPage() {
const section = [...menu.querySelectorAll('a')].find(link =>
link.hash && link.pathname === location.pathname && link.hash === location.hash);
menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
(section || home)?.setAttribute('aria-current', section ? 'location' : 'page');
}
openMenu(false);
markPage();
window.addEventListener('hashchange', markPage);
toggle.onclick = () => openMenu(menu.hidden);
menu.onclick = event => { if (event.target.closest('a')) openMenu(false); };
narrow.addEventListener('change', () => openMenu(false));
const away = event => {
if (narrow.matches && !menu.hidden && !toggle.closest('header').contains(event.target)) openMenu(false);
};
document.addEventListener('pointerdown', away);
document.addEventListener('focusin', away);
document.addEventListener('keydown', event => {
if (event.key === 'Escape' && narrow.matches && !menu.hidden) {
openMenu(false);
toggle.focus();
}
});
}
const gallery = document.querySelector('.gallery');
if (gallery) {
const image = document.querySelector('.hero picture img');
const source = image.parentElement.querySelector('source');
const original = { src: image.src, srcset: image.srcset, media: source.media };
const caption = gallery.querySelector('a');
const buttons = gallery.querySelectorAll('button');
for (const button of buttons) button.onclick = () => {
const first = button === buttons[0];
source.media = first ? original.media : 'not all';
if (first) image.srcset = original.srcset;
else image.removeAttribute('srcset');
image.src = first ? original.src : button.dataset.scene;
image.alt = button.dataset.alt;
for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
caption.href = button.dataset.guide;
caption.querySelector('span').textContent = button.getAttribute('aria-label');
};
gallery.hidden = false;
}
const picker = document.getElementById('release-picker');
if (picker) {
picker.parentElement.hidden = false;
const releases = [...document.querySelectorAll('details.release')];
const versions = document.getElementById('versions');
function openRelease(focus) {
const target = document.getElementById(location.hash.slice(1));
if (target !== versions && !releases.includes(target)) {
picker.selectedIndex = 0;
return;
}
target.open = true;
if (target !== versions) picker.value = target.id;
if (focus) target.querySelector('summary').focus({preventScroll:true});
target.scrollIntoView({block:'start', behavior:'instant'});
}
picker.onchange = () => {
if (location.hash === '#' + picker.value) openRelease(true);
else location.hash = picker.value;
};
window.addEventListener('hashchange', () => openRelease(true));
document.querySelector('.log-nav a').onclick = () => { versions.open = true; };
openRelease(false);
}
const find = document.getElementById('find');
if (find) {
const plain = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss');
const tokens = text => plain(text).match(/[\p{L}\p{N}]+/gu) || [];
const cards = [...document.querySelectorAll('.group li')].map(item => {
const words = tokens([item.dataset.keywords || '', ...[...item.children].map(c => c.textContent)].join(' '));
return { item, words, version: picker ? item.lastElementChild.textContent.trim() : '' };
});
const results = document.querySelector('.results');
const choose = document.getElementById('category');
const reset = document.getElementById('clear-filters');
const links = [...document.querySelectorAll('.catalog .jump a')];
const groups = document.querySelectorAll('.group');
const total = n => say(n + ' of ' + cards.length + ' guides', n + ' von ' + cards.length + ' Anleitungen');
function filter() {
const versions = [];
const query = tokens(!picker ? find.value : find.value.replace(/\bv?(\d+(?:\.\d+){1,3})\b/gi, (_, version) => {
versions.push(version);
return ' ';
}));
const category = choose?.value || 'catalog';
let matches = 0, visible = 0;
for (const {item, words, version} of cards) {
const match = versions.every(v => version === v || v.split('.').length === 2 && version.startsWith(v + '.')) &&
query.every(q => q.length <= 2 && (choose || picker) ? words.includes(q) : words.some(w => w.includes(q)));
item.hidden = !match;
if (match) matches++;
}
for (const group of groups) {
const count = group.querySelectorAll('li:not([hidden])').length;
group.hidden = !count || category !== 'catalog' && group.id !== category;
if (!group.hidden) visible += count;
if (choose) {
const link = links.find(a => a.hash === '#' + group.id);
link.querySelector('b').textContent = count;
}
}
document.querySelector('.none').hidden = visible > 0;
if (choose) {
links[0].querySelector('b').textContent = matches;
for (const link of links) {
if (link.hash === '#' + category) link.setAttribute('aria-current', 'true');
else link.removeAttribute('aria-current');
}
reset.hidden = !find.value && category === 'catalog';
}
if (results) {
results.textContent = total(visible);
results.hidden = !choose && (!visible || !find.value.trim());
}
}
if (choose) {
const catalog = document.querySelector('.catalog');
catalog.classList.add('ready');
catalog.querySelector('.filters').hidden = false;
function restore() {
const hash = location.hash;
const topic = links.find(link => link.hash === hash);
choose.value = topic ? hash.slice(1) : 'catalog';
find.value = history.state?.catalogQuery || '';
filter();
}
function select(category) {
history.pushState({catalogQuery:find.value}, '', '#' + category);
choose.value = category;
filter();
const top = catalog.querySelector('.browse').getBoundingClientRect().top;
if (top < 0) window.scrollBy({top, behavior:'instant'});
}
for (const link of links) link.onclick = event => {
if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
event.preventDefault();
select(link.hash.slice(1));
};
choose.onchange = () => select(choose.value);
reset.onclick = () => { find.value = ''; select('catalog'); find.focus(); };
window.addEventListener('popstate', restore);
window.addEventListener('pageshow', restore);
restore();
}
find.parentElement.hidden = false;
find.oninput = () => {
filter();
if (choose) history.replaceState({catalogQuery:find.value}, '');
};
filter();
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
const versionPattern = /^(?:0|[1-9]\d{0,8})(?:\.(?:0|[1-9]\d{0,8})){2}$/;
function newer(version, shown) {
if (!versionPattern.test(shown)) return false;
const left = version.split('.'), right = shown.split('.');
for (let i = 0; i < 3; i++) {
if (+left[i] !== +right[i]) return +left[i] > +right[i];
}
return false;
}
function refreshChangelog(version) {
if (typeof version !== 'string' || !versionPattern.test(version)) return;
const shown = picker && document.querySelector('details.release')?.id.slice(1);
if (shown && newer(shown, version)) return;
for (const link of document.querySelectorAll('a[href]')) {
if (link.origin !== location.origin || !/^\/(de\/)?changelog\/$/.test(link.pathname) ||
link.getAttribute('href').startsWith('#')) continue;
const url = new URL(link.href);
url.searchParams.set('release', version);
if (link.href !== url.href) link.href = url.href;
}
if (!shown || !newer(version, shown)) return;
const url = new URL(location.href);
if (url.searchParams.get('release') === version) return; // propagation delay, never loop
url.searchParams.set('release', version);
location.replace(url.href);
}
function showDownloads(join) {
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
link.href = link.pathname + link.search + (known ? '#v' + join.release : '');
}
if (join.folder) systems.win.folder = join.folder;
steps();
}
let checkingRelease = false;
async function checkRelease(initial = false) {
if (checkingRelease) return;
checkingRelease = true;
try {
const response = await fetch('/join.json', { cache: 'no-store' });
if (!response.ok) throw new Error('Release unavailable');
const join = await response.json();
const latest = document.querySelector('.latest[data-installer]');
const patch = latest?.querySelector('[data-v="release"]')?.textContent;
if (latest && latest.dataset.installer === join.release && versionPattern.test(patch) && newer(patch, join.release)) {
if (initial) {
const note = document.createElement('p');
note.className = 'quiet';
note.textContent = say(
`The installer is for ${join.release}. Open ModSync → Updates to check for ${patch}.`,
`Das Installationspaket ist für ${join.release}. Öffne ModSync → Updates und suche nach ${patch}.`);
document.querySelector('#join .when-out')?.prepend(note);
}
join.release = patch;
}
refreshChangelog(join.release);
if (initial) showDownloads(join);
} catch {
if (initial) root.classList.remove('out', 'served');
} finally {
checkingRelease = false;
}
}
checkRelease(true);
if (picker) {
window.addEventListener('pageshow', event => { if (event.persisted) checkRelease(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkRelease(); });
setInterval(() => { if (!document.hidden) checkRelease(); }, 300000);
}
for (const gallery of document.querySelectorAll('.compare')) {
const picks = gallery.querySelector('.compare-picks');
const buttons = [...picks.children];
const figures = [...gallery.querySelectorAll('figure')];
const mode = gallery.querySelector('.compare-head button');
function select(index) {
figures.forEach((figure, i) => {
figure.hidden = index !== i;
buttons[i].setAttribute('aria-pressed', index === i);
});
}
buttons.forEach((button, i) => button.onclick = () => select(i));
for (const range of gallery.querySelectorAll('input')) {
range.oninput = () => {
range.parentElement.style.setProperty('--divide', range.value + '%');
range.setAttribute('aria-valuetext', range.value + say('% before', '% vorher'));
};
range.oninput();
}
mode.onclick = () => {
const sliding = gallery.classList.toggle('sliding');
mode.setAttribute('aria-pressed', sliding);
for (const el of gallery.querySelectorAll('input, i')) el.hidden = !sliding;
};
select(0);
picks.hidden = buttons.length < 2;
mode.hidden = false;
}
for (const turn of document.querySelectorAll('.model-turn')) {
const images = [...turn.closest('figure').querySelectorAll('.frames img')];
if (images.length !== 2 || !('decode' in Image.prototype)) continue;
const views = turn.dataset.views.split(' ');
const angles = turn.dataset.angles.split(',');
if (views.length !== angles.length * 2) continue;
const label = turn.querySelector('output');
const buttons = turn.querySelectorAll('button');
let shown = 0, wanted = 0, busy = false;
function draw() {
label.textContent = say('Rotate both models', 'Beide Modelle drehen') + ' · ' + angles[shown] + '°';
}
async function step(delta) {
wanted = (wanted + delta + angles.length) % angles.length;
if (busy) return;
busy = true;
try {
while (wanted !== shown) {
const next = wanted;
label.textContent = say('Loading view…', 'Ansicht lädt…');
const urls = views.slice(next * 2, next * 2 + 2);
try {
const pair = urls.map(url => {
const image = new Image();
image.src = url;
return image;
});
await Promise.all(pair.map(image => image.decode()));
if (next !== wanted) continue;
images.forEach((image, i) => { image.src = urls[i]; });
shown = next;
} catch {
if (next !== wanted) continue;
wanted = shown;
label.textContent = say('View unavailable', 'Ansicht nicht verfügbar');
return;
}
}
draw();
} finally {
busy = false;
}
}
buttons[0].onclick = () => step(-1);
buttons[1].onclick = () => step(1);
turn.onkeydown = event => {
if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
event.preventDefault();
step(event.key === 'ArrowLeft' ? -1 : 1);
};
turn.hidden = false;
}