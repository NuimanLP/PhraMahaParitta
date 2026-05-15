# พระมหาปริตร — Interactive Pali Translation Website
## Design Specification

> **Date:** 2026-05-15
> **Author:** drafted in collaboration with user (chwathik@gmail.com)
> **Status:** Awaiting user approval before implementation
> **Source material:** `Cleaned/พระมหาปริตร.md` (voice transcript, 34 sections, ~3 hours of chanting)
> **Theme inspiration:** `Pali_sigkara/บาฬิสิกขา.html`

---

## 1. Vision & Goals

A single-file, beautifully designed Thai-language website for studying the full corpus of **พระมหาปริตร** (the Great Paritta), with two core interactive features:

1. **Click a Pali word → progressive disclosure** of its meaning and grammar across 3 click-tiers (Simple → Standard → Deep).
2. **Click a sentence → "แยกแปลให้เลย"** opens a word-by-word breakdown table (บาลี | คำต่อคำ | คำแปลโดยอรรถ).

The site is aimed at **Thai Buddhists who recite พระมหาปริตร** and want to understand what they chant — not academic Pali scholars. Pedagogy comes before scholarship, but scholarship is available on demand.

### Success criteria
- A user who knows zero Pali can read a chant and understand sentence structure at a glance (via color coding).
- A user who wants to study deeper can drill into any word for full grammatical analysis.
- The site loads as a single HTML file, works offline, and is mobile-friendly.

---

## 2. Architecture

### 2.1 Single-file static HTML
- One `index.html` file, ~hundreds of KB once content is filled.
- All CSS inline (Tailwind via CDN) + custom `<style>` block.
- All JS inline at the bottom of the file.
- All content (Pali text, translations, word metadata) embedded as a single `WORDS` / `SECTIONS` JS object — no fetch, no external JSON.
- Why: zero deployment friction, works on any web host or even from a USB drive in a temple.

### 2.2 Section structure (SPA-style picker)
- Persistent nav at top + sticky **section picker** sidebar on left (mobile: drawer).
- Click a section in the sidebar → JS swaps the main content area in place (no reload, no router).
- URL hash updates (`#section-15-bot-mettaparitta`) so users can bookmark/share specific sections.
- Each section renders the same component shape: hero header → Pali block → translation block → word-by-word table.

### 2.3 Build pipeline
- No build step. Author writes plain HTML + JS data.
- Optional: A small **data-prep script** (Python or Node) to take the cleaned Pali text + per-word metadata from a YAML/JSON source file and inject it into the HTML template. This makes the 34-section authoring scalable. (Optional — can also just hand-write each section directly into the HTML.)

---

## 3. Visual Design

### 3.1 Theme — evolution of บาฬิสิกขา
- **Palette:** keep the gold/dark-brown spine (`#D4AF37` gold, `#2C1810` dark, `#FFF8E7` cream) but introduce **semantic accent colors** (terracotta, sage teal, plum, gray) for the grammatical color-coding system.
- **Typography:** Sarabun (Thai body) + Noto Serif (Pali display) — same as บาฬิสิกขา.
- **Refinements vs. original:**
  - Sidebar TOC (บาฬิสิกขา used scroll-spy nav at top; with 34 sections we need a dedicated sidebar).
  - Cleaner card grid — less ornamental, more reading-focused.
  - Dark mode (toggle in header) — a temple-night reading mode with deep brown/gold inversion.
  - Mobile-first layout (บาฬิสิกขา is desktop-first).

### 3.2 Color-coding system (the key innovation)
Three modes, user-toggleable in a sticky control bar:

#### Mode A — "หน้าที่ของคำ" (default, 5 colors)
| Color | Role | Vibhatti this typically maps to |
|---|---|---|
| amber-gold `#FAEEDA/#BA7517` | กตฺตา (ประธาน) | ปฐมา |
| coral `#FAECE7/#D85A30` | กิริยา (verb) | — (verb forms) |
| teal `#E1F5EE/#1D9E75` | กมฺม (กรรม) | ทุติยา |
| plum `#EEEDFE/#7F77DD` | วิเศษณ์ / กรรมรอง | ตติยา, จตุตถี, ฉัฏฐี (rolled up) |
| gray-faded | นิบาต (จ, วา, ปิ, ฯลฯ) | — |

