(() => {
if (CSS.supports('(view-timeline: --scene block 0px) and (animation-range: exit-crossing 0% exit-crossing 100%)')) return;
const scene = document.querySelector('.hero > picture');
if (!scene || !window.IntersectionObserver) return;
const image = scene.querySelector('img');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let frame = 0;
function paint() {
frame = 0;
const { top, height } = scene.getBoundingClientRect();
const progress = height ? Math.min(1, Math.max(0, -top / height)) : 0;
image.style.setProperty('--hero-progress', progress);
}
function schedule() {
if (!frame) frame = requestAnimationFrame(paint);
}
let visible = false;
function update() {
if (motion.matches && visible) {
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
schedule();
} else {
window.removeEventListener('scroll', schedule);
window.removeEventListener('resize', schedule);
cancelAnimationFrame(frame);
frame = 0;
image.style.removeProperty('--hero-progress');
}
}
motion.addEventListener('change', update);
new IntersectionObserver(entries => {
visible = entries[entries.length - 1].isIntersecting;
update();
}).observe(scene);
})();