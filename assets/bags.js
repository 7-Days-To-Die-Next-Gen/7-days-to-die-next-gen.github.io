(() => {
"use strict";
const number = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 1});
document.querySelectorAll(".bag-demo .bag-row").forEach(row => {
const input = row.querySelector("input");
const amount = row.querySelector("label b");
const result = row.querySelector("output");
const band = row.querySelector(".bag-band");
const bonus = Number(row.dataset.bonus);
function show() {
const percent = input.valueAsNumber;
const share = percent + "%";
amount.textContent = share;
result.value = number.format(1 + bonus * percent / 100) + "×";
input.setAttribute("aria-valuetext", share + " · " + result.value);
band.style.setProperty("--share", share);
}
input.addEventListener("input", show);
show();
input.hidden = false;
});
})();