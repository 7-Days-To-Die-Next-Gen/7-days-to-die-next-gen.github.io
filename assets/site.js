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
const find = document.getElementById('find');
if (find) {
const plain = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const items = [...document.querySelectorAll('.group li')].map(item => [item, plain(item.textContent)]);
find.parentElement.hidden = false;
find.oninput = () => {
const words = plain(find.value).split(/\s+/);
for (const [item, text] of items) item.hidden = !words.every(word => text.includes(word));
let left = 0;
for (const group of document.querySelectorAll('.group')) left += !(group.hidden = !group.querySelector('li:not([hidden])'));
document.querySelector('.none').hidden = left > 0;
};
}
fetch('/join.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject()).then(join => {
if (!/^https:\/\//.test(join.zip || '')) return;
join.options = `-UserDataFolder="${join.folder}" -PlayerPrefsFile=true`;
for (const spot of document.querySelectorAll('[data-v]')) spot.textContent = join[spot.dataset.v] || '';
for (const link of document.querySelectorAll('[data-zip]')) link.href = join.zip;
document.documentElement.classList.add('out');
}).catch(() => { });