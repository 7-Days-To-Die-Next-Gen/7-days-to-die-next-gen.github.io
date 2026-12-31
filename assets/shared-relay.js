(() => {
const panel = document.querySelector(".shared-relay");
if (!panel) return;
const settings = panel.querySelector("fieldset");
const flags = settings.querySelectorAll("[type=checkbox]");
const count = panel.querySelector("strong");
const messages = panel.querySelectorAll("[data-reason]");
function update() {
let mask = 0;
for (const flag of flags) {
if (flag.checked) mask |= Number(flag.value);
}
const pair = settings.querySelector("[type=radio]:checked");
const key = panel.dataset.states[Number(pair.value) * 8 + mask];
for (const message of messages) message.hidden = message.dataset.reason !== key;
count.textContent = key === "y" ? "600 / 600" : "0 / 600";
panel.dataset.visible = String(key === "y");
}
settings.addEventListener("change", update);
update();
panel.querySelector("[data-example]").hidden = true;
settings.hidden = false;
})();