/* ===============================================================
   bookmarks.js — add/remove bookmarks, drawer rendering
   =============================================================== */
window.PMP = window.PMP || {};

PMP.toggleBookmark = function (wordKey) {
  var idx = PMP.state.bookmarks.indexOf(wordKey);
  if (idx > -1) PMP.state.bookmarks.splice(idx, 1);
  else PMP.state.bookmarks.push(wordKey);
  PMP.saveState();
  PMP.renderBookmarks();
  return idx === -1;
};

PMP.openBookmarks = function () {
  var d = document.getElementById("bookmarksDrawer");
  if (d) d.classList.add("open");
  PMP.renderBookmarks();
};

PMP.closeBookmarks = function () {
  var d = document.getElementById("bookmarksDrawer");
  if (d) d.classList.remove("open");
};

PMP.renderBookmarks = function () {
  var body = document.getElementById("bookmarksBody");
  if (!body) return;
  if (!PMP.state.bookmarks.length) {
    body.innerHTML = '<div class="drawer-empty">ยังไม่มีคำที่บุ๊คมาร์ก<br><span style="font-size:12px">คลิกคำใดๆ แล้วกดดาวเพื่อเพิ่ม</span></div>';
    return;
  }
  var html = "";
  PMP.state.bookmarks.forEach(function (k) {
    var w = PMP.WORDS[k];
    if (!w) return;
    html += '<div class="bookmark-item" data-word-key="' + PMP.escapeHtml(k) + '">';
    html += '<div class="pali">' + PMP.escapeHtml(w.pali) + ' <span style="font-size:12px;color:var(--text-tertiary);font-style:italic">' + PMP.escapeHtml(w.translit || "") + '</span></div>';
    html += '<div class="meaning">' + PMP.escapeHtml(w.simple ? w.simple.meaning : "—") + '</div>';
    if (w.vibhatti) html += '<div class="source">' + PMP.escapeHtml(w.vibhatti) + (w.vacana ? " · " + PMP.escapeHtml(w.vacana) + "วจน" : "") + '</div>';
    html += '</div>';
  });
  body.innerHTML = html;
};

PMP.wireBookmarks = function () {
  var btn = document.getElementById("bookmarksBtn");
  if (btn) btn.addEventListener("click", PMP.openBookmarks);
  var close = document.querySelector("#bookmarksDrawer .close");
  if (close) close.addEventListener("click", PMP.closeBookmarks);
};
