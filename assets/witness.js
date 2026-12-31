(() => {
const panel = document.querySelector(".raid-demo");
if (!panel) return;
const gap = panel.querySelector("#raid-gap");
const sees = panel.querySelector("#raid-sees");
const clock = panel.querySelector("#raid-clock");
const peer = panel.querySelector(".raid-peer");
const link = panel.querySelector(".raid-link");
const result = panel.querySelector("output");
const time = n => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
function show(input, text) {
input.setAttribute("aria-valuetext", text);
input.labels[0].querySelector("b").textContent = text;
}
function update() {
const distance = gap.valueAsNumber;
const x = distance * Number(gap.dataset.scale);
const remaining = Number(clock.max) - clock.valueAsNumber;
const words = panel.dataset;
const blocked = sees.checked ? words.visible : distance > Number(gap.dataset.reach) ? words.far : "";
show(gap, distance + " m");
show(clock, time(clock.valueAsNumber));
peer.setAttribute("transform", "translate(" + x + " 0)");
link.setAttribute("d", blocked ? "" : "M0 0H" + x);
result.textContent = blocked || (remaining ? words.sent.replace("{time}", time(remaining)) : words.expired);
}
update();
panel.querySelector(".raid-static").hidden = true;
panel.querySelectorAll("input[hidden],label[hidden]").forEach(el => { el.hidden = false; });
panel.addEventListener("input", update);
})();