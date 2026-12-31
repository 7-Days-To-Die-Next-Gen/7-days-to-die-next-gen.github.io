(() => {
"use strict";
const { cos, sin, PI } = Math;
const iron = 0x637279, rim = 0xa5abb0, dark = 0x29343b, coal = 0x172025;
const copper = 0xad5a35, brass = 0xeca14a, cream = 0xe7dcb1, teal = 0x338c92;
const live = 0x85e2a2, blue = 0x42dfff, wire = 0xffc45c;
const sides = [-1, 1];
const minus = (a, b) => a.map((n, i) => n - b[i]);
const cross = ([x, y, z], [u, v, w]) => [y*w-z*v, z*u-x*w, x*v-y*u];
function unit(v) {
const length = Math.hypot(...v);
return v.map(n => n / length);
}
const plus = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z];
function model(kind, step) {
const faces = [];
let part = 0;
function triangle(c, a, b, d) {
const [x, y, z] = unit(cross(minus(b, a), minus(d, a)));
const light = 0.63 + 0.51 * Math.max(0, -0.46*x + 0.78*y + 0.42*z) + 0.16*Math.abs(z);
const bright = c === live || c === wire || c === blue;
const shade = (bright ? 1.18 : light) * (!step || part === step ? 1 : 0.56);
const rgb = [16, 8, 0].map(shift => Math.min(255, ((c >> shift) & 255) * shade) | 0);
faces.push({ a, b, d, rgb, selected: part === step && step > 0 });
}
function quad(c, a, b, d, e) {
triangle(c, a, b, d);
triangle(c, a, d, e);
}
function box(c, x, y, z, width, height, depth) {
const l = x-width/2, r = x+width/2, t = y+height/2, b = y-height/2, f = z+depth/2, h = z-depth/2;
const p = [[l,b,f],[r,b,f],[r,t,f],[l,t,f],[l,b,h],[r,b,h],[r,t,h],[l,t,h]];
for (let i=0; i<4; i++) {
const j = (i+1)%4;
quad(c, p[i], p[i+4], p[j+4], p[j]);
}
quad(c, p[0], p[1], p[2], p[3]);
quad(c, p[7], p[6], p[5], p[4]);
}
function pipe(c, a, b, r, count=8) {
const axis = unit(minus(b, a));
const u = unit(cross(axis, Math.abs(axis[1]) > 0.8 ? [1,0,0] : [0,1,0]));
const v = cross(axis, u);
let p, q;
for (let i=0; i<=count; i++) {
const angle = 2*PI*i/count;
const offset = u.map((n,j) => r*(cos(angle)*n + sin(angle)*v[j]));
const m = plus(a, ...offset), n = plus(b, ...offset);
if (i) {
quad(c, p, m, n, q);
triangle(c, a, m, p);
triangle(c, b, q, n);
}
p = m;
q = n;
}
}
function cable(c, a, b, arch) {
let last = a;
for (let i=1; i<=14; i++) {
const t = i/14;
const end = a.map((n,j) => n + (b[j]-n)*t);
end[1] += 4*t*(1-t)*arch;
pipe(c, last, end, .024, 6);
last = end;
}
}
function dial(x,y,z,r) {
pipe(coal,[x,y,z],[x,y,z+.035],r,16);
pipe(cream,[x,y,z+.035],[x,y,z+.04],.81*r,16);
pipe(coal,[x,y,z+.046],[x+.42*r,y+.45*r,z+.046],.009,5);
}
function floor(x,y,z,w,d) {
box(dark,x,y-.12,z,w,.16,d);
box(iron,x,y-.04,z,w-.025,.08,d-.025);
for (let i=1; i<w; i++) box(dark,x-w/2+i,y,z,.012,.002,d-.025);
for (let i=1; i<d; i++) box(dark,x,y,z-d/2+i,w-.025,.002,.012);
for (let i=0; i<w*4; i++) box(i%2 ? coal : brass,x-w/2+.125+i/4,y-.115,z+d/2,.25,.07,.009);
}
function crate(x, offset=0) {
function panel(c, x, y, z, w, h, d) { box(c, x, y+offset, z, w, h, d); }
panel(dark,x,.5,0,.98,1,.97);
for (const i of sides) {
panel(iron,x,i*.445+.5,0,.99,.085,.99);
panel(iron,x+.44*i,.5,0,.092,.97,.99);
for (const j of sides) {
panel(rim,x+i*.39,.5+j*.375,.5,.105,.12,.02);
panel(iron,x+i*.49,.5+j*.15,0,.007,.21,.76);
}
}
panel(iron,x,.5,.47,.73,.68,.06);
panel(rim,x,.51,.504,.68,.52,.025);
panel(cream,x,.51,.518,.61,.43,.01);
panel(coal,x,.82,.52,.105,.195,.065);
panel(brass,x,.8,.555,.072,.076,.02);
for (let i=-3; i<=3; i++) panel(i%2 ? brass : coal,x+.088*i,.947,.498,.087,.056,.016);
}
function relay(x) {
box(dark,x,1.05,0,.86,.10,.53);
box(teal,x,1.30,0,.78,.46,.49);
box(iron,x,1.546,0,.83,.048,.53);
for (const i of sides) {
box(copper,x+i*.36,1.3,0,.056,.44,.51);
for (let j=0; j<5; j++) box(dark,x+i*.398,1.16+j*.07,0,.026,.034,.33);
}
dial(x-.19,1.325,.25,.135);
box(coal,x+.13,1.404,.26,.335,.15,.035);
for (const i of [-.006,.096,.157]) box(cream,x+i,1.403,.28,.022,.103,.015);
for (const i of sides) pipe(cream,[x+.045,1.39,.28],[x+.044+i*.05,1.45,.28],.012);
for (let j=0; j<3; j++) box(cream,x+.208,1.36+j*.044,.28,.102,.018,.018);
for (let j=0; j<3; j++) {
box(coal,x+.045+j*.102,1.214,.26,.064,.125,.043);
box(j ? brass : live,x+.046+j*.102,1.237,.29,.046,.054,.03);
}
pipe(copper,[x-.19,1.125,.23],[x-.19,1.125,.29],.042);
for (const i of sides) {
pipe(dark,[x+i*.26,1.57,0],[x+i*.26,1.71,0],.042);
pipe(brass,[x+i*.26,1.69,0],[x+i*.26,1.74,0],.046);
}
}
function coupler(x,z) {
pipe(dark,[x,.04,z],[x,.53,z],.086);
for (let n=0; n<5; n++) pipe(iron,[x,.09+.07*n,z],[x,.12+.07*n,z],.095);
box(teal,x,.565,z,.372,.315,.188);
box(coal,x,.586,z+.098,.302,.173,.018);
box(blue,x,.58,z+.113,.21,.025,.02);
pipe(brass,[x,.413,z+.07],[x,.413,z+.145],.05);
for (const i of sides) {
const u=x+.09*i;
box(blue,u,.58,z+.115,.053,.084,.02);
pipe(dark,[u,.72,z],[u,.795,z],.06);
pipe(rim,[u,.796,z],[u,.895,z],.04);
pipe(brass,[u,.895,z],[u,.93,z],.027);
}
}
function storage() {
floor(0,0,0,4,2);
part=1;
crate(-1.5);
crate(-.5);
part=2;
relay(-1.5);
part=3;
floor(1.5,1.66,0,1,2);
for (const i of sides) {
box(iron,1.88,.75,.81*i,.12,1.50,.12);
pipe(rim,[1.88,.62,.81*i],[1.13,1.5,.81*i],.042);
}
crate(1.5,1.66);
coupler(.44,.49);
cable(blue,[-1.24,1.735,0],[1.5,2.66,0],.57);
part=4;
if (step === 4) {
box(coal,-1.5,.51,.595,.95,.373,.063);
for (const dx of [-.3,0,.3]) {
box(rim,-1.5+dx,.51,.634,.278,.3,.034);
box(dark,-1.5+dx,.51,.651,.248,.268,.02);
}
box(teal,-1.2,.51,.695,.202,.171,.035);
box(coal,-1.2,.51,.716,.11,.088,.023);
for (let n=0; n<5; n++) box(brass,-1.276+n*.038,.425,.715,.018,.04,.021);
}
}
function machine(x, bank=false) {
box(coal,x,.45,0,.81,.82,.77);
for (const i of sides) {
box(bank ? iron : copper,x,.46+i*.38,0,.96,.116,.935);
box(rim,x+i*.435,.45,.406,.064,.84,.065);
box(iron,x+i*.435,.45,-.406,.064,.84,.065);
for (let j=0; j<5; j++) box(iron,x+i*.407,.22+j*.106,0,.031,.053,.59);
pipe(dark,[x+i*.229,.877,0],[x+i*.229,.946,0],.041);
}
if (bank) {
for (const side of sides) for (const row of sides) {
const u=x+.19*side, v=.455+.154*row;
box(0x687d68,u,v,.40,.342,.254,.067);
box(cream,u,v-.015,.438,.191,.079,.011);
for (const i of sides) pipe(i<0 ? coal : copper,[u+i*.117,v+.084,.424],[u+i*.117,v+.084,.471],.032);
}
} else {
for (let n=0; n<4; n++) {
const u=x-.305+n*.118;
pipe(copper,[u,.519,.378],[u,.39,.492],.039);
pipe(rim,[u,.39,.492],[u,.31,.492],.038);
}
pipe(dark,[x-.375,.277,.483],[x+.084,.277,.483],.066);
box(copper,x+.236,.55,.416,.28,.32,.115);
dial(x+.23,.584,.48,.097);
pipe(dark,[x-.35,.883,-.297],[x-.35,1.127,-.297],.062);
pipe(rim,[x-.35,1.127,-.297],[x-.35,1.16,-.297],.074);
}
pipe(step && step !== 4 ? coal : live,[x+.314,.852,.465],[x+.314,.852,.497],.032);
}
function power() {
floor(0,0,0,4,2);
part=1;
machine(-1.5);
part=2;
machine(-.5,true);
cable(wire,[-1.271,.946,0],[-.729,.946,0],.245);
cable(wire,[-.271,.946,0],[1.5,1.515,0],.421);
part=3;
machine(.5);
part=4;
box(dark,1.5,.06,0,.615,.12,.515);
pipe(iron,[1.5,.12,0],[1.5,1.37,0],.066);
for (const i of sides) {
pipe(brass,[1.5+i*.20,.09,0],[1.5,.45,0],.026);
box(copper,1.5,.775+i*.476,0,.168,.126,.168);
}
box(iron,1.5,1.57,0,.72,.475,.234);
box(coal,1.5,1.57,.108,.65,.413,.18);
for (const i of sides) {
pipe(step && step !== 4 ? iron : wire,[1.5+i*.15,1.579,.199],[1.5+i*.15,1.579,.238],.138,16);
pipe(step && step !== 4 ? dark : 0xffedb5,[1.5+i*.15,1.579,.227],[1.5+i*.15,1.579,.249],.104,16);
}
box(brass,1.5,1.819,.068,.758,.051,.435);
}
function stop(y) {
floor(0,y,2,4,1);
box(coal,0,y+.066,2,.646,.13,.456);
box(brass,0,y+.609,2,.511,1.043,.328);
box(coal,0,y+.636,2.17,.411,.856,.051);
box(brass,0,y+1.168,2,.578,.096,.412);
for (const i of sides) pipe(i>0 ? cream : copper,[0,y+.569+i*.172,2.196],[0,y+.569+i*.172,2.263],.132);
pipe(live,[0,y+.972,2.196],[0,y+.972,2.23],.05);
}
function lift() {
part=1;
for (const i of sides) for (const j of sides) {
box(iron,1.43*i,3.5,1.43*j,.119,7,.119);
for (let k=0; k<=6; k++) box(rim,1.43*i,k+.5,1.43*j,.16,.098,.16);
}
for (const i of sides) {
box(iron,1.43*i,7,0,.154,.118,3);
box(iron,0,7,1.43*i,3,.118,.154);
}
part=2;
stop(0);
stop(4);
part=3;
box(dark,-1.5,.4,2,.36,.8,.36);
box(brass,-1.5,.53,2.196,.29,.26,.043);
cable(wire,[-1.5,.8,2],[-.18,.85,2],.371);
part=4;
const y = step === 4 ? 4 : 0;
floor(0,y,0,3,3);
for (const i of sides) {
for (const j of sides) {
box(copper,1.26*i,y+1.30,1.26*j,.092,2.6,.092);
for (const k of [0,2.4]) box(dark,1.32*i,y+k+.07,1.32*j,.205,.28,.205);
}
box(brass,1.27*i,y+.95,0,.064,.08,2.51);
box(iron,1.27*i,y+.51,0,.044,.048,2.51);
box(brass,1.26*i,y+2.55,0,.114,.12,2.68);
box(brass,0,y+2.55,1.26*i,2.68,.12,.114);
}
for (let i=-3; i<=3; i++) box(iron,0,y+2.57,i*.349,2.57,.063,.149);
box(brass,0,y+.95,-1.27,2.5,.08,.064);
box(iron,0,y+.51,-1.27,2.5,.048,.044);
}
({ me: storage, power, lift })[kind]();
return faces;
}
function render(ctx, faces, yaw, pitch, zoom) {
const { width: w, height: h } = ctx.canvas;
const image = ctx.createImageData(w,h), pixel = image.data;
const depth = new Float32Array(w*h).fill(-Infinity);
const mask = new Uint8Array(w*h);
const ca = cos(yaw), sa = sin(yaw), cp = cos(pitch), sp = sin(pitch);
let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
function project([x,y,z]) {
const px = x*ca-z*sa, planar = x*sa+z*ca, py = planar*sp-y*cp;
left = Math.min(left,px);
right = Math.max(right,px);
top = Math.min(top,py);
bottom = Math.max(bottom,py);
return [px,py,planar*cp+y*sp];
}
const projected = faces.map(f => [project(f.a),project(f.b),project(f.d)]);
const scale = Math.min(.89*w/(right-left),.86*h/(bottom-top))*zoom;
const ox = (w-scale*(right+left))/2, oy = (h-scale*(top+bottom))/2;
for (let n=0; n<faces.length; n++) {
const [[x,y,z],[u,v,t],[j,k,s]] = projected[n];
const ax = x*scale+ox, ay = y*scale+oy, bx = u*scale+ox, by = v*scale+oy;
const cx = j*scale+ox, cy = k*scale+oy, ux = bx-ax, uy = by-ay, vx = cx-ax, vy = cy-ay;
const area = ux*vy-uy*vx;
if (area >= -0.0001) continue; // Hidden faces and edge-on triangles.
const x0 = Math.max(0,Math.ceil(Math.min(ax,bx,cx))), x1 = Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
const y0 = Math.max(0,Math.ceil(Math.min(ay,by,cy))), y1 = Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
const { rgb, selected } = faces[n];
const du = vy/area, dv = -uy/area;
for (let row=y0; row<=y1; row++) {
let a = ((x0-ax)*vy-(row-ay)*vx)/area, b = ((row-ay)*ux-(x0-ax)*uy)/area;
for (let col=x0, p=row*w+col; col<=x1; col++, p++, a+=du, b+=dv) {
if (a < -1e-6 || b < -1e-6 || a+b > 1.000001) continue;
const d = (z+(t-z)*a+(s-z)*b)*scale;
if (d <= depth[p]) continue;
depth[p] = d;
mask[p] = selected;
const m = p*4;
pixel[m] = rgb[0];
pixel[m+1] = rgb[1];
pixel[m+2] = rgb[2];
pixel[m+3] = 255;
}
}
}
const delta = Math.max(1,Math.round(w/450));
for (let p=0; p<w*h; p++) {
if (!Number.isFinite(depth[p])) continue;
const i = p*4, l = p-delta, r = p+delta, up = p-w*delta, down = p+w*delta;
if (mask[p] && !(mask[l] && mask[r] && mask[up] && mask[down])) {
pixel[i] = 255; pixel[i+1] = 194; pixel[i+2] = 94;
} else {
const d = Math.max(depth[l],depth[r],depth[up],depth[down])-depth[p];
const shade = d>delta*3.2 ? .72 : 1;
const grain = ((Math.imul(p, 73244475) ^ (p*9419)) >>> 28)-7;
for (let k=i; k<i+3; k++) pixel[k] = pixel[k]*shade + grain;
}
}
ctx.putImageData(image,0,0);
}
const german = document.documentElement.lang.startsWith("de");
const label = (en,de) => german ? de : en;
const titles = {
me: label("ME storage","ME-Lager"),
power: label("Parallel battery bank","Parallelbatteriebank"),
lift: label("Passenger lift","Personenaufzug")
};
function assemble(target) {
const kind = target.dataset.assembly;
const lesson = target.closest("[data-lesson]");
if (!lesson || !Object.hasOwn(titles,kind)) return;
const steps = [...lesson.querySelectorAll("button[data-step]")];
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
if (!ctx) return; // Leave the original illustration and text in place.
const defaults = kind === "lift" ? [.68,.32] : [.47,.40];
let [yaw,pitch] = defaults;
let zoom = 1, step = 0, visible = !("IntersectionObserver" in window), frame = 0, drag = null;
let faces = model(kind,step);
const title = document.createElement("strong");
title.className = "assembly-part";
title.setAttribute("aria-live","polite");
title.textContent = titles[kind];
const hint = document.createElement("span");
hint.className = "assembly-hint";
hint.textContent = label("Drag or use arrow keys to rotate","Zum Drehen ziehen oder Pfeiltasten nutzen");
const controls = document.createElement("div");
controls.className = "assembly-tools";
canvas.tabIndex = 0;
canvas.setAttribute("role","img");
canvas.setAttribute("aria-label", titles[kind] + " · 3D. " + hint.textContent);
function control(text, name, action) {
const button = document.createElement("button");
button.type = "button";
button.textContent = text;
button.title = name;
button.setAttribute("aria-label",name);
button.addEventListener("click",action);
controls.append(button);
return button;
}
const zoomOut = control("−",label("Zoom out","Verkleinern"), () => magnify(-1));
const zoomIn = control("+",label("Zoom in","Vergrößern"), () => magnify(1));
const reset = label("Reset","Zurücksetzen");
control(reset,reset,() => select(0));
function paint() {
frame = 0;
if (!visible || !canvas.clientWidth) return;
const ratio = Math.min(drag ? 1 : 2, (drag ? 480 : 1100)/canvas.clientWidth);
const w = Math.round(canvas.clientWidth*ratio), h = Math.round(canvas.clientHeight*ratio);
if (!w || !h) return;
if (canvas.width !== w || canvas.height !== h) {
canvas.width = w;
canvas.height = h;
}
render(ctx,faces,yaw,pitch,zoom);
canvas.removeAttribute("aria-busy");
}
function draw() {
if (visible && !frame) frame = requestAnimationFrame(paint);
}
function magnify(amount) {
zoom = Math.max(.75, Math.min(2,zoom+.25*amount));
zoomOut.disabled = zoom === .75;
zoomIn.disabled = zoom === 2;
draw();
}
function select(value) {
canvas.setAttribute("aria-busy","true");
step = value;
[yaw,pitch] = defaults;
zoom = 1;
if (step === 4 && kind === "me") { yaw=.16; pitch=.18; }
for (const button of steps) button.setAttribute("aria-pressed",String(+button.dataset.step === step));
const active = steps.find(el => +el.dataset.step === step);
title.textContent = active ? step + " · " + (active.dataset.part || active.textContent) : titles[kind];
faces = model(kind,step);
magnify(0);
}
function turn(dx,dy) {
yaw += dx;
pitch = Math.max(.03,Math.min(1.34,pitch+dy));
draw();
}
canvas.addEventListener("keydown",event => {
if (event.altKey || event.metaKey || event.ctrlKey) return;
switch (event.key) {
case "ArrowLeft": turn(.23,0); break;
case "ArrowRight": turn(-.23,0); break;
case "ArrowUp": turn(0,.15); break;
case "ArrowDown": turn(0,-.15); break;
case "+": case "=": magnify(1); break;
case "-": magnify(-1); break;
case "Home": select(0); break;
default: return;
}
event.preventDefault();
});
canvas.addEventListener("pointerdown",event => {
if (drag || !event.isPrimary || event.button !== 0) return;
canvas.setPointerCapture(event.pointerId);
drag = event;
});
canvas.addEventListener("pointermove",event => {
if (event.pointerId !== drag?.pointerId) return;
turn((drag.clientX-event.clientX)*.013,(event.clientY-drag.clientY)*.009);
drag = event;
});
canvas.addEventListener("lostpointercapture",() => { drag=null; draw(); });
target.replaceChildren(title,canvas,hint,controls);
target.classList.add("assembly-ready");
for (const button of steps) {
button.disabled = false;
button.addEventListener("click", event => {
select(step === +button.dataset.step ? 0 : +button.dataset.step);
const box = target.getBoundingClientRect();
if (event.detail && (box.top < 0 || box.bottom > innerHeight))
target.scrollIntoView({block:"nearest",behavior:"instant"});
});
}
if ("ResizeObserver" in window) new ResizeObserver(draw).observe(canvas);
else window.addEventListener("resize",draw);
if ("IntersectionObserver" in window) new IntersectionObserver(entries => {
visible = entries[entries.length-1].isIntersecting;
if (visible) draw();
}).observe(target);
draw();
}
for (const link of document.querySelectorAll("a[data-preview]")) {
const dialog = document.getElementById("preview-" + link.dataset.preview);
if (!dialog || typeof dialog.showModal !== "function") continue;
const target = dialog.querySelector("[data-assembly]");
if (!target) continue;
link.setAttribute("aria-haspopup", "dialog");
link.setAttribute("aria-controls", dialog.id);
link.addEventListener("click", event => {
if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
if (!target.classList.contains("assembly-ready")) assemble(target);
if (!target.classList.contains("assembly-ready")) return; // No canvas. Follow the illustrated guide.
dialog.showModal();
event.preventDefault();
});
}
const targets = [...document.querySelectorAll("[data-assembly]")].filter(el => !el.closest("dialog"));
if ("IntersectionObserver" in window) {
const observer = new IntersectionObserver(entries => {
for (const entry of entries) if (entry.isIntersecting) {
observer.unobserve(entry.target);
assemble(entry.target.querySelector("[data-assembly]"));
}
});
targets.forEach(target => observer.observe(target.closest("[data-lesson]")));
} else targets.forEach(assemble);
})();