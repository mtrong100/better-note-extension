/* ============================================================
   QUICKNOTE EXTENSION — popup.js
   Tác giả: gnort67 · cùng sự hỗ trợ của AI Claude (Anthropic)
   ============================================================ */

// ── STORAGE HELPERS ──────────────────────────────────────────
const store = {
  get: (keys) => new Promise((r) => chrome.storage.local.get(keys, r)),
  set: (obj) => new Promise((r) => chrome.storage.local.set(obj, r)),
};

// ── i18n ─────────────────────────────────────────────────────
const I18N = {
  vi: {
    searchPlaceholder: "Tìm kiếm ghi chú…",
    titlePlaceholder: "Tiêu đề",
    contentPlaceholder: "Bắt đầu viết…",
    newNote: "Ghi chú mới",
    saved: "Đã lưu",
    wordCount: (w, c) => `${w} từ · ${c} ký tự`,
    noNotes: "Chưa có ghi chú nào.\nNhấn + để bắt đầu.",
    noResults: "Không tìm thấy ghi chú.",
    deleteTitle: "Xoá ghi chú?",
    deleteDesc: "Ghi chú này sẽ bị xoá vĩnh viễn và không thể khôi phục.",
    cancel: "Huỷ",
    delete: "Xoá",
    untitled: "Không có tiêu đề",
    themeSystem: "Hệ thống",
    themeLight: "Sáng",
    themeDark: "Tối",
    copyTooltip: "Đã sao chép!",
    emptyState: "Chưa có ghi chú nào.\nNhấn + để bắt đầu.",
    settingsLang: "Ngôn ngữ",
    settingsTheme: "Giao diện",
    settingsFont: "Cỡ chữ nội dung",
    settingsFooter: "QuickNote · gnort67 & Claude AI",
    // import/export
    ieLabelExport: "Xuất ghi chú",
    ieLabelImport: "Nhập ghi chú",
    ieExportJson: "Xuất tất cả (.json)",
    ieExportJsonDesc: "Sao lưu đầy đủ, có thể nhập lại",
    ieExportCsv: "Xuất tất cả (.csv)",
    ieExportCsvDesc: "Mở được bằng Excel, Google Sheets",
    ieExportMd: "Xuất ghi chú này (.md)",
    ieExportMdDesc: "Markdown, mở được mọi nơi",
    ieExportTxt: "Xuất ghi chú này (.txt)",
    ieExportTxtDesc: "Văn bản thuần, không định dạng",
    ieImportJson: "Nhập từ .json",
    ieImportJsonDesc: "Khôi phục bản sao lưu QuickNote",
    ieImportCsv: "Nhập từ .csv",
    ieImportCsvDesc: "Cột title, content",
    ieImportTxt: "Nhập từ .txt / .md",
    ieImportTxtDesc: "Tạo ghi chú mới từ tập tin văn bản",
    importModalTitle: "Nhập ghi chú?",
    importModalDesc: (n) =>
      `Tìm thấy <strong>${n}</strong> ghi chú. Chọn cách nhập:`,
    importMerge: "Thêm vào danh sách hiện tại",
    importReplace: "Thay thế toàn bộ (xoá ghi chú cũ)",
    importBtn: "Nhập",
    toastExportJson: (n) => `Đã xuất ${n} ghi chú`,
    toastExportFile: (name) => `Đã lưu "${name}"`,
    toastImportDone: (n) => `Đã nhập ${n} ghi chú`,
    toastImportErr: "Tập tin không hợp lệ",
    toastNoNote: "Không có ghi chú để xuất",
    toastCopied: "Đã sao chép nội dung!",
    toastCopyEmpty: "Ghi chú đang trống",
  },
  en: {
    searchPlaceholder: "Search notes…",
    titlePlaceholder: "Title",
    contentPlaceholder: "Start writing…",
    newNote: "New note",
    saved: "Saved",
    wordCount: (w, c) => `${w} words · ${c} chars`,
    noNotes: "No notes yet.\nPress + to start.",
    noResults: "No notes found.",
    deleteTitle: "Delete note?",
    deleteDesc:
      "This note will be permanently deleted and cannot be recovered.",
    cancel: "Cancel",
    delete: "Delete",
    untitled: "Untitled",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    copyTooltip: "Copied!",
    emptyState: "No notes yet.\nPress + to start.",
    settingsLang: "Language",
    settingsTheme: "Appearance",
    settingsFont: "Content font size",
    settingsFooter: "QuickNote · gnort67 & Claude AI",
    // import/export
    ieLabelExport: "Export notes",
    ieLabelImport: "Import notes",
    ieExportJson: "Export all (.json)",
    ieExportJsonDesc: "Full backup, re-importable",
    ieExportCsv: "Export all (.csv)",
    ieExportCsvDesc: "Opens in Excel, Google Sheets",
    ieExportMd: "Export this note (.md)",
    ieExportMdDesc: "Markdown, opens anywhere",
    ieExportTxt: "Export this note (.txt)",
    ieExportTxtDesc: "Plain text, no formatting",
    ieImportJson: "Import from .json",
    ieImportJsonDesc: "Restore a QuickNote backup",
    ieImportCsv: "Import from .csv",
    ieImportCsvDesc: "Columns: title, content",
    ieImportTxt: "Import from .txt / .md",
    ieImportTxtDesc: "Create new notes from text files",
    importModalTitle: "Import notes?",
    importModalDesc: (n) =>
      `Found <strong>${n}</strong> note(s). Choose how to import:`,
    importMerge: "Add to existing notes",
    importReplace: "Replace all (delete current notes)",
    importBtn: "Import",
    toastExportJson: (n) => `Exported ${n} notes`,
    toastExportFile: (name) => `Saved "${name}"`,
    toastImportDone: (n) => `Imported ${n} note(s)`,
    toastImportErr: "Invalid file format",
    toastNoNote: "No note to export",
    toastCopied: "Content copied!",
    toastCopyEmpty: "Note is empty",
  },
};

