// PowerPit website. Plain JS, no build step.

function ppChips(buttons, attr, onPick) {
  function select(value) {
    buttons.forEach(function (b) {
      var on = b.dataset[attr] === String(value);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.style.background = on ? "#141414" : "#fff";
      b.style.color = on ? "#fff" : "#141414";
    });
    onPick(value);
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      select(b.dataset[attr]);
    });
  });
}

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
  ppChips(buttons, "min", function (value) {
    var minutes = Number(value);
    var blocks = Math.ceil(minutes / 30);
    var raw = 50 + 200 * blocks;
    var capped = raw > 1600;
    price.textContent = money(Math.min(raw, 1600));
    note.textContent = capped ? "the max, however long" : "total";
    breakdown.textContent = capped
      ? "Every rental tops out at $16, so the rest of the day is free, as long as it comes back within 24 hours."
      : "$0.50 to start, plus " + blocks + " × $2 for " + blocks * 30 + " minutes.";
  });
})();

// Host earnings estimate: rentals a week × about $4.50 a rental, host keeps 10–20%.
(function () {
  var earn = document.getElementById("pp-earn");
  var gross = document.getElementById("pp-gross");
  var buttons = document.querySelectorAll("button[data-rentals]");
  if (!earn || !buttons.length) return;
  function dollars(cents) {
    return "$" + Math.round(cents / 100).toLocaleString("en-US");
  }
  ppChips(buttons, "rentals", function (value) {
    var g = Number(value) * (52 / 12) * 450;
    earn.textContent = dollars(g * 0.1) + "–" + dollars(g * 0.2);
    gross.textContent = dollars(g);
  });
})();

// Example promos on the screen mockup.
(function () {
  var promos = [
    { kicker: "Every weekday", title: "Happy hour 4–7", line: "$5 drafts and half-price apps", bg: "#12351F" },
    { kicker: "Thursdays at 7", title: "League night", line: "Sign up at the front desk", bg: "#10233F" },
    { kicker: "Just added", title: "Smash burgers", line: "Ask your server about today’s special", bg: "#3A1206" },
  ];
  var screen = document.getElementById("pp-promo-screen");
  var buttons = document.querySelectorAll("button[data-promo]");
  if (!screen || !buttons.length) return;
  ppChips(buttons, "promo", function (value) {
    var p = promos[Number(value)];
    screen.style.background = p.bg;
    document.getElementById("pp-promo-kicker").textContent = p.kicker;
    document.getElementById("pp-promo-title").textContent = p.title;
    document.getElementById("pp-promo-line").textContent = p.line;
  });
})();

// "Want a station at your place?" form. Saves the inquiry to PowerPit's database
// (the public key can only add inquiries, never read them). If that fails, offers email instead.
(function () {
  var SUPABASE_URL = "https://yxzxotfdzxvedmbzuclj.supabase.co";
  var PUBLIC_KEY = "sb_publishable_GzHp6v8jK9ItqSppc2zkuA_qeLZtOQI";
  var EMAIL = "powerpitpowerbanks@gmail.com";
  var form = document.getElementById("pp-host-form");
  var error = document.getElementById("pp-form-error");
  var thanks = document.getElementById("pp-thanks-wrap");
  if (!form) return;
  var button = form.querySelector('button[type="submit"]');

  function value(name) {
    var el = form.elements[name];
    return el ? String(el.value || "").trim() : "";
  }
  function mailtoLink(d) {
    var body = [
      "Business: " + d.business_name,
      "Name: " + d.contact_name,
      "Email: " + d.email,
      "Phone: " + (d.phone || "-"),
      "Type: " + (d.business_type || "-"),
      "Where: " + (d.location || "-"),
      "",
      d.message || "",
    ].join("\n");
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent("PowerPit station at " + d.business_name) + "&body=" + encodeURIComponent(body);
  }
  function showError(text, d) {
    error.textContent = text + " ";
    if (d) {
      var a = document.createElement("a");
      a.href = mailtoLink(d);
      a.textContent = "Send it by email instead";
      error.appendChild(a);
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    error.textContent = "";
    if (value("website")) return; // bots fill the hidden field
    var d = {
      business_name: value("business_name"),
      contact_name: value("contact_name"),
      email: value("email"),
      phone: value("phone") || null,
      business_type: value("business_type") || null,
      location: value("location") || null,
      message: value("message") || null,
    };
    if (!d.business_name || !d.contact_name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) {
      showError("Please fill in your business name, your name and a valid email.");
      return;
    }
    button.disabled = true;
    button.textContent = "Sending…";
    fetch(SUPABASE_URL + "/rest/v1/host_leads", {
      method: "POST",
      headers: { apikey: PUBLIC_KEY, "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify(d),
    })
      .then(function (res) {
        if (res.ok) {
          form.hidden = true;
          thanks.hidden = false;
          thanks.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        return res.json().then(
          function (j) {
            var msg = j && j.message && !/violates|permission|column/i.test(j.message) ? j.message : "That didn't go through.";
            showError(msg, d);
          },
          function () {
            showError("That didn't go through.", d);
          }
        );
      })
      .catch(function () {
        showError("Couldn't reach the server.", d);
      })
      .then(function () {
        button.disabled = false;
        button.textContent = "Send";
      });
  });
})();
