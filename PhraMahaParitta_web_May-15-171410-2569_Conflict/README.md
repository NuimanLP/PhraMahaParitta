# พระมหาปริตร — Interactive Pali Translation Site

A single-folder, file-based static website for studying the พระมหาปริตร corpus (34 sections). Open `index.html` in any modern browser — no server needed.

## File structure

```
PhraMahaParitta/
├── index.html              # entry — open this in browser
├── css/
│   └── style.css           # all styling (light + dark mode, color coding)
├── js/
│   ├── data.js             # SECTIONS list (1–34) + per-section content
│   ├── word-data.js        # word dictionary (shared across sections)
│   ├── state.js            # app state + localStorage persistence
│   ├── render.js           # rendering functions (section, line, word, popup, breakdown table)
│   ├── interactions.js     # word click (3-tier), breakdown toggle, keyboard nav
│   ├── controls.js         # color mode A/B/off, font size, dark mode
│   ├── search.js           # Ctrl/Cmd+K search across sections + words
│   ├── bookmarks.js        # star/unstar words, drawer
│   └── app.js              # init + section navigation
└── README.md               # this file
```

## Key features

| Feature | How it works |
|---|---|
| **3-tier click on Pali word** | First click = Simple meaning, second click = Standard (root + vibhatti + role), third click = Deep grammar (etymology + related words + references), fourth click = close |
| **Color coding modes** | A = role-based (5 colors: subject, verb, object, modifier, particle). B = vibhatti-based (8 colors: ปฐมา through อาลปนะ). Off = no color. Toggle in header. |
| **Breakdown table** | Each Pali line has a "⋮" button at the right edge — opens a 3-column table: บาลี \| คำต่อคำ \| โดยอรรถ |
| **Search** | Press Ctrl/Cmd+K — searches section titles, Pali lines, Thai gloss, individual word meanings |
| **Bookmarks** | Star icon inside word popup. Click ★ in header to see all saved words. |
| **Dark mode + font size** | Header controls. State persists across reloads via localStorage. |

## How to add a new section

### Step 1 — change status in `js/data.js`

Find the section entry in `PMP.SECTIONS` and change `status: "pending"` to `status: "ready"`.

### Step 2 — add content to `PMP.SECTION_CONTENT` (in `js/data.js`)

```js
PMP.SECTION_CONTENT[15] = {
  intro: "คำอธิบายของบทนี้...",
  lines: [
    {
      id: "15-1",
      thai: "คำแปลภาษาไทยของบาทนี้",
      words: [
        // each entry: "พาลีดิบ:role:vibhatti"
        // role: subj | verb | obj | mod | part
        // vibhatti: ปฐมา | ทุติยา | ตติยา | จตุตถี | ปัญจมี | ฉัฏฐี | สัตตมี | อาลปนะ | -
        "พุทฺธํ:obj:ทุติยา",
        "สรณํ:obj:ทุติยา",
        "คจฺฉามิ:verb:-"
      ]
    },
    // ...more lines
  ]
};
```

### Step 3 — add word entries to `js/word-data.js`

```js
PMP.WORDS["พุทฺธํ"] = {
  pali: "พุทฺธํ",
  translit: "buddhaṃ",
  role: "obj",
  vibhatti: "ทุติยา",
  linga: "ปุํ",
  vacana: "เอก",
  simple:   { meaning: "ซึ่งพระพุทธเจ้า" },
  standard: { root: "พุทฺธ", note: "กรรมของกริยา คจฺฉามิ" },
  deep:     { etym: "...", related: ["..."], references: "..." }  // optional, can be null
};
```

If a word is already in `PMP.WORDS`, you don't need to add it again — every section that uses the same surface form (e.g. "สรณํ") will pull from the same entry. Add it once, reuse everywhere.

### Step 4 — reload `index.html` in your browser

That's it. The new section will appear in the sidebar, become clickable, render with full interactivity.

## Adding audio (optional, future)

1. Drop MP3 files in an `audio/` folder.
2. In a section entry, add `audioUrl: "audio/11-mangala.mp3"`.
3. (Audio player UI not yet implemented — pilot scope.)

## Hosting

- Just zip the folder and put it anywhere.
- For GitHub Pages: push the folder, point Pages at the root, done.
- For a USB drive: copy the folder, open `index.html`.

## License / Credits

- Theme: evolved from `บาฬิสิกขา` (Pali_sigkara).
- Source content: standard เจ็ดตำนาน / สิบสองตำนาน wording + voice transcript reference.
- Built with care for the Dhamma. Use freely for study and merit.
