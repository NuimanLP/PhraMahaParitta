/* ===============================================================
   search.js — search modal across all sections + words
   =============================================================== */
window.PMP = window.PMP || {};

PMP.openSearch = function () {
  var m = document.getElementById("searchModal");
  if (!m) return;
  m.classList.add("open");
  var input = m.querySelector("input");
  if (input) { input.value = ""; input.focus(); PMP.runSearch(""); }
};

PMP.closeSearch = function () {
  var m = document.getElementById("searchModal");
  if (m) m.classList.remove("open");
};

PMP.runSearch = function (q) {
  var results = [];
  q = (q || "").trim().toLowerCase();
  var resultsEl = document.getElementById("searchResults");
  if (!resultsEl) return;

  if (!q) {
    resultsEl.innerHTML = '<div class="modal-empty">พิมพ์ค้นหาบทบาลี · คำแปล · ความหมาย · บทสวด</div>';
    return;
  }

  PMP.SECTIONS.forEach(function (s) {
    if (s.title.toLowerCase().indexOf(q) > -1 || s.paliTitle.toLowerCase().indexOf(q) > -1) {
      results.push({
        sectionId: s.id, sectionTitle: s.title, paliTitle: s.paliTitle,
        kind: "section", snippet: s.title + " (" + s.paliTitle + ")"
      });
    }
    var content = PMP.SECTION_CONTENT[s.id];
    if (!content) return;
    content.lines.forEach(function (line) {
      var lineText = line.words.map(function (t) { return t.split(":")[0]; }).join(" ");
      var thaiText = line.thai || "";
      if (lineText.toLowerCase().indexOf(q) > -1 || thaiText.toLowerCase().indexOf(q) > -1) {
        var re = new RegExp("(" + q.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&") + ")", "gi");
        var snippet = (lineText + " — " + thaiText).replace(re, "<mark>$1</mark>");
        results.push({ sectionId: s.id, sectionTitle: s.title, kind: "line", lineId: line.id, snippet: snippet });
      }
    });
  });

  Object.keys(PMP.WORDS || {}).forEach(function (k) {
    var w = PMP.WORDS[k];
    var m = (w.simple && w.simple.meaning ? w.simple.meaning.toLowerCase() : "");
    if (k.toLowerCase().indexOf(q) > -1 || m.indexOf(q) > -1) {
      results.push({ kind: "word", wordKey: k, snippet: k + " — " + (w.simple ? w.simple.meaning : "") });
    }
  });

  if (results.length === 0) {
    resultsEl.innerHTML = '<div class="modal-empty">ไม่พบผลลัพธ์สำหรับ "' + PMP.escapeHtml(q) + '"</div>';
    return;
  }

  var html = "";
  results.slice(0, 50).forEach(function (r) {
    html += '<div class="modal-result" data-section-id="' + (r.sectionId || "") + '" data-line-id="' + (r.lineId || "") + '">';
    if (r.kind === "section") {
      html += '<div class="result-section">บทที่ ' + r.sectionId + ' · ส่วน</div>';
    } else if (r.kind === "line") {
      html += '<div class="result-section">บทที่ ' + r.sectionId + ' · ' + PMP.escapeHtml(r.sectionTitle) + '</div>';
    } else {
      html += '<div class="result-section">คำศัพท์</div>';
    }
    html += '<div class="result-snippet">' + r.snippet + '</div>';
    html += '</div>';
  });
  resultsEl.innerHTML = html;
};

PMP.wireSearch = function () {
  var btn = document.getElementById("searchBtn");
  if (btn) btn.addEventListener("click", PMP.openSearch);
  var input = document.getElementById("searchInput");
  if (input) input.addEventListener("input", function () { PMP.runSearch(input.value); });
  var backdrop = document.getElementById("searchModal");
  if (backdrop) backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) PMP.closeSearch();
  });
  var results = document.getElementById("searchResults");
  if (results) results.addEventListener("click", function (e) {
    var r = e.target.closest(".modal-result");
    if (!r) return;
    var sid = parseInt(r.getAttribute("data-section-id"), 10);
    var lid = r.getAttribute("data-line-id");
    if (sid) PMP.goToSection(sid, lid);
    PMP.closeSearch();
  });
};
