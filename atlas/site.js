// Tapping a drawing opens it large, with its ward, hour and settings.
// Without this script the links still open the plain picture.
var $ = function (id) { return document.getElementById(id); };
var cards = Array.from(document.querySelectorAll(".card")), view = $("view"), at = 0;

function show(i) {
  at = (i + cards.length) % cards.length;
  var c = cards[at], d = c.dataset;
  $("v-img").src = c.href;
  $("v-img").alt = "Atlas in " + d.ward + " at " + d.time;
  $("v-ward").textContent = d.ward;
  $("v-time").textContent = d.time;
  ["steel", "media", "dropped", "usage"].forEach(function (k) { $("v-" + k).textContent = d[k]; });
  $("v-dropped").classList.toggle("over", parseFloat(d.dropped) > 2);   // past the regulator's 2% limit
  $("v-press").href = d.press;
}

cards.forEach(function (c, i) {
  c.addEventListener("click", function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // let people open it in a new tab
    e.preventDefault(); show(i); view.showModal();
  });
});
$("v-prev").onclick = function () { show(at - 1); };
$("v-next").onclick = function () { show(at + 1); };
$("v-close").onclick = function () { view.close(); };
view.addEventListener("click", function (e) { if (e.target === view) view.close(); });
view.addEventListener("close", function () { cards[at].focus(); });
view.addEventListener("keydown", function (e) {
  if (e.key === "ArrowLeft") show(at - 1);
  if (e.key === "ArrowRight") show(at + 1);
});
