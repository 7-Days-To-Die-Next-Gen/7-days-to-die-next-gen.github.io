for (const plan of document.querySelectorAll('.boss-plan')) {
const picks = plan.querySelector('.wave-picks');
const orders = JSON.parse(plan.dataset.orders);
const list = plan.querySelector('ol');
const cards = new Map(Array.from(list.children, card => [Number(card.dataset.boss), card]));
const rewards = plan.querySelectorAll('.wave-reward');
const value = key => Number(picks.querySelector('input[name="wave-' + key + '"]:checked').value);
function show() {
const trigger = value('trigger');
const order = orders[value('stage')][trigger];
const lineup = order.map(id => cards.get(id));
for (const card of lineup) card.hidden = false;
list.replaceChildren(...lineup);
rewards[0].hidden = trigger === 0;
rewards[1].hidden = trigger !== 0;
}
show();
picks.addEventListener('change', show);
plan.querySelector('.wave-static').hidden = true;
picks.hidden = false;
}