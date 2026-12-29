'use strict';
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
function sample(sort, loops) {
const start = performance.now();
let result;
for (let i = 0; i < loops; i++) {
result = sort();
checksum += result[i % count];
}
const elapsed = performance.now() - start;
if (!expected.every((id, i) => result[i] === id)) throw Error('Different ordering');
return elapsed;
}
let loops = 128;
while (loops < 65536 && Math.min(sample(ordinary, loops), sample(grouped, loops)) < 6) loops *= 2;
const times = [[], []];
for (let pair = 0; pair < 8; pair++) {
for (const side of [pair % 2, 1 - pair % 2]) {
const elapsed = sample(side ? grouped : ordinary, loops);
if (!(elapsed > 0)) throw Error('Clock resolution');
times[side].push(elapsed * 1000 / loops);
}
progress(pair + 1);
}
function median(data) {
data.sort((a, b) => a - b);
return (data[3] + data[4]) / 2;
}
return {before: median(times[0]), after: median(times[1]), loops, checksum};
}
self.onmessage = ({ data }) => {
try {
const result = measure(data, step => self.postMessage({step}));
self.postMessage({result});
} catch {
self.postMessage({failed:true});
}
};