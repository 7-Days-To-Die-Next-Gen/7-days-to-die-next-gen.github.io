for (const bay of document.querySelectorAll('#truck-bay')) {
const count = bay.querySelector('#bay-count');
const power = bay.querySelector('#bay-power');
const totals = bay.querySelectorAll('output b');
const selected = bay.querySelector('label b');
function update() {
const quantity = count.valueAsNumber;
selected.textContent = quantity;
bay.classList.toggle('powered', power.checked);
for (const material of totals) {
const single = power.checked ? material.dataset.powered : material.dataset.manual;
material.textContent = quantity * Number(single);
}
}
const title = bay.querySelector('output strong');
title.textContent = title.dataset.total;
bay.querySelector('fieldset').addEventListener('input', update);
update();
bay.querySelector('fieldset').hidden = false;
}