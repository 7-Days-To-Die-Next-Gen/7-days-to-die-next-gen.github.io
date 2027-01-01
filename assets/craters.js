(() => {
const panel = document.querySelector(".crater-guide");
if (!panel) return;
const settings = panel.querySelector("fieldset");
const states = panel.dataset.states.split(" ");
const flags = settings.querySelectorAll("input[type=checkbox]");
const hints = panel.querySelectorAll("[data-result]");
function draw() {
const shape = Number(settings.querySelector("input:checked[type=radio]").value);
let mask = 0;
for (const flag of flags) if (flag.checked) mask |= Number(flag.value);
panel.classList.toggle("trench", shape === 1);
panel.dataset.result = states[shape * (1 << flags.length) + mask];
for (const hint of hints) hint.hidden = hint.dataset.result !== panel.dataset.result;
}
settings.addEventListener("change", draw);
draw();
settings.hidden = false;
panel.querySelector("[data-static]").hidden = true;
})();