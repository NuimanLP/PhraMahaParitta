/* ===============================================================
   interactions.js — word click (3-tier), breakdown table toggle,
   outside click to close popup, keyboard nav.
   =============================================================== */
window.PMP = window.PMP || {};

PMP.closeWordPopup = function () {
  var pop = document.getElementById("wordPopup");
  if (pop) pop.classList.remove("open");
  if (PMP.state._wordPopup.anchorEl) {
    PMP.state._wordPopup.anchorEl.classList.remove("active");
  }
  PMP.state._wordPopup = { wordKey: null, tier: 0, anchorEl: null };
};

PMP.handleWordClick = function (el) {
  var key = el.getAttribute("data-word-key");
  var current = PMP.state._wordPopup;

  if (current.wordKey === key && current.anchorEl === el) {
    var nextTier = current.tier + 1;
    if (nextTier > 3) {
      PMP.closeWordPopup();
      return;
    }
    current.tier = nextTier;
    PMP.renderWordPopup(key, el, nextTier);
  } else {
    if (current.anchorEl) current.anchorEl.classList.remove("active");
    PMP.state._wordPopup = { wordKey: key, tier: 1, anchorEl: el };
    el.classList.add("active");
    PMP.renderWordPopup(key, el, 1);
  }
};

PMP.toggleBreakdown = function (lineId) {
  var line = document.querySelector('.pali-line[data-line-id="' + lineId + '"]');
  var bd = document.getElementById("breakdown-" + lineId);
  if (!line || !bd) return;
  var open = line.classList.toggle("expanded");
  bd.classList.toggle("open", open);
};

PMP.toggleEdit = function (lineId) {
  document.querySelectorAll(".edit-panel.open").forEach(function (p) {
    if (p.id !== "edit-" + lineId) p.classList.remove("open");
  });
  document.querySelectorAll(".pali-line.editing").forEach(function (l) {
    if (l.getAttribute("data-line-id") !== lineId) l.classList.remove("editing");
  });
  var line = document.querySelector('.pali-line[data-line-id="' + lineId + '"]');
  var panel = document.getElementById("edit-" + lineId);
  if (!line || !panel) return;
  var isOpen = panel.classList.toggle("open");
  line.classList.toggle("editing", isOpen);
  if (isOpen) {
    var ta = panel.querySelector("textarea");
    if (ta) {
      setTimeout(function () { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 50);
    }
  }
};

PMP.saveUserTranslation = function (lineId) {
  var ta = document.querySelector('#edit-' + lineId + ' textarea');
  if (!ta) return;
  var val = ta.value.trim();
  if (val) PMP.state.userTranslations[lineId] = val;
  else delete PMP.state.userTranslations[lineId];
  PMP.saveState();
  PMP.renderSection(PMP.state.currentSection);
};

PMP.resetUserTranslation = function (lineId) {
  if (!confirm("ลบคำแปลของคุณสำหรับบาทนี้ และกลับไปใช้ต้นฉบับ?")) return;
  delete PMP.state.userTranslations[lineId];
  PMP.saveState();
  PMP.renderSection(PMP.state.currentSection);
};

PMP.wireWordHandlers = function () {
  var mainEl = document.getElementById("sectionContent");
  if (!mainEl) return;
  mainEl.addEventListener("click", function (e) {
    var word = e.target.closest(".pali-word");
    if (word) {
      e.stopPropagation();
      PMP.handleWordClick(word);
      return;
    }
    var bdBtn = e.target.closest(".breakdown-btn");
    if (bdBtn) {
      e.stopPropagation();
      PMP.toggleBreakdown(bdBtn.getAttribute("data-line-id"));
      return;
    }
    var editBtn = e.target.closest(".edit-btn");
    if (editBtn) {
      e.stopPropagation();
      PMP.toggleEdit(editBtn.getAttribute("data-line-id"));
      return;
    }
    var saveBtn = e.target.closest(".edit-panel .save-btn");
    if (saveBtn) {
      e.stopPropagation();
      PMP.saveUserTranslation(saveBtn.getAttribute("data-line-id"));
      return;
    }
    var cancelBtn = e.target.closest(".edit-panel .cancel-btn");
    if (cancelBtn) {
      e.stopPropagation();
      PMP.toggleEdit(cancelBtn.getAttribute("data-line-id"));
      return;
    }
    var resetBtn = e.target.closest(".edit-panel .reset-btn");
    if (resetBtn) {
      e.stopPropagation();
      PMP.resetUserTranslation(resetBtn.getAttribute("data-line-id"));
      return;
    }
  });

  mainEl.addEventListener("keydown", function (e) {
    var ta = e.target.closest && e.target.closest(".edit-panel textarea");
    if (ta) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        PMP.saveUserTranslation(ta.getAttribute("data-line-id"));
      } else if (e.key === "Escape") {
        e.preventDefault();
        PMP.toggleEdit(ta.getAttribute("data-line-id"));
      }
    }
  });

  mainEl.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("pali-word")) {
      e.preventDefault();
      PMP.handleWordClick(e.target);
    }
  });

  document.addEventListener("click", function (e) {
    var pop = document.getElementById("wordPopup");
    if (!pop) return;
    if (!pop.classList.contains("open")) return;
    if (pop.contains(e.target)) return;
    if (e.target.closest(".pali-word")) return;
    PMP.closeWordPopup();
  });

  var pop = document.getElementById("wordPopup");
  if (pop) {
    pop.addEventListener("click", function (e) {
      if (e.target.classList.contains("close")) {
        PMP.closeWordPopup();
      } else if (e.target.classList.contains("star")) {
        var key = e.target.getAttribute("data-word-key");
        PMP.toggleBookmark(key);
        e.target.classList.toggle("starred", PMP.state.bookmarks.indexOf(key) > -1);
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      PMP.closeWordPopup();
      var modal = document.getElementById("searchModal");
      if (modal && modal.classList.contains("open")) PMP.closeSearch();
      var drawer = document.getElementById("bookmarksDrawer");
      if (drawer && drawer.classList.contains("open")) PMP.closeBookmarks();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      PMP.openSearch();
    }
  });
};
