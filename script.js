// Keep navigation visible without JS. On narrow screens the toggle reveals it.
(function () {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!toggle || !nav) return;
  const header = toggle.closest("header");
  toggle.hidden = false;

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
  }

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener("focusin", (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  window.matchMedia("(max-width: 980px)").addEventListener("change", () => setOpen(false));
})();

// Play each accent once. The unanimated page is fully visible by default.
(function () {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".drawing, .station img, .calculator, .monitor, .findings strong, .racer")
    .forEach((item) => observer.observe(item));
})();

function ppChips(buttons, attr, onPick) {
  function select(value) {
    buttons.forEach(function (b) {
      var on = b.dataset[attr] === String(value);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    onPick(value);
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      select(b.dataset[attr]);
    });
  });
}

// Host earnings estimate: rentals a week × about $4.50 a rental, host keeps 15%.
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
    earn.textContent = dollars(g * 0.15);
    gross.textContent = dollars(g);
  });
})();

// Sample ads on the screen mockup.
(function () {
  var ads = [
    { src: "assets/ad-burger.jpg", alt: "Sample ad: Brick and Bun burger night, $12 burger combo with a free shake upgrade every Friday" },
    { src: "assets/ad-earbuds.jpg", alt: "Sample ad: Volterra Buds wireless earbuds, premium sound and a 40-hour battery" },
    { src: "assets/ad-bowling.jpg", alt: "Sample ad: Bowling night at Riverdale Lanes, Friday at 8 PM, free food, drinks and parking" },
  ];
  var img = document.getElementById("pp-promo-img");
  var buttons = document.querySelectorAll("button[data-promo]");
  if (!img || !buttons.length) return;
  ads.forEach(function (a) { new Image().src = a.src; }); // preload so switching is instant
  ppChips(buttons, "promo", function (value) {
    var a = ads[Number(value)];
    img.src = a.src;
    img.alt = a.alt;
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
          thanks.focus({ preventScroll: true });
          thanks.scrollIntoView({ block: "center" });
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
        button.textContent = "Send inquiry";
      });
  });
})();