// ── STATE ─────────────────────────────────────────────────────
let state = {
  notes: [], // [{id, title, content, updatedAt}]  content is PLAIN TEXT
  activeId: null,
  lang: "vi",
  theme: "system",
  fontSize: 14,
  sidebarOpen: true,
  searchQuery: "",
};

let saveTimer = null;
let saveIndicatorTimer = null;

// ── DOM REFS ──────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const sidebar = $("sidebar");
const notesList = $("notesList");
const searchInput = $("searchInput");
const noteEditor = $("noteEditor");
const noteTitleInput = $("noteTitleInput");
const saveIndicator = $("saveIndicator");
const saveLabel = $("saveLabel");
const wordCount = $("wordCount");
const emptyState = $("emptyState");
const deleteModal = $("deleteModal");
const settingsPanel = $("settingsPanel");
const fontSizeLabel = $("fontSizeLabel");
const btnNewNoteLabel = $("btnNewNoteLabel");

// ── MIGRATION: old notes stored rich-text HTML, convert to plain text ──
function htmlToPlainText(html) {
  if (!html) return "";
  // Quick check: if it doesn't look like HTML, return as-is
  if (!/[<>]/.test(html)) return html;
  const d = document.createElement("div");
  d.innerHTML = html;
  d.querySelectorAll("br").forEach((el) => el.replaceWith("\n"));
  d.querySelectorAll("p, div, li").forEach((el) => {
    el.insertAdjacentText("afterend", "\n");
  });
  const text = d.textContent || d.innerText || "";
  return text.replace(/\n{3,}/g, "\n\n").trim();
}

// ── INIT ──────────────────────────────────────────────────────
async function init() {
  const saved = await store.get([
    "notes",
    "activeId",
    "lang",
    "theme",
    "fontSize",
    "sidebarOpen",
  ]);

  state.notes = (saved.notes || []).map((n) => ({
    ...n,
    content: htmlToPlainText(n.content),
  }));
  state.activeId = saved.activeId || null;
  state.lang = saved.lang || "vi";
  state.theme = saved.theme || "system";
  state.fontSize = saved.fontSize || 14;
  state.sidebarOpen =
    saved.sidebarOpen !== undefined ? saved.sidebarOpen : true;

  applyTheme(state.theme);
  applyFontSize(state.fontSize);
  applyLang(state.lang);
  applySidebar(state.sidebarOpen);

  if (state.notes.length === 0) {
    createNote();
  } else {
    const active =
      state.notes.find((n) => n.id === state.activeId) || state.notes[0];
    openNote(active.id);
    renderNotesList();
  }

  bindEvents();
}

