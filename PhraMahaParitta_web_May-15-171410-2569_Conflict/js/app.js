/* ===============================================================
   app.js — init: load state, render sidebar/section, wire events
   =============================================================== */
window.PMP = window.PMP || {};

PMP.goToSection = function (sectionId, lineId) {
  PMP.state.currentSection = sectionId;
  PMP.closeWordPopup();
  PMP.renderSidebar();
  PMP.renderSection(sectionId);
  location.hash = "section-" + sectionId;
  if (lineId) {
    setTimeout(function () {
      var line = document.querySelector('.pali-line[data-line-id="' + lineId + '"]');
      if (line) line.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (window.innerWidth <= 800) {
    var sb = document.querySelector(".sidebar");
    if (sb) sb.classList.remove("open");
  }
};

PMP.wireSidebar = function () {
  var list = document.getElementById("sectionList");
  if (!list) return;
  list.addEventListener("click", function (e) {
    var link = e.target.closest(".section-link");
    if (!link) return;
    e.preventDefault();
    if (link.classList.contains("disabled")) return;
    var id = parseInt(link.getAttribute("data-section-id"), 10);
    if (id) PMP.goToSection(id);
  });

  var search = document.getElementById("sidebarSearch");
  if (search) search.addEventListener("input", function () {
    var q = search.value.trim().toLowerCase();
    document.querySelectorAll("#sectionList .section-link").forEach(function (l) {
      var text = (l.textContent + "").toLowerCase();
      l.style.display = (!q || text.indexOf(q) > -1) ? "" : "none";
    });
  });
};

PMP.init = function () {
  PMP.loadState();
  PMP.applyColorMode();
  PMP.applyFontSize();
  PMP.applyDark();
  PMP.applyTranslationToggle();

  PMP.renderSidebar();
  PMP.wireSidebar();
  PMP.wireWordHandlers();
  PMP.wireControls();
  PMP.wireSearch();
  PMP.wireBookmarks();

  var hash = location.hash.match(/section-(\d+)/);
  if (hash) PMP.state.currentSection = parseInt(hash[1], 10);
  PMP.renderSection(PMP.state.currentSection);
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", PMP.init);
} else {
  PMP.init();
}
