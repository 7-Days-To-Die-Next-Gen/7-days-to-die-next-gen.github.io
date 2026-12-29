function readFrames(text, detail) {
function invalid() { throw new Error('Invalid b16 frame capture'); }
const header = 'Frame,FrameTime(ms),SystemTextureMem,SystemTextureMemDelta,' +
'TexStreamCurrent(MB),TexStreamTarget(MB),TexStreamDesired(MB),TexStreamBudget(MB),' +
'GCHeap(MB),RSS(MB),Chunks,DisplayedCGOs,Enemies,Entities,EntityInstances,Items,TimeSinceLevelLoad(min)';
if (typeof text !== 'string') invalid();
let pos = text.startsWith('\uFEFF') ? 1 : 0;
if (text.length + 2 * pos > 32 * 1024 * 1024 || !text.startsWith(header, pos)) invalid();
pos += header.length;
function endLine() {
if (text[pos] === '\r') pos++;
if (text[pos++] !== '\n') invalid();
}
endLine();
const safe = Number.MAX_SAFE_INTEGER;
let decimal;
function number(places = 0, last = false) {
const start = pos;
const negative = text[pos] === '-';
if (negative) pos++;
const first = pos;
let value = 0;
while (true) {
const digit = text.charCodeAt(pos) - 48;
if (!(digit >= 0 && digit <= 9)) break;
value = value * 10 + digit;
pos++;
}
if (first === pos) invalid();
if (places) {
if (!decimal) decimal = text[pos];
if ((decimal !== ',' && decimal !== '.') || text[pos++] !== decimal) invalid();
for (let i = 0; i < places; i++) {
const digit = text.charCodeAt(pos++) - 48;
if (!(digit >= 0 && digit <= 9)) invalid();
value = value * 10 + digit;
}
}
if (value > safe) {
const field = text.slice(start, pos);
const exact = BigInt(places ? field.replace(decimal, '') : field);
if (exact < -9223372036854775808n || exact > 9223372036854775807n) invalid();
}
if (!last && text[pos++] !== ',') invalid();
return negative ? -value : value;
}
function count() {
const n = number();
if (n < 0 || n > 2147483647) invalid();
return n;
}
const times = new Uint32Array(250000);
let frames = 0, total = 0, spikes = 0, rss = 0, enemies = 0;
while (pos < text.length) {
const end = text.indexOf('\n', pos);
if (end < 0 || end - pos > 512 || frames >= times.length || number() !== frames + 1) invalid();
const micros = number(3);
if (micros <= 0 || micros > 1000000) invalid();
number(); number(); // Texture memory and signed delta
for (let i = 0; i < 5; i++) number(2); // Texture streaming and GC heap
const resident = number(2);
if (resident < 0) invalid();
rss = Math.max(rss, resident);
count(); count(); // Chunks, displayed CGOs
enemies = Math.max(enemies, count());
count(); count(); count(); // Entities, instances, items
number(4, true);
endLine();
times[frames++] = micros;
total += micros;
if (micros > 50000) spikes++;
}
if (frames < 100) invalid();
if (detail) {
detail.peaks = Array(48).fill(0);
detail.worst = 1;
for (let i = 0; i < frames; i++) {
const bucket = Math.floor(i * detail.peaks.length / frames);
detail.peaks[bucket] = Math.max(detail.peaks[bucket], times[i] / 1000);
if (times[i] > times[detail.worst - 1]) detail.worst = i + 1;
}
}
times.subarray(0, frames).sort();
if (detail) {
detail.budgets = {};
let count = 0;
for (const rate of [240, 165, 144, 120, 90, 60, 30]) {
while (count < frames && times[count] * rate <= 1000000) count++;
detail.budgets[rate] = 100 * count / frames;
}
}
const percentile = rank => times[Math.ceil(frames * rank / 100) - 1] / 1000;
return {
fps: frames * 1000000 / total, p95: percentile(95), p99: percentile(99),
slow: spikes * 100 / frames, rss: rss / 100, enemies, frames
};
}
function readSession(text) {
if (typeof text !== 'string' || text.length > 32 * 1024 * 1024 || text.includes('\0')) return null;
const header = /^Version: V 3\.5\.0 \(b16\) Compatibility Version: [^,]{1,64}, Build: (?:Windows|Linux|OSX)Player 64 Bit$/;
const lines = /^\uFEFF?\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d (\d{1,8}(?:\.\d{1,3})?) INF ([^\r\n]*)$/gm;
const ui = /^\[XUi\] Initialized all window groups completed in \d{1,9}(?:\.\d{1,4})? ms total\.$/;
const mods = /^\[(?:ModSync|HordeFrame|HordeFrameLoad)\] |^\[MODS\] +Loaded Mod: (?:ModSync|HordeFrame)(?: |$)/;
const frames = /^\[HordeFrameLoad\] near=\d{1,10} awake=\d{1,10} still=\d{1,10} draws=(?:\d{1,10}|\?) passes=(?:\d{1,10}|\?) casters=(?:\d{1,10}|\?) ktris=(?:\d{1,10}|\?) main=(\d{1,5}\.\d|\?) render=(\d{1,5}\.\d|\?) gpu=(\d{1,5}\.\d|\?)$/;
const result = {};
let boot, previous = 0, world, lastFrame;
let inMenu = true;
for (const [, seconds, message] of text.matchAll(lines)) {
const now = Math.round(Number(seconds) * 1000);
if (message.startsWith('Version: ')) {
if (boot !== undefined || !header.test(message)) return null;
boot = now;
}
if (boot === undefined) continue;
if (now < previous || message === 'Dedicated server only build' ||
message.startsWith('Starting dedicated server level=') || /^ *GPU: Null Device/.test(message)) return null;
previous = now;
if (message === 'StartGame') {
if (!inMenu) return null;
inMenu = false;
} else if (inMenu && result.startup === undefined && ui.test(message)) {
if (now <= boot) return null;
result.startup = (now - boot) / 1000;
} else if (message.startsWith('createWorld: ')) {
if (world !== undefined) return null;
inMenu = false;
world = now;
} else if (message === 'createWorld() done') {
if (world === undefined || result.load !== undefined || now <= world) return null;
result.load = (now - world) / 1000;
}
if (mods.test(message)) result.modded = true;
if (message.startsWith('[HordeFrameLoad] ')) lastFrame = frames.exec(message) || lastFrame;
}
if (result.startup === undefined && result.load === undefined) return null;
if (lastFrame) {
for (const [index, key] of ['main', 'render', 'gpu'].entries()) {
if (lastFrame[index + 1] !== '?') result[key] = Number(lastFrame[index + 1]);
}
}
return result;
}
self.onmessage = async ({ data }) => {
const values = {};
for (const file of data.files) {
if (!file.size || file.size > 32 * 1024 * 1024) return self.postMessage({ error: 'size' });
const kind = /\.csv$/i.test(file.name) ? 'csv' : 'log';
if (values[kind]) return self.postMessage({ error: 'duplicate' });
try {
const text = await file.text();
if (kind === 'csv') values.pacing = {};
const parsed = kind === 'csv' ? readFrames(text, values.pacing) : readSession(text);
if (!parsed) return self.postMessage({ error: kind });
if (parsed.modded && data.vanilla) return self.postMessage({ error: 'modded' });
values[kind] = parsed;
} catch {
return self.postMessage({ error: kind });
}
}
self.postMessage({ values });
};