// ── LANGUAGE ─────────────────────────────────────────────────
function t(key, ...args) {
  const dict = I18N[state.lang];
  const val = dict[key];
  return typeof val === "function" ? val(...args) : val;
}

function applyLang(lang) {
  state.lang = lang;

  document.querySelectorAll(".lang-option").forEach((el) => {
    el.classList.toggle("active", el.dataset.lang === lang);
  });

  searchInput.placeholder = t("searchPlaceholder");
  noteTitleInput.placeholder = t("titlePlaceholder");
  noteEditor.placeholder = t("contentPlaceholder");
  $("btnNewNoteLabel").textContent = t("newNote");
  saveLabel.textContent = t("saved");
  $("themeSystem").textContent = t("themeSystem");
  $("themeLight").textContent = t("themeLight");
  $("themeDark").textContent = t("themeDark");
  $("modalTitle").textContent = t("deleteTitle");
  $("modalDesc").textContent = t("deleteDesc");
  $("btnCancelDelete").textContent = t("cancel");
  $("btnConfirmDelete").textContent = t("delete");

  // settings panel
  $("settingsLangLabel").textContent = t("settingsLang");
  $("settingsThemeLabel").textContent = t("settingsTheme");
  $("settingsFontLabel").textContent = t("settingsFont");
  $("settingsFooter").textContent = t("settingsFooter");

  // import/export panel
  $("ieLabelExport").textContent = t("ieLabelExport");
  $("ieLabelImport").textContent = t("ieLabelImport");
  $("ieExportJsonLabel").textContent = t("ieExportJson");
  $("ieExportJsonDesc").textContent = t("ieExportJsonDesc");
  $("ieExportCsvLabel").textContent = t("ieExportCsv");
  $("ieExportCsvDesc").textContent = t("ieExportCsvDesc");
  $("ieExportMdLabel").textContent = t("ieExportMd");
  $("ieExportMdDesc").textContent = t("ieExportMdDesc");
  $("ieExportTxtLabel").textContent = t("ieExportTxt");
  $("ieExportTxtDesc").textContent = t("ieExportTxtDesc");
  $("ieImportJsonLabel").textContent = t("ieImportJson");
  $("ieImportJsonDesc").textContent = t("ieImportJsonDesc");
  $("ieImportCsvLabel").textContent = t("ieImportCsv");
  $("ieImportCsvDesc").textContent = t("ieImportCsvDesc");
  $("ieImportTxtLabel").textContent = t("ieImportTxt");
  $("ieImportTxtDesc").textContent = t("ieImportTxtDesc");
  $("importModalTitle").textContent = t("importModalTitle");
  $("importMergeLabel").textContent = t("importMerge");
  $("importReplaceLabel").textContent = t("importReplace");
  $("btnCancelImport").textContent = t("cancel");
  $("btnConfirmImport").textContent = t("importBtn");

  const emptyP = $("emptyStateText");
  if (emptyP) emptyP.innerHTML = t("emptyState").replace("\n", "<br/>");

  updateWordCount();
  renderNotesList();
}

// ── THEME ─────────────────────────────────────────────────────
function applyTheme(theme) {
  state.theme = theme;

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && prefersDark);

  document.documentElement.setAttribute(
    "data-theme",
    isDark ? "dark" : "light",
  );

  // Mark active option
  document.querySelectorAll(".theme-option").forEach((el) => {
    el.classList.toggle("active", el.dataset.theme === theme);
  });

  store.set({ theme });
}

// ── FONT SIZE ─────────────────────────────────────────────────
function applyFontSize(size) {
  state.fontSize = size;
  fontSizeLabel.textContent = size;
  noteEditor.style.fontSize = size + "px";
  store.set({ fontSize: size });
}

