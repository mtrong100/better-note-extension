/* ============================================================
   QUICKNOTE EXTENSION — popup.js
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
    // import/export
    ieLabelExport: "Xuất ghi chú",
    ieLabelImport: "Nhập ghi chú",
    ieExportJson: "Xuất tất cả (.json)",
    ieExportJsonDesc: "Sao lưu đầy đủ, có thể nhập lại",
    ieExportMd: "Xuất ghi chú này (.md)",
    ieExportMdDesc: "Markdown, mở được mọi nơi",
    ieExportTxt: "Xuất ghi chú này (.txt)",
    ieExportTxtDesc: "Văn bản thuần, không định dạng",
    ieImportJson: "Nhập từ .json",
    ieImportJsonDesc: "Khôi phục bản sao lưu QuickNote",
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
    // import/export
    ieLabelExport: "Export notes",
    ieLabelImport: "Import notes",
    ieExportJson: "Export all (.json)",
    ieExportJsonDesc: "Full backup, re-importable",
    ieExportMd: "Export this note (.md)",
    ieExportMdDesc: "Markdown, opens anywhere",
    ieExportTxt: "Export this note (.txt)",
    ieExportTxtDesc: "Plain text, no formatting",
    ieImportJson: "Import from .json",
    ieImportJsonDesc: "Restore a QuickNote backup",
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
  },
};

// ── STATE ─────────────────────────────────────────────────────
let state = {
  notes: [], // [{id, title, content, updatedAt}]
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
const themePanel = $("themePanel");
const fontSizeLabel = $("fontSizeLabel");
const btnLang = $("btnLang");
const btnNewNoteLabel = $("btnNewNoteLabel");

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

  state.notes = saved.notes || [];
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
  btnLang.textContent = lang === "vi" ? "VI" : "EN";
  btnLang.title =
    lang === "vi" ? "Switch to English" : "Chuyển sang tiếng Việt";

  searchInput.placeholder = t("searchPlaceholder");
  noteTitleInput.placeholder = t("titlePlaceholder");
  noteEditor.setAttribute("data-placeholder", t("contentPlaceholder"));
  $("btnNewNoteLabel").textContent = t("newNote");
  saveLabel.textContent = t("saved");
  $("themeSystem").textContent = t("themeSystem");
  $("themeLight").textContent = t("themeLight");
  $("themeDark").textContent = t("themeDark");
  $("modalTitle").textContent = t("deleteTitle");
  $("modalDesc").textContent = t("deleteDesc");
  $("btnCancelDelete").textContent = t("cancel");
  $("btnConfirmDelete").textContent = t("delete");

  // import/export panel
  $("ieLabelExport").textContent = t("ieLabelExport");
  $("ieLabelImport").textContent = t("ieLabelImport");
  $("ieExportJsonLabel").textContent = t("ieExportJson");
  $("ieExportJsonDesc").textContent = t("ieExportJsonDesc");
  $("ieExportMdLabel").textContent = t("ieExportMd");
  $("ieExportMdDesc").textContent = t("ieExportMdDesc");
  $("ieExportTxtLabel").textContent = t("ieExportTxt");
  $("ieExportTxtDesc").textContent = t("ieExportTxtDesc");
  $("ieImportJsonLabel").textContent = t("ieImportJson");
  $("ieImportJsonDesc").textContent = t("ieImportJsonDesc");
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

  // Update icon
  const icon = $("themeIcon");
  if (theme === "dark") {
    icon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
  } else if (theme === "light") {
    icon.innerHTML = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;
  } else {
    icon.innerHTML = `<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>`;
  }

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
  noteEditor.innerHTML = note.content;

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
    noteEditor.innerHTML = "";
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
  note.content = noteEditor.innerHTML;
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
          stripHtml(n.content).toLowerCase().includes(query),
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
    const preview = stripHtml(note.content).slice(0, 60);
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
  const text = stripHtml(noteEditor.innerHTML).trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const chars = text.length;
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

// ── FORMAT ────────────────────────────────────────────────────
function execFormat(cmd, val) {
  noteEditor.focus();
  document.execCommand(cmd, false, val || null);
  triggerSave();
}

// ── COPY ALL ──────────────────────────────────────────────────
function copyAll() {
  const text = stripHtml(noteEditor.innerHTML);
  const title = noteTitleInput.value;
  const full = title ? title + "\n\n" + text : text;
  navigator.clipboard.writeText(full).then(() => {
    const btn = $("btnCopyAll");
    btn.classList.add("copied");
    setTimeout(() => btn.classList.remove("copied"), 1500);
  });
}

// ── HELPERS ───────────────────────────────────────────────────
function stripHtml(html) {
  const d = document.createElement("div");
  d.innerHTML = html;
  return d.textContent || d.innerText || "";
}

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
    { version: 1, exported: Date.now(), notes: state.notes },
    null,
    2,
  );
  const date = new Date().toISOString().slice(0, 10);
  downloadFile(`quicknote-backup-${date}.json`, payload, "application/json");
  showToast(t("toastExportJson", state.notes.length));
}

function htmlToMarkdown(html) {
  const d = document.createElement("div");
  d.innerHTML = html;
  // Simple conversion: block elements → newlines, strip remaining tags
  d.querySelectorAll("p, div, br").forEach((el) => {
    el.insertAdjacentText("afterend", "\n");
  });
  d.querySelectorAll("li").forEach((el) => {
    el.insertAdjacentText("beforebegin", "- ");
    el.insertAdjacentText("afterend", "\n");
  });
  d.querySelectorAll("strong, b").forEach((el) => {
    el.insertAdjacentText("beforebegin", "**");
    el.insertAdjacentText("afterend", "**");
  });
  d.querySelectorAll("em, i").forEach((el) => {
    el.insertAdjacentText("beforebegin", "_");
    el.insertAdjacentText("afterend", "_");
  });
  return (d.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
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
  const body = stripHtml(note.content);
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
      content: String(n.content || ""),
      updatedAt: n.updatedAt || Date.now(),
    }));
}

function parseTxtFile(text, filename) {
  const title =
    filename.replace(/\.(txt|md)$/i, "").slice(0, 80) || t("untitled");
  // For markdown: remove leading # heading and use as title if present
  const lines = text.split("\n");
  let noteTitle = title;
  let body = text;
  if (lines[0] && lines[0].startsWith("#")) {
    noteTitle = lines[0].replace(/^#+\s*/, "").trim() || title;
    body = lines.slice(1).join("\n").trim();
  }
  // Convert simple markdown to minimal HTML
  const html = body
    .split("\n\n")
    .map((para) => `<p>${para.replace(/\n/g, "<br>")}</p>`)
    .join("");
  return [
    { id: genId(), title: noteTitle, content: html, updatedAt: Date.now() },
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
    // merge: avoid duplicates by title+content fingerprint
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

  // Editor input
  noteEditor.addEventListener("input", () => {
    updateWordCount();
    triggerSave();
  });

  // Format bar buttons
  document.querySelectorAll(".fmt-btn[data-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => execFormat(btn.dataset.cmd));
  });

  // Color picker
  $("colorPicker").addEventListener("input", (e) => {
    execFormat("foreColor", e.target.value);
  });

  // Copy all
  $("btnCopyAll").addEventListener("click", copyAll);

  // Font size
  $("btnFontDown").addEventListener("click", () => {
    if (state.fontSize > 10) applyFontSize(state.fontSize - 1);
  });
  $("btnFontUp").addEventListener("click", () => {
    if (state.fontSize < 26) applyFontSize(state.fontSize + 1);
  });

  // Language
  btnLang.addEventListener("click", () => {
    const newLang = state.lang === "vi" ? "en" : "vi";
    applyLang(newLang);
    store.set({ lang: newLang });
  });

  // ── Import / Export panel ──
  const iePanel = $("iePanel");
  const btnIE = $("btnImportExport");

  btnIE.addEventListener("click", (e) => {
    e.stopPropagation();
    iePanel.classList.toggle("visible");
    $("themePanel").classList.remove("visible");
  });

  // Export JSON (all notes)
  $("ieExportJson").addEventListener("click", () => {
    iePanel.classList.remove("visible");
    exportAllJson();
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

  // Theme button (open panel)
  $("btnTheme").addEventListener("click", (e) => {
    e.stopPropagation();
    themePanel.classList.toggle("visible");
  });

  // Theme options
  document.querySelectorAll(".theme-option").forEach((opt) => {
    opt.addEventListener("click", (e) => {
      e.stopPropagation();
      applyTheme(opt.dataset.theme);
      themePanel.classList.remove("visible");
    });
  });

  // Close theme panel on outside click
  document.addEventListener("click", (e) => {
    if (!themePanel.contains(e.target) && e.target !== $("btnTheme")) {
      themePanel.classList.remove("visible");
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
      if (e.key === "b") {
        e.preventDefault();
        execFormat("bold");
      }
      if (e.key === "i") {
        e.preventDefault();
        execFormat("italic");
      }
      if (e.key === "u") {
        e.preventDefault();
        execFormat("underline");
      }
      if (e.key === "n" && e.shiftKey) {
        e.preventDefault();
        createNote();
      }
    }
    if (e.key === "Escape") {
      deleteModal.classList.remove("visible");
      themePanel.classList.remove("visible");
      $("iePanel").classList.remove("visible");
      $("importModal").classList.remove("visible");
    }
  });

  // Focus editor styles sync (format bar active state)
  noteEditor.addEventListener("keyup", syncFormatState);
  noteEditor.addEventListener("mouseup", syncFormatState);
}

function syncFormatState() {
  ["bold", "italic", "underline", "strikeThrough"].forEach((cmd) => {
    const active = document.queryCommandState(cmd);
    const btn = document.querySelector(`.fmt-btn[data-cmd="${cmd}"]`);
    if (btn) btn.classList.toggle("active", active);
  });
}

// ── START ─────────────────────────────────────────────────────
init();
