(() => {
const card = document.querySelector('#terrain-tile');
if (!card) return;
const panel = card.querySelector('figure');
const terrain = panel.querySelector('canvas');
const ctx = terrain.getContext('2d');
if (!ctx) return;
const slider = panel.querySelector('input');
const turn = panel.querySelector('button');
const side = 512;
let angle = 0;
const relief = (x, z) => 63 + 46 * Math.sin(x / 90) * Math.cos(z / 70);
const ground = document.createElement('canvas');
ground.width = terrain.width;
ground.height = terrain.height;
const brush = ground.getContext('2d');
if (!brush) return;
function rotate(x, z, turns) {
for (let i = 0; i < turns; i++) [x, z] = [side - z, x];
return [x, z];
}
function project(x, z, height) {
return [400 + (x - z) * 0.72, 137 + (x + z) * 0.35 - height];
}
function surface() {
brush.clearRect(0, 0, ground.width, ground.height);
const height = (x, z) => relief(...rotate(x, z, 4 - angle));
const point = (x, z) => project(x, z, height(x, z));
function face(colour, ...points) {
brush.beginPath();
for (const p of points) brush.lineTo(...p);
brush.closePath();
brush.fillStyle = colour;
brush.fill();
brush.strokeStyle = '#153940';
brush.stroke();
}
const step = 16;
for (let z = 0; z < side; z += step) {
for (let x = 0; x < side; x += step) {
const u = x + step, v = z + step;
const level = height(x, z) / 110;
const light = 26 + 42 * level + (height(x, v) - height(u, z)) * .6;
face('hsl(' + (187 - 44 * level) + ' 32% ' + light + '%)',
point(x, z), point(u, z), point(u, v), point(x, v));
if (u === side) face('#386365', point(u, z), point(u, v), project(u, v, 0), project(u, z, 0));
if (v === side) face('#487d78', point(x, v), point(u, v), project(u, v, 0), project(x, v, 0));
}
}
}
function show() {
const z = Math.max(1, (slider.valueAsNumber - 1) * 2);
panel.querySelector('label b').textContent = slider.value + ' / ' + slider.max;
panel.querySelector('output b').textContent = z + '–' + (z + 2);
ctx.clearRect(0, 0, terrain.width, terrain.height);
ctx.drawImage(ground, 0, 0);
ctx.beginPath();
for (let x = 0; x <= side; x += 8) {
ctx.lineTo(...project(...rotate(x, z, angle), relief(x, z)));
}
ctx.lineCap = 'round';
ctx.strokeStyle = '#452104';
ctx.lineWidth = 13;
ctx.stroke();
ctx.strokeStyle = '#ffb456';
ctx.lineWidth = 8;
ctx.stroke();
}
function draw() {
surface();
show();
panel.hidden = false;
}
slider.addEventListener('input', show);
turn.addEventListener('click', () => {
angle = (angle + 1) % 4;
draw();
});
const release = card.closest('details');
if (release.open) draw();
else release.addEventListener('toggle', draw, {once: true});
})();