#### Mode B — "วิภัตติ" (advanced, 8 colors)
| Color | Vibhatti |
|---|---|
| blue `#185FA5` | 1. ปฐมา |
| teal `#1D9E75` | 2. ทุติยา |
| purple `#534AB7` | 3. ตติยา |
| amber `#BA7517` | 4. จตุตถี |
| coral `#D85A30` | 5. ปัญจมี |
| pink `#993556` | 6. ฉัฏฐี |
| gray `#5F5E5A` | 7. สัตตมี |
| red `#A32D2D` | 8. อาลปนะ |

#### Mode Off
No background tint. Plain serif for the purist reader.

The toggle lives in a slim header control bar:
> Mode: **[ A · หน้าที่ ]** [ B · วิภัตติ ] [ ปิดสี ]   |   Tier: [ Simple ] **[ Standard ]** [ Deep ]   |   อา ⊕ ⊖

---

## 4. Data Model

Every section is a JS object. Every word in a section is a `Word` object.

```js
const SECTIONS = [
  {
    id: 11,
    slug: "mangala-paritta",
    title: "บทมังคลปริตร",
    subtitle: "Maṅgala-paritta",
    timeRange: "~10:00",
    audioUrl: "audio/11-mangala.mp3",  // optional
    intro: "บทสวดมงคลสูตร อันเป็นมงคลแก่ผู้สวด...",
    lines: [
      {
        paliRaw: "พหู เทวา มนุสฺสา จ มงฺคลานิ อจินฺตยุํ อากงฺขมานา โสตฺถานํ",
        thaiGloss: "เทวดาและมนุษย์เป็นอันมาก ปรารถนาความสวัสดี คิดถึงมงคลทั้งหลาย",
        words: [
          { id: "w1101", pali: "พหู",     role: "subj", vibhatti: "ปฐมา", linga: "ปุํ", vacana: "พหุ",
            simple: { meaning: "มาก, หลาย", translit: "bahū" },
            standard: { root: "พหุ", note: "วิเศษณ์ขยาย เทวา/มนุสฺสา" },
            deep: null },
          { id: "w1102", pali: "เทวา",   role: "subj", vibhatti: "ปฐมา", linga: "ปุํ", vacana: "พหุ",
            simple: { meaning: "เทวดาทั้งหลาย", translit: "devā" },
            standard: { root: "เทว", note: "ประธานของประโยค" },
            deep: { etym: "ทิวฺ ธาตุ (รุ่งเรือง)", related: ["เทวี (เทพธิดา)", "เทวตา"], references: "ปาฬิสิกขา ๑/๔๕" } },
          // …more words
        ]
      },
      // …more lines
    ]
  },
  // …34 sections total
];
```

### 4.1 The `role` field — driver of Mode A coloring
- `subj` — กตฺตา/ประธาน
- `verb` — กิริยา
- `obj` — กมฺม/กรรม
- `mod` — วิเศษณ์/กรรมรอง/ผู้รับ/เครื่องมือ
- `part` — นิบาต

### 4.2 The `vibhatti` field — driver of Mode B coloring
String values: "ปฐมา" | "ทุติยา" | "ตติยา" | "จตุตถี" | "ปัญจมี" | "ฉัฏฐี" | "สัตตมี" | "อาลปนะ" | null (for verbs, particles, indeclinables)

### 4.3 `simple` / `standard` / `deep` — content tiers
- `simple` is **required** for every word.
- `standard` is required for every nominal/verbal — can be `null` for particles.
- `deep` is **optional** — present only for ~50–100 key Dhamma terms. If `null`, Tier 3 click shows "—" or skips to close.

---

## 5. Key Interactions

### 5.1 Three-tier click on a Pali word
- A small popup (`<div class="word-popup">`) anchored below the clicked word.
- Click 1 → Simple content rendered.
- Click 2 (same word) → expands to Standard.
- Click 3 → expands to Deep (or shows "ยังไม่มีข้อมูลเพิ่ม" if `deep === null`).
- Click 4 → closes the popup.
- Clicking outside the popup also closes it.
- Clicking a *different* word closes the current popup and opens a new one at Tier 1.
- Keyboard accessible: Enter/Space cycles tiers, Esc closes.

