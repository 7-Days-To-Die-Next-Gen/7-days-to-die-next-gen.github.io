(() => {
const card = document.querySelector(".deck-demo");
if (!card) return;
const plans = JSON.parse(card.dataset.plans);
const buttons = [...card.querySelectorAll("button")];
const [steps, outside] = card.querySelectorAll("output strong");
const line = card.querySelector(".deck-line");
const area = card.querySelector(".deck-area");
const pressed = button => button.getAttribute("aria-pressed") === "true";
function change(event) {
const button = event.currentTarget;
button.setAttribute("aria-pressed", String(!pressed(button)));
const mask = buttons.reduce((m, b, i) => pressed(b) ? m | (1 << i) : m, 0);
const plan = plans[mask];
line.setAttribute("d", plan.route);
area.setAttribute("d", plan.area);
steps.textContent = plan.steps ?? card.dataset.none;
outside.textContent = plan.outside;
}
for (const button of buttons) {
button.addEventListener("click", change);
button.disabled = false;
}
card.querySelector(".deck-static").hidden = true;
card.querySelector(".deck-action").hidden = false;
})();