// ── SIDEBAR ───────────────────────────────────────────────────
function applySidebar(open) {
  state.sidebarOpen = open;
  sidebar.classList.toggle("collapsed", !open);
  $("sidebarOpen").style.display = open ? "none" : "flex";
  store.set({ sidebarOpen: open });
}

// ── NOTES ─────────────────────────────────────────────────────
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function createNote() {
  const note = {
    id: genId(),
    title: "",
    content: "",
    updatedAt: Date.now(),
  };
  state.notes.unshift(note);
  openNote(note.id);
  renderNotesList();
  saveAll();
  noteTitleInput.focus();
}

function openNote(id) {
  const note = state.notes.find((n) => n.id === id);
  if (!note) return;

  state.activeId = id;
  noteTitleInput.value = note.title;
  noteEditor.value = note.content;

  updateWordCount();
  renderNotesList();
  showEmptyState(false);
  store.set({ activeId: id });
}

function deleteNote(id) {
  state.notes = state.notes.filter((n) => n.id !== id);

  if (state.notes.length === 0) {
    state.activeId = null;
    noteTitleInput.value = "";
    noteEditor.value = "";
    showEmptyState(true);
  } else {
    const next = state.notes[0];
    openNote(next.id);
  }

  renderNotesList();
  saveAll();
}

function saveCurrentNote() {
  const note = state.notes.find((n) => n.id === state.activeId);
  if (!note) return;

  note.title = noteTitleInput.value.trim();
  note.content = noteEditor.value;
  note.updatedAt = Date.now();

  // Re-sort by updatedAt
  state.notes.sort((a, b) => b.updatedAt - a.updatedAt);

  renderNotesList();
  saveAll();
  showSaveIndicator();
}

function saveAll() {
  store.set({ notes: state.notes });
}

function showSaveIndicator() {
  saveIndicator.classList.add("visible");
  clearTimeout(saveIndicatorTimer);
  saveIndicatorTimer = setTimeout(() => {
    saveIndicator.classList.remove("visible");
  }, 1800);
}

// ── RENDER NOTES LIST ─────────────────────────────────────────
function renderNotesList() {
  const query = state.searchQuery.toLowerCase().trim();
  const filtered = query
    ? state.notes.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query),
      )
    : state.notes;

  notesList.innerHTML = "";

  if (filtered.length === 0) {
    notesList.innerHTML = `<div class="no-notes-msg">${
      query ? t("noResults") : t("noNotes").replace("\n", "<br/>")
    }</div>`;
    return;
  }

  filtered.forEach((note) => {
    const card = document.createElement("div");
    card.className =
      "note-card" + (note.id === state.activeId ? " active" : "");
    card.dataset.id = note.id;

    const displayTitle = note.title || t("untitled");
    const preview = note.content.replace(/\s+/g, " ").trim().slice(0, 60);
    const dateStr = formatDate(note.updatedAt);

    card.innerHTML = `
      <div class="note-card-title">${escHtml(displayTitle)}</div>
      <div class="note-card-meta">${dateStr}${preview ? " · " + escHtml(preview) : ""}</div>
    `;

    card.addEventListener("click", () => {
      openNote(note.id);
      if (window.innerWidth < 500) applySidebar(false);
    });

    notesList.appendChild(card);
  });
}

// ── WORD COUNT ────────────────────────────────────────────────
function updateWordCount() {
  const text = noteEditor.value.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const chars = noteEditor.value.length;
  wordCount.textContent = t("wordCount", words, chars);
}

// ── EMPTY STATE ───────────────────────────────────────────────
function showEmptyState(show) {
  emptyState.style.display = show ? "flex" : "none";
  noteTitleInput.style.display = show ? "none" : "";
  noteEditor.style.display = show ? "none" : "";
  document.querySelector(".divider-line").style.display = show ? "none" : "";
  wordCount.style.display = show ? "none" : "";
}

