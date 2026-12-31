(() => {
const card = document.querySelector(".power-layout");
if (!card) return;
const switcher = card.querySelector(".power-switch");
const banks = [...switcher.querySelectorAll("button")];
const result = card.querySelector("output");
const tiles = [...card.querySelectorAll("[data-place]")].map(slot => {
const button = document.createElement("button");
button.type = "button";
button.dataset.side = slot.dataset.side;
button.setAttribute("aria-label", slot.dataset.place);
button.setAttribute("aria-pressed", String(slot.dataset.side === "yes"));
button.append(slot.firstElementChild);
slot.replaceWith(button);
button.addEventListener("click", () => {
button.setAttribute("aria-pressed", String(!selected(button)));
update();
});
return button;
});
function selected(button) {
return button.getAttribute("aria-pressed") === "true";
}
function update() {
const ordinary = selected(banks[0]);
const placed = tiles.filter(selected);
const sides = placed.filter(t => t.dataset.side === "yes").length;
card.classList.toggle("power-ordinary", ordinary);
result.querySelector("b span").textContent = ordinary ? 0 : sides;
result.lastElementChild.textContent = ordinary ? result.dataset.normal :
sides !== placed.length ? result.dataset.corner : result.dataset.ready;
}
banks.forEach(bank => bank.addEventListener("click", () => {
banks.forEach(b => b.setAttribute("aria-pressed", String(b === bank)));
update();
}));
update();
switcher.hidden = card.querySelector(".power-hint").hidden = false;
})();