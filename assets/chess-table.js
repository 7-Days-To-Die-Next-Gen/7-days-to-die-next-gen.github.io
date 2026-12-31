for (const card of document.querySelectorAll(".chess-lesson")) {
const play = card.querySelector(".chess-play");
const queen = card.querySelector(".chess-queen");
const focus = card.querySelector(".chess-active");
const result = card.querySelector("output");
const moves = play.querySelectorAll("button");
function show(move) {
const x = move ? Number(move.dataset.x) : 140;
const y = move ? Number(move.dataset.y) : 20;
queen.setAttribute("x", x);
queen.setAttribute("y", y);
focus.setAttribute("x", x - 18);
focus.setAttribute("y", y - 18);
card.querySelector(".chess-targets").setAttribute("visibility", move ? "hidden" : "visible");
card.querySelector(".chess-mate").setAttribute("visibility", move?.dataset.square === "h4" ? "visible" : "hidden");
for (const button of moves) button.setAttribute("aria-pressed", String(button === move));
result.textContent = move ? move.dataset.answer : result.dataset.prompt;
}
for (const move of moves) {
move.addEventListener("click", () => show(move.getAttribute("aria-pressed") === "true" ? null : move));
}
show(null);
play.hidden = false;
}