// ---------- NAV ACTIVE STATE ----------
document.addEventListener("DOMContentLoaded", function () {
  const here = window.location.pathname.split("/").pop() || "index.html";
  const hash = window.location.hash;
  document.querySelectorAll(".nav-links a").forEach(function (link) {
    const href = link.getAttribute("href");
    if (href === here + hash || (hash && href === hash) || (!hash && href === here)) {
      link.classList.add("active");
    }
  });

  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-links a");

  if (sections.length) {
    window.addEventListener("scroll", function () {
      let current = "";
      sections.forEach(function (sec) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 100) current = sec.id;
      });
      if (current) {
        navLinks.forEach(function (link) {
          const href = link.getAttribute("href");
          link.classList.toggle("active", href === "#" + current || href === here + "#" + current);
        });
      }
    });
  }
});

// ---------- PRESET BUTTONS ----------
function setPreset(value, btn) {
  document.getElementById("count").value = value;
  document.querySelectorAll(".preset-btn").forEach(function (b) {
    b.classList.remove("active");
  });
  btn.classList.add("active");
}

// ---------- GENERATOR ----------
const runBtn = document.getElementById("runBtn");
const counterDisplay = document.getElementById("counterDisplay");
const counterNum = document.getElementById("counterNum");
const counterTotal = document.getElementById("counterTotal");
const warningBox = document.getElementById("warningBox");
const resultBox = document.getElementById("resultBox");
const resultLink = document.getElementById("resultLink");

let tickTimer = null;

window.addEventListener("message", function (event) {
  const data = event.data;
  if (data && typeof data === "object" && "ok" in data) {
    clearInterval(tickTimer);

    if (data.ok) {
      counterNum.textContent = counterTotal.textContent;
      warningBox.textContent = "⚠ Go check your Google Form — open the Responses tab and refresh to see the count increase.";
      warningBox.classList.add("show");
      if (resultBox) resultBox.classList.add("show");
    } else {
      warningBox.textContent = "⚠ " + data.message;
      warningBox.classList.add("show");
      if (resultBox) resultBox.classList.remove("show");
    }

    runBtn.disabled = false;
    runBtn.textContent = "Generate Responses";
  }
});

function generate() {
  const formLinkEl = document.getElementById("formLink");
  const urlEl = document.getElementById("deployUrl");
  const countEl = document.getElementById("count");

  const formLink = formLinkEl ? formLinkEl.value.trim() : "";
  const url = urlEl.value.trim();
  const count = parseInt(countEl.value, 10);

  warningBox.classList.remove("show");
  if (resultBox) resultBox.classList.remove("show");
  counterDisplay.classList.remove("show");

  if (formLinkEl && !formLink) {
    warningBox.textContent = "⚠ Paste your Google Form link first.";
    warningBox.classList.add("show");
    return;
  }

  if (!url) {
    warningBox.textContent = "⚠ Paste your Deployment URL first.";
    warningBox.classList.add("show");
    return;
  }

  if (!count || count < 1 || count > 100) {
    warningBox.textContent = "⚠ Enter a response count between 1 and 100.";
    warningBox.classList.add("show");
    return;
  }

  if (resultLink && formLink) resultLink.href = formLink;

  runBtn.disabled = true;
  runBtn.textContent = "Generating…";

  counterNum.textContent = "0";
  counterTotal.textContent = count;
  counterDisplay.classList.add("show");

  let submitted = 0;
  const interval = Math.max(80, Math.min(500, 6000 / count));

  tickTimer = setInterval(function () {
    if (submitted < count) {
      submitted++;
      counterNum.textContent = submitted;
    } else {
      clearInterval(tickTimer);
    }
  }, interval);

  const form = document.createElement("form");
  form.method = "POST";
  form.action = url;
  form.target = "hiddenFrame";

  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "count";
  input.value = count;

  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}

// ---------- COPY CODE ----------
function copyCode(id) {
  const box = document.getElementById(id);
  box.select();
  box.setSelectionRange(0, 999999);
  navigator.clipboard.writeText(box.value).then(function () {
    const btn = box.parentElement.querySelector(".copy-btn");
    const original = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(function () { btn.textContent = original; }, 1500);
  });
}