### 5.2 "แยกแปลให้เลย" — sentence breakdown table
- A small "แยกประโยค" icon button appears at the right edge of every Pali line.
- Clicking it expands the line into a 3-column table below:

| บาลี | คำแปลคำต่อคำ | คำแปลโดยอรรถ |
|---|---|---|
| พหู | มาก | (เป็นอันมาก) |
| เทวา | เทวดาทั้งหลาย | เทวดา |
| มนุสฺสา | มนุษย์ทั้งหลาย | และมนุษย์ |
| จ | และ | — |
| มงฺคลานิ | มงคลทั้งหลาย | ซึ่งมงคล |
| อจินฺตยุํ | ได้คิดแล้ว | คิด |
| อากงฺขมานา | ปรารถนาอยู่ | ปรารถนา |
| โสตฺถานํ | ของความสวัสดี | ความสวัสดี |

- Each Pali cell in the table is itself a clickable word (3-tier click works inside the table too).
- The same color-coding applies.
- A "ย่อ" button collapses the table.

### 5.3 Section picker
- Sidebar (desktop) / drawer (mobile) listing all 34 sections, grouped:
  - **คำเริ่ม** (1–8): บูชา, นมัสการ, ไตรสรณคมน์, สมาทานศีล, ชุมนุมเทวดา, พุทธคุณ, ธรรมคุณ
  - **เจ็ดปริตร** (9–23): บทขัด + บทปริต ของ ๗ ปริตร (มังคล รัตน เมตต ขันธ อาฏานาฏิย โพชฌังค อภย)
  - **คำส่งท้าย** (24–30): เทวตาอุยโยชน, ชยปริต, สัพพมังคล, แผ่เมตตา, ปัตติทาน, อาราธนาศีล
  - **บทพิเศษ** (31–34): ชัยมงคลคาถา พาหุง, ชินบัญชร, ธัมมจักกัปปวัตตนสูตร, วิธีทำสมาธิ ๕ แบบ
- Each item shows: number, Thai name, italic Pali transliteration, and a small "อ่านแล้ว" check if user has visited.
- Search box at top of sidebar filters by Thai title or Pali keyword.

---

## 6. Extra Features (as confirmed)

### 6.1 Search
- Global search bar (Cmd/Ctrl+K) opens a modal.
- Searches across: section titles, Pali text, Thai gloss, per-word meanings.
- Results show: section name → matching line → highlighted match.
- Click a result jumps to that section and scrolls to the line.

### 6.2 Bookmarks / favorite words
- Star icon on every word popup (Tier 2/3 view).
- Bookmarked words saved to `localStorage` (key: `pmp.bookmarks`).
- A "ดาวของฉัน" pane (icon in header) lists all bookmarked words with section context, exportable as plain text.

### 6.3 Font-size controls
- Header buttons: `อา ⊕ ⊖` — three sizes (16px / 18px / 20px base) applied via CSS variable.
- Choice persists in `localStorage`.

### 6.4 Audio chant playback
- Per-section MP3 (optional — user provides files in an `/audio/` sibling folder).
- A floating player at the bottom-right when a section has audio.
- Future enhancement (not v1): **karaoke-style highlighting** — as audio plays, current line highlights. Requires timestamp metadata per line. Out of scope for v1 unless user provides timing data.

### 6.5 Dark mode
- Toggle in header.
- Inverts: cream → near-black, gold → softened gold, dark text → cream.
- Color-coding tints get darker variants from the same ramps.
- Saved in `localStorage`.

### 6.6 Print-friendly stylesheet
- `@media print` strips nav/sidebar/controls, expands all sections, prints color-coding as light tints (or B/W if user prefers).

---

## 7. Pali Text Reconstruction Plan

The source transcript is messy — Pali and Thai are mashed together without word boundaries. **I will reconstruct Pali text from the standard เจ็ดตำนาน / สิบสองตำนาน corpus** (which is the canonical wording used in Thai monastic recitation).

