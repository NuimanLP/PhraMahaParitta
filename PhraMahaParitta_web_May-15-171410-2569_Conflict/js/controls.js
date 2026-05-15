/* ===============================================================
   controls.js — color mode, font size, dark mode toggle wiring
   =============================================================== */
window.PMP = window.PMP || {};

PMP.applyColorMode = function () {
  document.body.classList.remove("color-mode-role", "color-mode-vibhatti", "color-mode-off");
  document.body.classList.add("color-mode-" + PMP.state.colorMode);
  var groups = document.querySelectorAll('.ctl-group[data-control="colorMode"] .ctl-btn');
  groups.forEach(function (b) {
    b.classList.toggle("active", b.getAttribute("data-value") === PMP.state.colorMode);
  });
  if (PMP.renderLegend) PMP.renderLegend();
};

PMP.applyFontSize = function () {
  document.documentElement.style.setProperty("--font-base-size", PMP.state.fontSize + "px");
};

PMP.applyDark = function () {
  document.body.classList.toggle("dark", PMP.state.dark);
  var btn = document.getElementById("darkBtn");
  if (btn) btn.textContent = PMP.state.dark ? "☀" : "☾";
};

PMP.applyTranslationToggle = function () {
  var btn = document.getElementById("translationToggle");
  if (btn) {
    btn.classList.toggle("active", PMP.state.showUserTranslations);
    btn.title = PMP.state.showUserTranslations
      ? "กำลังแสดง: คำแปลของฉัน (คลิกเพื่อสลับเป็นต้นฉบับ)"
      : "กำลังแสดง: ต้นฉบับ (คลิกเพื่อสลับเป็นคำแปลของฉัน)";
  }
};

PMP.wireControls = function () {
  document.querySelectorAll('.ctl-group[data-control="colorMode"] .ctl-btn').forEach(function (b) {
    b.addEventListener("click", function () {
      PMP.state.colorMode = b.getAttribute("data-value");
      PMP.applyColorMode();
      PMP.saveState();
    });
  });

  var fp = document.getElementById("fontPlus");
  var fm = document.getElementById("fontMinus");
  if (fp) fp.addEventListener("click", function () {
    PMP.state.fontSize = Math.min(22, PMP.state.fontSize + 1);
    PMP.applyFontSize(); PMP.saveState();
  });
  if (fm) fm.addEventListener("click", function () {
    PMP.state.fontSize = Math.max(13, PMP.state.fontSize - 1);
    PMP.applyFontSize(); PMP.saveState();
  });

  var db = document.getElementById("darkBtn");
  if (db) db.addEventListener("click", function () {
    PMP.state.dark = !PMP.state.dark;
    PMP.applyDark(); PMP.saveState();
  });

  var tt = document.getElementById("translationToggle");
  if (tt) tt.addEventListener("click", function () {
    PMP.state.showUserTranslations = !PMP.state.showUserTranslations;
    PMP.applyTranslationToggle();
    PMP.saveState();
    PMP.renderSection(PMP.state.currentSection);
  });

  var menuBtn = document.getElementById("menuBtn");
  if (menuBtn) menuBtn.addEventListener("click", function () {
    document.querySelector(".sidebar").classList.toggle("open");
  });
};
