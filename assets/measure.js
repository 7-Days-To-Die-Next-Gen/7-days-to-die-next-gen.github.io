'use strict';
class ClockError extends Error {}
function measure(count, progress) {
if (![8, 56, 96, 256].includes(count)) throw Error('Unsupported size');
const indices = Array.from({length: count}, (_, i) => i);
const depth = indices.map(i => i * 19 % 23);
const compare = (a, b) => depth[a] - depth[b];
function ordinary() {
return indices.slice().sort(compare);
}
const buckets = new Uint16Array(128);
function grouped() {
buckets.fill(0);
for (let i = 0; i < count; i++) buckets[depth[i]]++;
let next = 0;
for (let d = 0; d < buckets.length; d++) {
const n = buckets[d];
buckets[d] = next;
next += n;
}
const result = new Array(count);
for (let i = 0; i < count; i++) result[buckets[depth[i]]++] = i;
return result;
}
const expected = ordinary();
let checksum = 0;
let previous = 0;
function now() {
const tick = performance.now();
if (!Number.isFinite(tick) || tick < previous) throw new ClockError('Clock reading');
previous = tick;
return tick;
}
function sample(sort, loops) {
const start = now();
let result;
for (let i = 0; i < loops; i++) {
result = sort();
checksum += result[i % count];
}
const elapsed = now() - start;
if (!expected.every((id, i) => result[i] === id)) throw Error('Different ordering');
return elapsed;
}
function rounds(loops) {
const times = [[], []];
for (let pair = 0; pair < 8; pair++) {
for (const side of [pair % 2, 1 - pair % 2]) {
const elapsed = sample(side ? grouped : ordinary, loops);
if (elapsed === 0) return null;
const time = elapsed * 1000 / loops;
if (!Number.isFinite(time) || time <= 0) throw new ClockError('Clock reading');
times[side].push(time);
}
progress(pair + 1);
}
return times;
}
function median(data) {
data.sort((a, b) => a - b);
return (data[3] + data[4]) / 2;
}
const limit = 65536;
let loops = 128;
while (loops < limit && Math.min(sample(ordinary, loops), sample(grouped, loops)) < 6) loops *= 2;
let times = rounds(loops);
while (!times && loops < limit) {
loops *= 2;
progress(0);
times = rounds(loops);
}
if (!times) throw new ClockError('Clock resolution');
return {before: median(times[0]), after: median(times[1]), loops, checksum};
}
self.onmessage = ({ data }) => {
try {
const result = measure(data, step => self.postMessage({step}));
self.postMessage({result});
} catch (error) {
self.postMessage({failed:true, clock:error instanceof ClockError});
}
};