### 7.1 For each of the 34 sections:
1. Identify the canonical Pali text from standard published เจ็ดตำนาน / สิบสองตำนาน.
2. Tokenize into lines (one line per stanza or natural breath unit, ~6–10 words each).
3. Tokenize each line into words.
4. For each word: produce `simple` (always), `standard` (when meaningful), `deep` (for key terms only).
5. Tag each word with `role` (for Mode A) and `vibhatti` (for Mode B).
6. Pair each line with its Thai gloss from the transcript (cleaned).

### 7.2 What counts as "key terms" for Deep tier
Words that deserve Deep content:
- All instances of: สรณ · นิพฺพาน · ธมฺม · พุทฺธ · สงฺฆ · เมตฺตา · กรุณา · มุทิตา · อุเปกฺขา · กมฺม · ขนฺธ · อนิจฺจ · ทุกฺข · อนตฺตา · มคฺค · ผล · สมาธิ · ปญฺญา · สีล · มงฺคล · สจฺจ · etc. (~50–100 unique terms total)
- Words with non-obvious etymology that's pedagogically valuable.

### 7.3 Estimated effort
- ~250–400 unique words across the corpus once duplicates are deduped.
- Each section has 50–200 word-instances.
- Reconstruction + tagging: significant work, but doable in tranches. Pilot section first.

---

## 8. Build Sequence

Per agreed strategy: **pilot first, then scale**.

| Phase | Deliverable | Approval gate |
|---|---|---|
| 0 | This design spec | ← we are here |
| 1 | Pilot HTML: full skeleton + ONE section (มังคลปริตร) populated end-to-end | User reviews UX, color, click behavior, table, etc. |
| 2 | Incorporate pilot feedback | — |
| 3 | Fill sections 1–10 (intro chants + first 2 parittas) | Spot check |
| 4 | Fill sections 11–20 (rest of parittas) | Spot check |
| 5 | Fill sections 21–34 (closing + special texts) | Final QA |
| 6 | Polish: dark mode, mobile QA, audio integration if MP3s provided | Sign-off |

---

## 9. Out of Scope (v1)

- AI Q&A on the text (could be a v2)
- User-editable notes per word (bookmarks only for v1)
- Multi-language UI (Thai only — English transliteration shown alongside Pali, but interface is Thai)
- Server-side anything (fully static)
- Karaoke-sync audio highlighting (needs timestamp data — v2)

---

## 10. Open Questions

1. **Audio:** Do you have MP3 recordings of these chants? If yes, sectioned per บท? If no, audio feature ships disabled / hidden.
2. **Hosting:** Where will the final HTML live? GitHub Pages? Personal domain? Just a file on your computer? (Affects whether we use relative paths for audio/images.)
3. **Hero / framing copy:** I'll draft a default opening ("พระมหาปริตร — เรียนรู้บทสวดทั้ง ๓๔ บท พร้อมการแปลคำต่อคำ" / audience: "สำหรับผู้สวดทุกคน ทั้งเริ่มต้นและเชี่ยวชาญ") — feel free to override.
4. **Logo / favicon:** Use the same lotus/wheel motif as บาฬิสิกขา, or design something new?

---

## Appendix A — Word Popup Visual Spec

```
┌─────────────────────────────────────────────┐
│ สรณํ  · saraṇaṃ                ⭐  ✕         │
│ ─────────────────────────────────────────── │
│ Tier 2 · Standard                            │
│                                              │
│ คำแปล    ที่พึ่ง · ที่ระลึก                  │
│ รูปเดิม   สรณ — นปุงสกลิงค์                  │
│ วิภัตติ   ทุติยา (กรรม) · เอกวจน            │
│ หน้าที่   กรรมของกริยา "คจฺฉามิ"             │
│                                              │
│ คลิกอีกครั้งเพื่อดู Deep grammar →           │
└─────────────────────────────────────────────┘
```

---

## Appendix B — Header Control Bar Visual Spec

```
┌────────────────────────────────────────────────────────────────┐
│ บาฬิ ปริตฺต                                                     │
│ พระมหาปริตร — บทสวดและคำแปล                                     │
├────────────────────────────────────────────────────────────────┤
│ สี: [A·หน้าที่] [B·วิภัตติ] [ปิด]  ·  อา ⊕ ⊖  ·  🔍  ⭐  ☾      │
└────────────────────────────────────────────────────────────────┘
```
