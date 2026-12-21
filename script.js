// Price checker: same rules the stations charge.
// $0.50 to start, $2 for every started 30 minutes, $16 max per rental (unlock included).
(function () {
  var price = document.getElementById("pp-price");
  var note = document.getElementById("pp-note");
  var breakdown = document.getElementById("pp-breakdown");
  var buttons = document.querySelectorAll("button[data-min]");
  if (!price || !buttons.length) return;

  function money(cents) {
    return "$" + (cents / 100).toFixed(2).replace(/\.00$/, "");
  }

  function pick(minutes) {
    var blocks = Math.ceil(minutes / 30);
    var raw = 50 + 200 * blocks;
    var capped = raw > 1600;
    price.textContent = money(Math.min(raw, 1600));
    note.textContent = capped ? "the max, however long" : "total";
    breakdown.textContent = capped
      ? "Every rental tops out at $16, so the rest of the day is free, as long as it comes back within 24 hours."
      : "$0.50 to start, plus " + blocks + " × $2 for " + blocks * 30 + " minutes.";
    buttons.forEach(function (b) {
      var on = Number(b.dataset.min) === minutes;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.style.background = on ? "#141414" : "#fff";
      b.style.color = on ? "#fff" : "#141414";
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      pick(Number(b.dataset.min));
    });
  });
})();