// ── COPY CONTENT ONLY (not the title) ───────────────────────────
function copyContent() {
  const text = noteEditor.value;
  if (!text.trim()) {
    showToast(t("toastCopyEmpty"));
    return;
  }
  navigator.clipboard.writeText(text).then(() => {
    const btn = $("btnCopyContent");
    btn.classList.add("copied");
    setTimeout(() => btn.classList.remove("copied"), 1500);
    showToast(t("toastCopied"));
  });
}

// ── HELPERS ───────────────────────────────────────────────────
function escHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(ts) {
  const d = new Date(ts);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return state.lang === "vi" ? "Vừa xong" : "Just now";
  if (diff < 3600000) {
    const m = Math.floor(diff / 60000);
    return state.lang === "vi" ? `${m} phút trước` : `${m}m ago`;
  }
  if (diff < 86400000) {
    const h = Math.floor(diff / 3600000);
    return state.lang === "vi" ? `${h} giờ trước` : `${h}h ago`;
  }
  return d.toLocaleDateString(state.lang === "vi" ? "vi-VN" : "en-GB", {
    day: "2-digit",
    month: "short",
  });
}

function triggerSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveCurrentNote, 600);
}

// ── TOAST ─────────────────────────────────────────────────────
let toastTimer = null;
function showToast(msg, duration = 2200) {
  const toast = $("toast");
  toast.textContent = msg;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), duration);
}

// ── EXPORT ────────────────────────────────────────────────────
function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportAllJson() {
  if (state.notes.length === 0) {
    showToast(t("toastNoNote"));
    return;
  }
  const payload = JSON.stringify(
    { version: 2, exported: Date.now(), notes: state.notes },
    null,
    2,
  );
  const date = new Date().toISOString().slice(0, 10);
  downloadFile(`quicknote-backup-${date}.json`, payload, "application/json");
  showToast(t("toastExportJson", state.notes.length));
}

