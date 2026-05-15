/* ===============================================================
   state.js — global state + localStorage persistence
   =============================================================== */
window.PMP = window.PMP || {};

PMP.state = {
  currentSection: 11,
  colorMode: "role",
  fontSize: 17,
  dark: false,
  bookmarks: [],
  userTranslations: {},
  showUserTranslations: true,

  _wordPopup: { wordKey: null, tier: 0, anchorEl: null },
  _expandedLine: null,
  _searchOpen: false,
  _drawerOpen: false,
  _visited: new Set()
};

PMP.STORAGE_KEY = "pmp.v1";

PMP.loadState = function () {
  try {
    var raw = localStorage.getItem(PMP.STORAGE_KEY);
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (saved.colorMode) PMP.state.colorMode = saved.colorMode;
    if (saved.fontSize) PMP.state.fontSize = saved.fontSize;
    if (typeof saved.dark === "boolean") PMP.state.dark = saved.dark;
    if (Array.isArray(saved.bookmarks)) PMP.state.bookmarks = saved.bookmarks;
    if (Array.isArray(saved.visited)) PMP.state._visited = new Set(saved.visited);
    if (saved.userTranslations && typeof saved.userTranslations === "object") PMP.state.userTranslations = saved.userTranslations;
    if (typeof saved.showUserTranslations === "boolean") PMP.state.showUserTranslations = saved.showUserTranslations;
  } catch (e) { /* ignore */ }
};

PMP.saveState = function () {
  try {
    localStorage.setItem(PMP.STORAGE_KEY, JSON.stringify({
      colorMode: PMP.state.colorMode,
      fontSize: PMP.state.fontSize,
      dark: PMP.state.dark,
      bookmarks: PMP.state.bookmarks,
      visited: Array.from(PMP.state._visited),
      userTranslations: PMP.state.userTranslations,
      showUserTranslations: PMP.state.showUserTranslations
    }));
  } catch (e) { /* ignore */ }
};

PMP.markVisited = function (sectionId) {
  PMP.state._visited.add(sectionId);
  PMP.saveState();
};
