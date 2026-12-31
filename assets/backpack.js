(() => {
"use strict";
const demo = document.querySelector(".pack-demo");
if (!demo) return;
const bandages = demo.querySelector("#pack-lock-0");
const wood = demo.querySelector("#pack-lock-1");
const distance = demo.querySelector("#pack-distance");
const sight = demo.querySelector("#pack-sight");
const space = demo.querySelector("#pack-space");
const output = demo.querySelector("output");
const reading = demo.querySelector(".pack-visitor b");
const metres = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 1});
function outcome() {
if (distance.valueAsNumber > Number(distance.dataset.reach)) return "far";
if (!sight.checked) return "blocked";
if (!space.checked) return "full";
if (bandages.checked) return wood.checked ? "locked" : "wood";
return wood.checked ? "bandages" : "both";
}
function show() {
reading.textContent = metres.format(distance.valueAsNumber) + " m";
distance.setAttribute("aria-valuetext", reading.textContent);
const message = output.dataset[outcome()];
if (output.value !== message) output.value = message;
}
demo.addEventListener("input", show);
reading.setAttribute("aria-hidden", "true");
show();
demo.querySelectorAll(".pack-static").forEach(el => el.hidden = true);
demo.querySelectorAll("input, .pack-action").forEach(el => el.hidden = false);
demo.classList.add("ready");
})();