// ── CSV helpers ──────────────────────────────────────────────
function csvField(value) {
  const s = String(value ?? "");
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function notesToCsv(notes) {
  const header = "title,content,updatedAt";
  const rows = notes.map((n) =>
    [csvField(n.title), csvField(n.content), csvField(n.updatedAt)].join(","),
  );
  return [header, ...rows].join("\r\n");
}

function exportAllCsv() {
  if (state.notes.length === 0) {
    showToast(t("toastNoNote"));
    return;
  }
  const csv = "\uFEFF" + notesToCsv(state.notes); // BOM for Excel + Unicode
  const date = new Date().toISOString().slice(0, 10);
  downloadFile(`quicknote-backup-${date}.csv`, csv, "text/csv");
  showToast(t("toastExportJson", state.notes.length));
}

// Minimal RFC4180-style CSV parser (handles quotes, commas, newlines)
function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c === "\r") {
      // skip, \n handles the line break
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function parseCsvFile(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const rows = parseCsvRows(clean).filter((r) => r.some((f) => f !== ""));
  if (rows.length === 0) return [];

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const hasHeader = header.includes("title") || header.includes("content");
  const titleIdx = hasHeader ? header.indexOf("title") : 0;
  const contentIdx = hasHeader ? header.indexOf("content") : 1;
  const updatedIdx = hasHeader ? header.indexOf("updatedat") : 2;
  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows
    .map((r) => ({
      id: genId(),
      title: String(r[titleIdx] ?? "").trim(),
      content: String(r[contentIdx] ?? ""),
      updatedAt: Number(r[updatedIdx]) || Date.now(),
    }))
    .filter((n) => n.title || n.content);
}

function htmlToMarkdown(text) {
  // content is now plain text; markdown export is essentially the text itself
  return text;
}

function exportCurrentMd() {
  const note = state.notes.find((n) => n.id === state.activeId);
  if (!note) {
    showToast(t("toastNoNote"));
    return;
  }
  const title = note.title || t("untitled");
  const body = htmlToMarkdown(note.content);
  const md = `# ${title}\n\n${body}`;
  const filename =
    (title.slice(0, 40).replace(/[^a-zA-Z0-9À-ỹ \-_]/g, "") || "note") + ".md";
  downloadFile(filename, md, "text/markdown");
  showToast(t("toastExportFile", filename));
}

function exportCurrentTxt() {
  const note = state.notes.find((n) => n.id === state.activeId);
  if (!note) {
    showToast(t("toastNoNote"));
    return;
  }
  const title = note.title || t("untitled");
  const body = note.content;
  const content = title
    ? `${title}\n${"─".repeat(Math.min(title.length, 40))}\n\n${body}`
    : body;
  const filename =
    (title.slice(0, 40).replace(/[^a-zA-Z0-9À-ỹ \-_]/g, "") || "note") + ".txt";
  downloadFile(filename, content, "text/plain");
  showToast(t("toastExportFile", filename));
}

// ── IMPORT ────────────────────────────────────────────────────
let pendingImportNotes = [];

function parseJsonFile(text) {
  const data = JSON.parse(text);
  // Support both raw array and {notes:[...]} format
  const arr = Array.isArray(data) ? data : data.notes || [];
  return arr
    .filter((n) => n && typeof n === "object")
    .map((n) => ({
      id: genId(),
      title: String(n.title || ""),
      content: htmlToPlainText(String(n.content || "")),
      updatedAt: n.updatedAt || Date.now(),
    }));
}

function parseTxtFile(text, filename) {
  const title =
    filename.replace(/\.(txt|md)$/i, "").slice(0, 80) || t("untitled");
  const lines = text.split("\n");
  let noteTitle = title;
  let body = text;
  if (lines[0] && lines[0].startsWith("#")) {
    noteTitle = lines[0].replace(/^#+\s*/, "").trim() || title;
    body = lines.slice(1).join("\n").trim();
  }
  return [
    { id: genId(), title: noteTitle, content: body, updatedAt: Date.now() },
  ];
}

function openImportConfirm(notes) {
  pendingImportNotes = notes;
  $("importCount").textContent = notes.length;
  $("importModalDesc").innerHTML = t("importModalDesc", notes.length);
  document.querySelector('input[name="importMode"][value="merge"]').checked =
    true;
  $("importModal").classList.add("visible");
}

function doImport() {
  const mode = document.querySelector('input[name="importMode"]:checked').value;
  if (mode === "replace") {
    state.notes = [...pendingImportNotes];
  } else {
    state.notes = [...pendingImportNotes, ...state.notes];
  }
  state.notes.sort((a, b) => b.updatedAt - a.updatedAt);

  if (state.notes.length > 0) {
    openNote(state.notes[0].id);
  }
  renderNotesList();
  saveAll();
  showToast(t("toastImportDone", pendingImportNotes.length));
  pendingImportNotes = [];
}

// ── EVENTS ────────────────────────────────────────────────────
function bindEvents() {
  // Sidebar toggle
  $("sidebarOpen").addEventListener("click", () => applySidebar(true));
  $("sidebarClose").addEventListener("click", () => applySidebar(false));

  // New note
  $("btnNewNote").addEventListener("click", createNote);

  // Search
  searchInput.addEventListener("input", () => {
    state.searchQuery = searchInput.value;
    renderNotesList();
  });

  // Title input
  noteTitleInput.addEventListener("input", triggerSave);

  // Editor input (plain-text textarea; paste is always plain text natively)
  noteEditor.addEventListener("input", () => {
    updateWordCount();
    triggerSave();
  });

  // Copy content only (never the title)
  $("btnCopyContent").addEventListener("click", copyContent);

  // Font size
  $("btnFontDown").addEventListener("click", () => {
    if (state.fontSize > 10) applyFontSize(state.fontSize - 1);
  });
  $("btnFontUp").addEventListener("click", () => {
    if (state.fontSize < 26) applyFontSize(state.fontSize + 1);
  });

  // Language switch (inside settings panel)
  document.querySelectorAll(".lang-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      const newLang = btn.dataset.lang;
      applyLang(newLang);
      store.set({ lang: newLang });
    });
  });

  // ── Settings panel ──
  const btnSettings = $("btnSettings");
  btnSettings.addEventListener("click", (e) => {
    e.stopPropagation();
    settingsPanel.classList.toggle("visible");
    $("iePanel").classList.remove("visible");
  });

  document.querySelectorAll(".theme-option").forEach((opt) => {
    opt.addEventListener("click", (e) => {
      e.stopPropagation();
      applyTheme(opt.dataset.theme);
    });
  });

  document.addEventListener("click", (e) => {
    if (!settingsPanel.contains(e.target) && e.target !== btnSettings) {
      settingsPanel.classList.remove("visible");
    }
  });

  // ── Import / Export panel ──
  const iePanel = $("iePanel");
  const btnIE = $("btnImportExport");

  btnIE.addEventListener("click", (e) => {
    e.stopPropagation();
    iePanel.classList.toggle("visible");
    settingsPanel.classList.remove("visible");
  });

  // Export JSON (all notes)
  $("ieExportJson").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    exportAllJson();
  });

  // Export CSV (all notes)
  $("ieExportCsv").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    exportAllCsv();
  });

  // Export Markdown (current note)
  $("ieExportMd").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    exportCurrentMd();
  });

  // Export TXT (current note)
  $("ieExportTxt").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    exportCurrentTxt();
  });

  // Import JSON
  $("ieImportJson").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    $("fileInputJson").value = "";
    $("fileInputJson").click();
  });

  $("fileInputJson").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const notes = parseJsonFile(text);
      if (notes.length === 0) {
        showToast(t("toastImportErr"));
        return;
      }
      openImportConfirm(notes);
    } catch {
      showToast(t("toastImportErr"));
    }
  });

  // Import CSV
  $("ieImportCsv").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    $("fileInputCsv").value = "";
    $("fileInputCsv").click();
  });

  $("fileInputCsv").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const notes = parseCsvFile(text);
      if (notes.length === 0) {
        showToast(t("toastImportErr"));
        return;
      }
      openImportConfirm(notes);
    } catch {
      showToast(t("toastImportErr"));
    }
  });

  // Import TXT / MD (multiple files)
  $("ieImportTxt").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    $("fileInputTxt").value = "";
    $("fileInputTxt").click();
  });

  $("fileInputTxt").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    try {
      const results = await Promise.all(
        files.map(async (f) => {
          const text = await f.text();
          return parseTxtFile(text, f.name);
        }),
      );
      const notes = results.flat();
      if (notes.length === 0) {
        showToast(t("toastImportErr"));
        return;
      }
      openImportConfirm(notes);
    } catch {
      showToast(t("toastImportErr"));
    }
  });

  // Import modal actions
  $("btnCancelImport").addEventListener("click", () => {
    $("importModal").classList.remove("visible");
    pendingImportNotes = [];
  });

  $("btnConfirmImport").addEventListener("click", () => {
    $("importModal").classList.remove("visible");
    doImport();
  });

  $("importModal").addEventListener("click", (e) => {
    if (e.target === $("importModal")) {
      $("importModal").classList.remove("visible");
      pendingImportNotes = [];
    }
  });

  // Close ie panel on outside click
  document.addEventListener("click", (e) => {
    if (!iePanel.contains(e.target) && e.target !== btnIE) {
      iePanel.classList.remove("visible");
    }
  });

  // Delete note
  $("btnDelete").addEventListener("click", () => {
    if (!state.activeId) return;
    deleteModal.classList.add("visible");
  });

  $("btnCancelDelete").addEventListener("click", () => {
    deleteModal.classList.remove("visible");
  });

  $("btnConfirmDelete").addEventListener("click", () => {
    deleteModal.classList.remove("visible");
    if (state.activeId) deleteNote(state.activeId);
  });

  deleteModal.addEventListener("click", (e) => {
    if (e.target === deleteModal) deleteModal.classList.remove("visible");
  });

  // System theme change listener
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (state.theme === "system") applyTheme("system");
    });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === "n" && e.shiftKey) {
        e.preventDefault();
        createNote();
      }
      if (e.key === "c" && e.shiftKey) {
        e.preventDefault();
        copyContent();
      }
    }
    if (e.key === "Escape") {
      deleteModal.classList.remove("visible");
      settingsPanel.classList.remove("visible");
      $("iePanel").classList.remove("visible");
      $("importModal").classList.remove("visible");
    }
  });
}

// ── START ─────────────────────────────────────────────────────
init();
