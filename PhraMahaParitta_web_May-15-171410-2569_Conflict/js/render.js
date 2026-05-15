/* ===============================================================
   render.js — render section, lines, words, breakdown tables
   =============================================================== */
window.PMP = window.PMP || {};

PMP.escapeHtml = function (s) {
  return (s + "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
};

PMP.ROLE_LABELS = {
  subj: { thai: "ประธาน",            pali: "กตฺตา",        dotVar: "--role-subj-line", bgVar: "--role-subj-bg" },
  verb: { thai: "กิริยา",            pali: "verb",         dotVar: "--role-verb-line", bgVar: "--role-verb-bg" },
  obj:  { thai: "กรรม",              pali: "กมฺม",         dotVar: "--role-obj-line",  bgVar: "--role-obj-bg" },
  mod:  { thai: "วิเศษณ์ / กรรมรอง", pali: "mod",          dotVar: "--role-mod-line",  bgVar: "--role-mod-bg" },
  part: { thai: "นิบาต",             pali: "จ · วา · ปิ",  dotVar: "--text-tertiary",  bgVar: "--bg-elevated" }
};

PMP.VIBHATTI_LABELS = {
  "ปฐมา":   { num: "๑", note: "ประธาน",        dotVar: "--v1-line" },
  "ทุติยา":  { num: "๒", note: "กรรม",           dotVar: "--v2-line" },
  "ตติยา":   { num: "๓", note: "ด้วย / โดย",     dotVar: "--v3-line" },
  "จตุตถี":  { num: "๔", note: "แก่ / เพื่อ",    dotVar: "--v4-line" },
  "ปัญจมี":  { num: "๕", note: "จาก / แต่",      dotVar: "--v5-line" },
  "ฉัฏฐี":   { num: "๖", note: "ของ / แห่ง",     dotVar: "--v6-line" },
  "สัตตมี":  { num: "๗", note: "ใน / ที่",       dotVar: "--v7-line" },
  "อาลปนะ":  { num: "๘", note: "เรียกร้อง",      dotVar: "--v8-line" }
};

PMP.renderLegend = function () {
  var bar = document.getElementById("legendBar");
  if (!bar) return;

  if (PMP.state.colorMode === "off") {
    bar.classList.add("hidden");
    bar.innerHTML = "";
    return;
  }
  bar.classList.remove("hidden");

  var html = "";
  if (PMP.state.colorMode === "role") {
    html += '<span class="legend-label">รหัสสี · หน้าที่ของคำ</span>';
    var order = ["subj", "verb", "obj", "mod", "part"];
    order.forEach(function (k) {
      var r = PMP.ROLE_LABELS[k];
      html += '<span class="legend-item">' +
        '<span class="legend-dot" style="background:var(' + r.dotVar + ')"></span>' +
        '<span class="legend-name">' + PMP.escapeHtml(r.thai) + '</span>' +
        '<span class="legend-sub">(' + PMP.escapeHtml(r.pali) + ')</span>' +
      '</span>';
    });
  } else if (PMP.state.colorMode === "vibhatti") {
    html += '<span class="legend-label">รหัสสี · วิภัตติ ๘</span>';
    Object.keys(PMP.VIBHATTI_LABELS).forEach(function (k) {
      var v = PMP.VIBHATTI_LABELS[k];
      html += '<span class="legend-item">' +
        '<span class="legend-dot" style="background:var(' + v.dotVar + ')"></span>' +
        '<span class="legend-name">' + v.num + ' ' + PMP.escapeHtml(k) + '</span>' +
        '<span class="legend-sub">' + PMP.escapeHtml(v.note) + '</span>' +
      '</span>';
    });
  }
  bar.innerHTML = html;
};

PMP.renderSidebar = function () {
  var el = document.getElementById("sectionList");
  if (!el) return;
  var html = "";
  PMP.GROUPS.forEach(function (g) {
    html += '<div class="section-group">';
    html += '<div class="section-group-title">' + g.title + " (" + g.range[0] + "–" + g.range[1] + ")</div>";
    html += '<ul class="section-list">';
    PMP.SECTIONS.forEach(function (s) {
      if (s.group !== g.id) return;
      var isReady = s.status === "ready";
      var isActive = s.id === PMP.state.currentSection;
      html += '<li>';
      html += '<a href="#section-' + s.id + '" class="section-link' +
        (isActive ? " active" : "") + (!isReady ? " disabled" : "") +
        '" data-section-id="' + s.id + '">' +
        '<span class="sec-num">' + s.id + '.</span>' +
        PMP.escapeHtml(s.title) +
        '<span class="sec-pali">' + PMP.escapeHtml(s.paliTitle) + '</span>' +
        '</a>';
      html += '</li>';
    });
    html += '</ul></div>';
  });
  el.innerHTML = html;
};

PMP.renderSection = function (sectionId) {
  var mainEl = document.getElementById("sectionContent");
  if (!mainEl) return;

  var section = PMP.SECTIONS.find(function (s) { return s.id === sectionId; });
  if (!section) {
    mainEl.innerHTML = '<div class="coming-soon"><div class="big">∗</div>ไม่พบบทนี้</div>';
    return;
  }

  if (section.status !== "ready") {
    mainEl.innerHTML =
      '<div class="section-hero">' +
        '<p class="label">' + PMP.escapeHtml(section.paliTitle) + '</p>' +
        '<h1>' + PMP.escapeHtml(section.title) + '</h1>' +
      '</div>' +
      '<div class="coming-soon">' +
        '<div class="big">⛩</div>' +
        '<p>บทนี้ยังอยู่ระหว่างการเรียบเรียง</p>' +
        '<p style="font-size:13px;margin-top:6px">บทมังคลปริตร เป็นบทตัวอย่าง (pilot) ของเว็บนี้ — บทอื่นจะทยอยใส่หลังจากได้รับการอนุมัติจากผู้ใช้</p>' +
      '</div>';
    return;
  }

  var content = PMP.SECTION_CONTENT[sectionId];
  if (!content) {
    mainEl.innerHTML = '<div class="coming-soon">ไม่พบข้อมูลของบทนี้</div>';
    return;
  }

  var lineCount = content.lines.length;
  var wordCount = 0;
  content.lines.forEach(function (l) { wordCount += l.words.length; });

  var html = "";
  html += '<div class="section-hero">';
  html += '<p class="label">' + PMP.escapeHtml(section.paliTitle) + '</p>';
  html += '<h1>' + PMP.escapeHtml(section.title) + '</h1>';
  html += '<div class="meta">';
  html += '<span class="meta-chip">บทที่ ' + section.id + '</span>';
  html += '<span class="meta-chip">' + lineCount + ' บาท</span>';
  html += '<span class="meta-chip">' + wordCount + ' คำ</span>';
  html += '</div>';
  if (content.intro) html += '<p class="intro">' + PMP.escapeHtml(content.intro) + '</p>';
  html += '</div>';

  content.lines.forEach(function (line) {
    html += PMP.renderLineHTML(line);
  });

  mainEl.innerHTML = html;
  PMP.markVisited(sectionId);
};

PMP.parseTokens = function (line) {
  /* Returns array of { key, role, vibhatti } */
  return line.words.map(function (tok) {
    var parts = tok.split(":");
    return {
      key: parts[0],
      role: parts[1] || "",
      vibhatti: (parts[2] && parts[2] !== "-") ? parts[2] : ""
    };
  });
};

PMP.renderLineHTML = function (line) {
  var userTrans = PMP.state.userTranslations[line.id];
  var hasUserTrans = !!(userTrans && userTrans.trim());
  var showingUser = PMP.state.showUserTranslations && hasUserTrans;
  var displayThai = showingUser ? userTrans : (line.thai || "");
  var tokens = PMP.parseTokens(line);

  var html = '';
  html += '<div class="pali-line' + (hasUserTrans ? ' has-user-trans' : '') + '" data-line-id="' + line.id + '">';
  html += '<div class="pali">';
  tokens.forEach(function (tok, i) {
    var wEntry = PMP.WORDS[tok.key];
    var translit = wEntry ? wEntry.translit : "";
    var hasEntry = !!wEntry;
    html += '<span class="pali-word"' +
      ' data-word-key="' + PMP.escapeHtml(tok.key) + '"' +
      ' data-line-id="' + line.id + '"' +
      ' data-role="' + tok.role + '"' +
      ' data-vibhatti="' + tok.vibhatti + '"' +
      ' data-has-entry="' + (hasEntry ? "1" : "0") + '"' +
      ' tabindex="0" role="button"' +
      ' title="' + (translit ? PMP.escapeHtml(translit) : "") + '"' +
      '>' + PMP.escapeHtml(tok.key) + '</span>';
    if (i < tokens.length - 1) html += ' ';
  });
  html += '</div>';

  if (displayThai) {
    html += '<div class="thai-gloss' + (showingUser ? ' user-trans' : '') + '">' +
      PMP.escapeHtml(displayThai) +
      (showingUser ? '<span class="my-badge">★ คำแปลของฉัน</span>' : '') +
      '</div>';
  }

  html += '<button class="edit-btn" data-line-id="' + line.id + '" title="แก้ไขคำแปล" aria-label="แก้ไขคำแปล">✎</button>';
  html += '<button class="breakdown-btn" data-line-id="' + line.id + '" title="แยกคำ คำต่อคำ" aria-label="แยกคำ">⋮</button>';
  html += '</div>';

  html += '<div class="edit-panel" id="edit-' + line.id + '">';
  html += '<div class="edit-panel-label">เขียนคำแปลของคุณ</div>';
  html += '<textarea data-line-id="' + line.id + '" placeholder="พิมพ์คำแปลที่เข้าหูคุณที่สุด...">' + PMP.escapeHtml(hasUserTrans ? userTrans : "") + '</textarea>';
  if (line.thai) {
    html += '<div class="original-preview"><span class="label">ต้นฉบับ:</span>' + PMP.escapeHtml(line.thai) + '</div>';
  }
  html += '<div class="edit-panel-actions">';
  if (hasUserTrans) html += '<button class="reset-btn" data-line-id="' + line.id + '">รีเซ็ตเป็นต้นฉบับ</button>';
  html += '<button class="cancel-btn" data-line-id="' + line.id + '">ยกเลิก</button>';
  html += '<button class="save-btn" data-line-id="' + line.id + '">บันทึก</button>';
  html += '</div>';
  html += '</div>';

  html += '<div class="breakdown" id="breakdown-' + line.id + '">';
  html += '<table><thead><tr><th>บาลี</th><th>คำต่อคำ</th><th>โดยอรรถ</th></tr></thead><tbody>';
  tokens.forEach(function (tok) {
    var w = PMP.WORDS[tok.key];
    var literal = "—", contextual = "—";
    if (w) {
      literal = w.simple && w.simple.meaning ? w.simple.meaning : "—";
      contextual = (w.standard && w.standard.note) ? w.standard.note : literal;
    } else {
      literal = "(ยังไม่มีในพจนานุกรม)";
      contextual = "—";
    }
    html += '<tr>';
    html += '<td><span class="pali-word" data-word-key="' + PMP.escapeHtml(tok.key) + '" data-role="' + tok.role + '" data-vibhatti="' + tok.vibhatti + '" tabindex="0" role="button">' + PMP.escapeHtml(tok.key) + '</span></td>';
    html += '<td>' + PMP.escapeHtml(literal) + '</td>';
    html += '<td>' + PMP.escapeHtml(contextual) + '</td>';
    html += '</tr>';
  });
  html += '</tbody></table></div>';

  return html;
};

PMP.renderWordPopup = function (wordKey, anchorEl, tier) {
  var w = PMP.WORDS[wordKey];
  var pop = document.getElementById("wordPopup");
  if (!pop) return;
  if (!w) {
    pop.innerHTML =
      '<div class="head">' +
        '<span class="pali">' + PMP.escapeHtml(wordKey) + '</span>' +
        '<div class="actions"><button class="close" aria-label="ปิด">✕</button></div>' +
      '</div>' +
      '<p class="deep-empty">ยังไม่มีข้อมูลของคำนี้</p>';
    PMP.positionPopup(pop, anchorEl);
    pop.classList.add("open");
    return;
  }

  var isStarred = PMP.state.bookmarks.indexOf(wordKey) > -1;
  var tierLabel = ["", "Tier 1 · Simple", "Tier 2 · Standard", "Tier 3 · Deep grammar"][tier];
  var tierClass = "tier-" + tier;
  var hint = "";
  if (tier === 1) hint = "คลิกซ้ำเพื่อดู Standard →";
  else if (tier === 2) hint = "คลิกซ้ำเพื่อดู Deep grammar →";
  else if (tier === 3) hint = "คลิกซ้ำเพื่อปิด";

  var bodyHtml = "";
  if (tier >= 1) {
    bodyHtml += "<dl>";
    bodyHtml += '<dt>คำแปล</dt><dd>' + PMP.escapeHtml(w.simple ? w.simple.meaning : "—") + '</dd>';
    bodyHtml += '</dl>';
  }
  if (tier >= 2 && w.standard) {
    if (w.role && PMP.ROLE_LABELS[w.role]) {
      var rl = PMP.ROLE_LABELS[w.role];
      bodyHtml += '<div class="role-pill" data-role="' + w.role + '">' +
        '<span class="role-dot"></span>' +
        'บทบาท: <strong>' + PMP.escapeHtml(rl.thai) + '</strong>' +
        '<span class="role-pali">(' + PMP.escapeHtml(rl.pali) + ')</span>' +
        '</div>';
    }
    bodyHtml += "<dl>";
    if (w.standard.root) bodyHtml += '<dt>รูปเดิม</dt><dd><em>' + PMP.escapeHtml(w.standard.root) + '</em></dd>';
    if (w.vibhatti) bodyHtml += '<dt>วิภัตติ</dt><dd>' + PMP.escapeHtml(w.vibhatti) + (w.vacana ? " · " + PMP.escapeHtml(w.vacana) + "วจน" : "") + '</dd>';
    if (w.linga) bodyHtml += '<dt>ลิงค์</dt><dd>' + PMP.escapeHtml(w.linga) + 'ลิงค์</dd>';
    if (w.standard.note) bodyHtml += '<dt>หน้าที่</dt><dd>' + PMP.escapeHtml(w.standard.note) + '</dd>';
    bodyHtml += '</dl>';
  }
  if (tier >= 3) {
    if (!w.deep) {
      bodyHtml += '<p class="deep-empty">ยังไม่มีข้อมูล Deep grammar สำหรับคำนี้</p>';
    } else {
      bodyHtml += "<dl>";
      if (w.deep.etym) bodyHtml += '<dt>ที่มา</dt><dd>' + PMP.escapeHtml(w.deep.etym) + '</dd>';
      if (w.deep.related && w.deep.related.length) bodyHtml += '<dt>คำใกล้เคียง</dt><dd>' + w.deep.related.map(PMP.escapeHtml).join(" · ") + '</dd>';
      if (w.deep.contextNote) bodyHtml += '<dt>ในบริบท</dt><dd>' + PMP.escapeHtml(w.deep.contextNote) + '</dd>';
      if (w.deep.references) bodyHtml += '<dt>อ้างอิง</dt><dd>' + PMP.escapeHtml(w.deep.references) + '</dd>';
      bodyHtml += '</dl>';
    }
  }

  pop.innerHTML =
    '<div class="head">' +
      '<span class="pali">' + PMP.escapeHtml(w.pali) + '</span>' +
      '<span class="translit">' + PMP.escapeHtml(w.translit || "") + '</span>' +
      '<div class="actions">' +
        '<button class="star ' + (isStarred ? "starred" : "") + '" data-word-key="' + PMP.escapeHtml(wordKey) + '" aria-label="บุ๊คมาร์ก" title="บุ๊คมาร์ก">★</button>' +
        '<button class="close" aria-label="ปิด" title="ปิด">✕</button>' +
      '</div>' +
    '</div>' +
    '<span class="tier-pill ' + tierClass + '">' + tierLabel + '</span>' +
    '<span class="hint">' + hint + '</span>' +
    bodyHtml;

  PMP.positionPopup(pop, anchorEl);
  pop.classList.add("open");
};

PMP.positionPopup = function (popEl, anchorEl) {
  var rect = anchorEl.getBoundingClientRect();
  var top = rect.bottom + window.scrollY + 6;
  var left = rect.left + window.scrollX;
  popEl.style.top = top + "px";
  popEl.style.left = left + "px";
  popEl.style.right = "auto";
  /* Constrain to viewport horizontally */
  setTimeout(function () {
    var popRect = popEl.getBoundingClientRect();
    if (popRect.right > window.innerWidth - 12) {
      popEl.style.left = (window.scrollX + window.innerWidth - popRect.width - 12) + "px";
    }
    if (popRect.left < 12) popEl.style.left = "12px";
  }, 0);
};
