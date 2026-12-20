const LTSC_KEY = "win10_ltsc_state_v1";
const LTSC_NOTE_KEY = "win10_ltsc_note_v1";

const setupScreen = document.getElementById("w10-setup");
const desktopScreen = document.getElementById("w10-desktop");
const workspace = document.getElementById("w10-workspace");
const taskList = document.getElementById("w10-task-list");
const startMenu = document.getElementById("w10-start-menu");
const startBtn = document.getElementById("w10-start-btn");

let state = null;
let zIndexTop = 20;
const openWins = new Map();

function loadState() {
  try {
    const raw = localStorage.getItem(LTSC_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveState(next) {
  localStorage.setItem(LTSC_KEY, JSON.stringify(next));
}

function applyTheme(theme) {
  desktopScreen.classList.remove("theme-dark", "theme-light");
  desktopScreen.classList.add(theme === "light" ? "theme-light" : "theme-dark");
}

function focusWin(id) {
  openWins.forEach((entry, key) => {
    entry.el.classList.toggle("focused", key === id);
    entry.tbBtn.classList.toggle("active", key === id && !entry.minimized);
  });
  const target = openWins.get(id);
  if (target) {
    zIndexTop += 1;
    target.el.style.zIndex = String(zIndexTop);
  }
}

function openApp(id) {
  startMenu.hidden = true;
  if (openWins.has(id)) {
    const existing = openWins.get(id);
    existing.minimized = false;
    existing.el.style.display = "flex";
    focusWin(id);
    return;
  }

  const defs = {
    explorer: { title: "File Explorer", left: 120, top: 34, width: 470, height: 300, build: buildExplorer },
    terminal: { title: "Windows PowerShell", left: 210, top: 84, width: 520, height: 320, build: buildPowerShell },
    notepad: { title: "Notepad - notes.txt", left: 280, top: 112, width: 420, height: 280, build: buildNotepad },
    settings: { title: "Settings - System", left: 170, top: 68, width: 420, height: 270, build: buildSettings },
  };
  const cfg = defs[id];
  if (!cfg) return;

  const win = document.createElement("section");
  win.className = "w10-win";
  win.style.left = cfg.left + "px";
  win.style.top = cfg.top + "px";
  win.style.width = cfg.width + "px";
  win.style.height = cfg.height + "px";

  const titlebar = document.createElement("div");
  titlebar.className = "w10-titlebar";
  const titleText = document.createElement("span");
  titleText.textContent = cfg.title;

  const ctrls = document.createElement("div");
  ctrls.className = "w10-controls";

  const minBtn = document.createElement("button");
  minBtn.className = "w10-ctrl";
  minBtn.textContent = "_";
  minBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const rec = openWins.get(id);
    if (!rec) return;
    rec.minimized = true;
    win.style.display = "none";
    rec.tbBtn.classList.remove("active");
  });

  const maxBtn = document.createElement("button");
  maxBtn.className = "w10-ctrl";
  maxBtn.textContent = "[]";
  let prev = null;
  maxBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!prev) {
      prev = {
        left: win.style.left,
        top: win.style.top,
        width: win.style.width,
        height: win.style.height,
      };
      win.style.left = "0px";
      win.style.top = "0px";
      win.style.width = "100%";
      win.style.height = "100%";
    } else {
      win.style.left = prev.left;
      win.style.top = prev.top;
      win.style.width = prev.width;
      win.style.height = prev.height;
      prev = null;
    }
    focusWin(id);
  });

  const clsBtn = document.createElement("button");
  clsBtn.className = "w10-ctrl close";
  clsBtn.textContent = "X";
  clsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const rec = openWins.get(id);
    if (rec) rec.tbBtn.remove();
    win.remove();
    openWins.delete(id);
  });

  ctrls.appendChild(minBtn);
  ctrls.appendChild(maxBtn);
  ctrls.appendChild(clsBtn);
  titlebar.appendChild(titleText);
  titlebar.appendChild(ctrls);

  const body = document.createElement("div");
  body.className = "w10-body";
  body.appendChild(cfg.build());

  win.appendChild(titlebar);
  win.appendChild(body);
  workspace.appendChild(win);

  const tbBtn = document.createElement("button");
  tbBtn.className = "tb-item active";
  tbBtn.textContent = cfg.title;
  tbBtn.addEventListener("click", () => {
    const rec = openWins.get(id);
    if (!rec) return;
    if (rec.minimized) {
      rec.minimized = false;
      win.style.display = "flex";
      focusWin(id);
    } else {
      rec.minimized = true;
      win.style.display = "none";
      tbBtn.classList.remove("active");
    }
  });
  taskList.appendChild(tbBtn);

  win.addEventListener("pointerdown", () => focusWin(id));

  let drag = null;
  titlebar.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || prev) return;
    drag = {
      sx: e.clientX,
      sy: e.clientY,
      ox: win.offsetLeft,
      oy: win.offsetTop,
    };
    titlebar.setPointerCapture(e.pointerId);
    focusWin(id);
  });

  titlebar.addEventListener("pointermove", (e) => {
    if (!drag) return;
    win.style.left = Math.max(0, drag.ox + (e.clientX - drag.sx)) + "px";
    win.style.top = Math.max(0, drag.oy + (e.clientY - drag.sy)) + "px";
  });

  titlebar.addEventListener("pointerup", () => {
    drag = null;
  });

  openWins.set(id, { el: win, tbBtn, minimized: false });
  focusWin(id);
}

function buildExplorer() {
  const wrap = document.createElement("div");
  const head = document.createElement("div");
  head.textContent = "This PC (" + state.host + ") — Windows 10 Enterprise LTSC 21H2";
  wrap.appendChild(head);

  const grid = document.createElement("div");
  grid.className = "exp-grid";
  const items = [
    { label: "Local Disk (C:) - 224 GB", act: () => openApp("terminal") },
    { label: "Data (D:)", act: () => openApp("terminal") },
    { label: "notes.txt", act: () => openApp("notepad") },
    { label: "System Settings", act: () => openApp("settings") },
  ];
  items.forEach((it) => {
    const b = document.createElement("button");
    b.className = "exp-item";
    b.textContent = it.label;
    b.addEventListener("click", it.act);
    grid.appendChild(b);
  });
  wrap.appendChild(grid);
  return wrap;
}

function buildPowerShell() {
  const wrap = document.createElement("div");
  wrap.className = "ps-wrap";

  const tabbar = document.createElement("div");
  tabbar.className = "ps-tabbar";

  const tab = document.createElement("div");
  tab.className = "ps-tab";
  const tabBadge = document.createElement("span");
  tabBadge.className = "ps-tab-ico";
  tabBadge.textContent = ">_";
  const tabTitle = document.createElement("span");
  tabTitle.textContent = "Windows PowerShell 5.1";
  const tabClose = document.createElement("span");
  tabClose.className = "ps-tab-close";
  tabClose.textContent = "×";
  tab.appendChild(tabBadge);
  tab.appendChild(tabTitle);
  tab.appendChild(tabClose);

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "ps-tab-add";
  addBtn.textContent = "+";
  const dropBtn = document.createElement("button");
  dropBtn.type = "button";
  dropBtn.className = "ps-tab-add";
  dropBtn.textContent = "v";

  tabbar.appendChild(tab);
  tabbar.appendChild(addBtn);
  tabbar.appendChild(dropBtn);

  const screen = document.createElement("div");
  screen.className = "ps-screen";

  const log = document.createElement("div");
  log.className = "ps-log";
  log.textContent =
    "Windows PowerShell 5.1\n" +
    "Copyright (C) Microsoft Corporation. All rights reserved.\n\n";

  const row = document.createElement("div");
  row.className = "ps-row";
  const prompt = document.createElement("span");
  prompt.className = "ps-prompt";
  prompt.textContent = "PS C:\\WINDOWS\\system32>";
  const input = document.createElement("input");
  input.className = "ps-input";
  input.autocomplete = "off";
  input.spellcheck = false;

  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const cmd = input.value.trim();
    input.value = "";
    log.textContent += prompt.textContent + " " + cmd + "\n";
    const lower = cmd.toLowerCase();
    if (lower === "help" || lower === "get-help") {
      log.textContent += "Commands: help, $PSVersionTable, winver, whoami, hostname, date, cls\n\n";
    } else if (lower === "$psversiontable") {
      log.textContent +=
        "Name                           Value\n" +
        "----                           -----\n" +
        "PSVersion                      5.1.19041.5007\n" +
        "PSEdition                      Desktop\n\n";
    } else if (lower === "winver") {
      log.textContent += "Windows 10 Enterprise LTSC 21H2 (OS Build 19044)\n\n";
    } else if (lower === "whoami") {
      log.textContent += state.host.toLowerCase() + "\\" + state.user + "\n\n";
    } else if (lower === "hostname") {
      log.textContent += state.host + "\n\n";
    } else if (lower === "date" || lower === "get-date") {
      log.textContent += new Date().toString() + "\n\n";
    } else if (lower === "cls" || lower === "clear") {
      log.textContent = "";
    } else if (cmd) {
      log.textContent +=
        cmd + " : The term '" + cmd + "' is not recognized as the name of a cmdlet.\n\n";
    }
    screen.scrollTop = screen.scrollHeight;
  });

  screen.addEventListener("click", () => input.focus());

  row.appendChild(prompt);
  row.appendChild(input);
  screen.appendChild(log);
  screen.appendChild(row);
  wrap.appendChild(tabbar);
  wrap.appendChild(screen);
  return wrap;
}


function buildNotepad() {
  const area = document.createElement("textarea");
  area.className = "note-box";
  area.value =
    localStorage.getItem(LTSC_NOTE_KEY) ??
    "Windows 10 Enterprise LTSC\nUser: " + state.user + "\nPC: " + state.host + "\n";
  area.addEventListener("input", () => {
    localStorage.setItem(LTSC_NOTE_KEY, area.value);
  });
  return area;
}

function buildSettings() {
  const wrap = document.createElement("div");
  const info = document.createElement("div");
  info.style.marginBottom = "12px";
  info.textContent = "Edition: Windows 10 Enterprise LTSC | PC: " + state.host + " | User: " + state.user;
  wrap.appendChild(info);

  const label = document.createElement("label");
  label.textContent = "Chế độ màu (Theme): ";
  const sel = document.createElement("select");
  [
    ["dark", "Dark Mode"],
    ["light", "Light Mode"],
  ].forEach(([val, txt]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = txt;
    sel.appendChild(opt);
  });
  sel.value = state.theme;
  sel.addEventListener("change", () => {
    state.theme = sel.value;
    saveState(state);
    applyTheme(sel.value);
  });
  wrap.appendChild(label);
  wrap.appendChild(sel);
  return wrap;
}

function bootDesktop(nextState) {
  state = nextState;
  setupScreen.classList.remove("active");
  desktopScreen.classList.add("active");
  applyTheme(state.theme);
  document.getElementById("w10-start-user").textContent = state.user;

  openWins.forEach((rec) => {
    rec.el.remove();
    rec.tbBtn.remove();
  });
  openWins.clear();
  openApp("explorer");
}

document.getElementById("w10-install").addEventListener("click", () => {
  const btn = document.getElementById("w10-install");
  const bar = document.getElementById("w10-bar");
  const status = document.getElementById("w10-status");
  const nextState = {
    user: document.getElementById("w10-user").value.trim() || "Bao Long",
    host: document.getElementById("w10-host").value.trim().toUpperCase() || "DESKTOP-LTSC21H2",
    theme: document.getElementById("w10-theme").value,
};
btn.disabled = true;
const steps = [
"Đang sao chép tập tin Windows 10 LTSC...",
"Đang cài đặt tính năng và driver...",
"Đang chuẩn bị tài khoản " + nextState.user + "...",
];
let idx = 0;
function updateTrayDateTime() {
  const now = new Date();
  const clockEl = document.getElementById("w10-clock");
  const dateEl = document.getElementById("w10-date");
  if (clockEl) {
    clockEl.textContent = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
}

updateTrayDateTime();
setInterval(updateTrayDateTime, 1000);

status.textContent = steps[idx];
idx += 1;
bar.style.width = Math.round((idx / steps.length) * 100) + "%";
}, 280);
;
startBtn.addEventListener("click", (e) => {
e.stopPropagation();
startMenu.hidden = !startMenu.hidden;
});
document.addEventListener("click", (e) => {
if (!startMenu.hidden && !e.target.closest("#w10-start-menu") && !e.target.closest("#w10-start-btn")) {
startMenu.hidden = true;
}
});
document.querySelectorAll("[data-open]").forEach((btn) => {
btn.addEventListener("click", () => openApp(btn.dataset.open));
});
document.getElementById("w10-rerun").addEventListener("click", () => {
localStorage.removeItem(LTSC_KEY);
localStorage.removeItem(LTSC_NOTE_KEY);
startMenu.hidden = true;
desktopScreen.classList.remove("active");
setupScreen.classList.add("active");
});
setInterval(() => {
document.getElementById("w10-clock").textContent = new Date().toLocaleTimeString("vi-VN", {
hour: "2-digit",
minute: "2-digit",
});
}, 1000);
const saved = loadState();
if (saved) {
bootDesktop(saved);
}
const searchMenu = document.getElementById("w10-search-menu");
const searchInput = document.getElementById("w10-search-input");
const searchHome = document.getElementById("w10-search-home");
const searchResults = document.getElementById("w10-search-results");
let activeSearchTab = "all";

const searchCatalog = [
  { label: "This PC", badge: "PC", type: "apps", app: "explorer" },
  { label: "File Explorer", badge: "FE", type: "apps", app: "explorer" },
  { label: "Windows PowerShell", badge: "PS", type: "apps", app: "terminal" },
  { label: "Notepad", badge: "NP", type: "apps", app: "notepad" },
  { label: "Settings", badge: "ST", type: "apps", app: "settings" },
  { label: "notes.txt", badge: "DOC", type: "docs", app: "notepad" },
  { label: "winver", badge: "CMD", type: "apps", app: "terminal" },
];

const trendingTerms = [
  "winver",
  "PowerShell",
  "notes.txt",
  "Settings",
  "File Explorer",
];
const SVG_NS = "http://w3.org";

function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function createSearchIcon(badgeKey, size) {
  const svg = svgEl("svg", {
    viewBox: "0 0 48 48",
    width: size,
    height: size,
    class: "sm-svg-icon",
    "aria-hidden": "true",
  });

  if (badgeKey === "PC") {
    svg.appendChild(svgEl("rect", { x: 6, y: 8, width: 36, height: 24, rx: 2, fill: "#1e88e5", stroke: "#d8f0ff", "stroke-width": 2 }));
    svg.appendChild(svgEl("rect", { x: 10, y: 12, width: 28, height: 16, fill: "#64b5f6" }));
    svg.appendChild(svgEl("rect", { x: 18, y: 32, width: 12, height: 4, fill: "#cfd8dc" }));
    svg.appendChild(svgEl("rect", { x: 13, y: 36, width: 22, height: 3, rx: 1, fill: "#90a4ae" }));
  } else if (badgeKey === "FE") {
    svg.appendChild(svgEl("path", { d: "M6 12h14l4 4h18v22H6z", fill: "#f4b400", stroke: "#ffe082", "stroke-width": 1.8 }));
    svg.appendChild(svgEl("rect", { x: 6, y: 18, width: 36, height: 20, rx: 1.5, fill: "#ffd54f" }));
    svg.appendChild(svgEl("rect", { x: 15, y: 26, width: 18, height: 12, fill: "#1e88e5" }));
  } else if (badgeKey === "PS" || badgeKey === "CMD") {
    svg.appendChild(svgEl("rect", { x: 6, y: 9, width: 36, height: 30, rx: 2, fill: badgeKey === "PS" ? "#012456" : "#1f1f1f", stroke: badgeKey === "PS" ? "#7fb3ff" : "#9e9e9e", "stroke-width": 2 }));
    svg.appendChild(svgEl("path", { d: "M14 19l8 5-8 5", fill: "none", stroke: "#ffffff", "stroke-width": 2.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    svg.appendChild(svgEl("line", { x1: 25, y1: 29, x2: 34, y2: 29, stroke: "#ffffff", "stroke-width": 2.8, "stroke-linecap": "round" }));
  } else if (badgeKey === "NP" || badgeKey === "DOC") {
    svg.appendChild(svgEl("rect", { x: 10, y: 7, width: 28, height: 34, rx: 2, fill: "#f5f9ff", stroke: "#90a4ae", "stroke-width": 2 }));
    svg.appendChild(svgEl("rect", { x: 10, y: 7, width: 28, height: 7, fill: badgeKey === "NP" ? "#29b6f6" : "#42a5f5" }));
    svg.appendChild(svgEl("line", { x1: 15, y1: 21, x2: 33, y2: 21, stroke: "#607d8b", "stroke-width": 2 }));
    svg.appendChild(svgEl("line", { x1: 15, y1: 27, x2: 33, y2: 27, stroke: "#607d8b", "stroke-width": 2 }));
    svg.appendChild(svgEl("line", { x1: 15, y1: 33, x2: 27, y2: 33, stroke: "#607d8b", "stroke-width": 2 }));
  } else {
    svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 14, fill: "none", stroke: "#90caf9", "stroke-width": 6, "stroke-dasharray": "6 5" }));
    svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 9, fill: "#1565c0", stroke: "#e3f2fd", "stroke-width": 2.5 }));
    svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 3.5, fill: "#e3f2fd" }));
  }
  return svg;
}

function renderSearchStatic() {
  const recentWrap = document.getElementById("w10-search-recent");
  recentWrap.textContent = "";
  searchCatalog.slice(0, 6).forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sm-recent-item";
    const badge = createSearchIcon(item.badge, 22);
    const text = document.createElement("span");
    text.textContent = item.label;
    btn.appendChild(badge);
    btn.appendChild(text);
    btn.addEventListener("click", () => {
      searchMenu.hidden = true;
      openApp(item.app);
    });
    recentWrap.appendChild(btn);
  });

  const topWrap = document.getElementById("w10-search-topapps");
  topWrap.textContent = "";
  searchCatalog.slice(0, 6).forEach((item) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "sm-app-tile";
    const badge = document.createElement("span");
    badge.className = "sm-recent-badge";
    badge.textContent = item.badge;
    const text = document.createElement("span");
    text.textContent = item.label;
    tile.appendChild(badge);
    tile.appendChild(text);
    tile.addEventListener("click", () => {
      searchMenu.hidden = true;
      openApp(item.app);
    });
    topWrap.appendChild(tile);
  });

  const trendWrap = document.getElementById("w10-search-trending");
  trendWrap.textContent = "";
  trendingTerms.forEach((term) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "sm-chip";
    chip.textContent = term;
    chip.addEventListener("click", () => {
      searchInput.value = term;
      renderSearchFilter();
      searchInput.focus();
    });
    trendWrap.appendChild(chip);
  });
}

function renderSearchFilter() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q && activeSearchTab === "all") {
    searchHome.hidden = false;
    searchResults.hidden = true;
    return;
  }

  searchHome.hidden = true;
  searchResults.hidden = false;
  searchResults.textContent = "";

  const matches = searchCatalog.filter((item) => {
    const tabOk = activeSearchTab === "all" || activeSearchTab === "more" || item.type === activeSearchTab;
    const queryOk = !q || item.label.toLowerCase().includes(q);
    return tabOk && queryOk;
  });

  if (matches.length === 0) {
    const empty = document.createElement("div");
    empty.style.padding = "10px 6px";
    empty.style.opacity = "0.75";
    empty.textContent = "Không tìm thấy kết quả cho: " + searchInput.value;
    searchResults.appendChild(empty);
    return;
  }

  matches.forEach((item) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "sm-recent-item";
    const badge = document.createElement("span");
    badge.className = "sm-recent-badge";
    badge.textContent = item.badge;
    const text = document.createElement("span");
    text.textContent = item.label;
    row.appendChild(badge);
    row.appendChild(text);
    row.addEventListener("click", () => {
      searchMenu.hidden = true;
      openApp(item.app);
    });
    searchResults.appendChild(row);
  });
}

renderSearchStatic();

searchInput.addEventListener("focus", () => {
  startMenu.hidden = true;
  searchMenu.hidden = false;
  renderSearchFilter();
});

searchInput.addEventListener("input", () => {
  searchMenu.hidden = false;
  renderSearchFilter();
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const first = searchResults.querySelector(".sm-recent-item");
    if (first && !searchResults.hidden) first.click();
  } else if (e.key === "Escape") {
    searchMenu.hidden = true;
  }
});

document.getElementById("w10-search-close").addEventListener("click", () => {
  searchMenu.hidden = true;
});

document.getElementById("w10-promo-try").addEventListener("click", () => {
  searchMenu.hidden = true;
  openApp("terminal");
});

document.querySelectorAll(".sm-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".sm-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeSearchTab = tab.dataset.stab;
    renderSearchFilter();
  });
});

startBtn.addEventListener("click", () => {
  searchMenu.hidden = true;
});

document.addEventListener("click", (e) => {
  if (
    !searchMenu.hidden &&
    !e.target.closest("#w10-search-menu") &&
    !e.target.closest("#w10-search-input")
  ) {
    searchMenu.hidden = true;
  }
});
(function syncTrayDate() {
  const dateEl = document.getElementById("w10-date");
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
  setTimeout(syncTrayDate, 1000);
})();
(function setupQuickPanel() {
  const panel = document.getElementById("w10-quick-panel");
  const wifiBtn = document.getElementById("w10-net");
  if (!panel || !wifiBtn) return;

  wifiBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (typeof startMenu !== "undefined" && startMenu) startMenu.hidden = true;
    if (typeof searchMenu !== "undefined" && searchMenu) searchMenu.hidden = true;
    panel.hidden = !panel.hidden;
  });

  panel.querySelectorAll(".qp-split .qp-main").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = btn.closest(".qp-split");
      box.classList.toggle("active");
      if (box.dataset.qp === "wifi") {
        const lbl = document.getElementById("qp-wifi-label");
        if (lbl) lbl.textContent = box.classList.contains("active") ? "MindX Space" : "Đã tắt";
      }
    });
  });

  panel.querySelectorAll(".qp-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      tile.classList.toggle("active");
    });
  });

  const bright = document.getElementById("qp-bright");
  if (bright) {
    bright.addEventListener("input", () => {
      desktopScreen.style.filter = "brightness(" + bright.value + "%)";
    });
  }

  document.addEventListener("click", (e) => {
    if (!panel.hidden && !e.target.closest("#w10-quick-panel") && !e.target.closest("#w10-net")) {
      panel.hidden = true;
    }
  });
})();
(function setupQuickSubpages() {
  const panel = document.getElementById("w10-quick-panel");
  if (!panel) return;

  const mainChildren = Array.from(panel.children);
  const subHost = document.createElement("div");
  subHost.className = "qp-subview";
  subHost.hidden = true;
  panel.appendChild(subHost);

  const subState = {
    wifiOn: true,
    wifiActive: "MindX Space",
    wifiList: [
      "MindX Space",
      "#VITA CAFE WIFI",
      "Becamex",
      "DaLatHouse Becamex_5G",
    ],
    btOn: true,
    btConnected: "",
    btPaired: ["Thiet bi ca nhan"],
    btNearby: ["RXIEN7C5L0ADUG7", "GoogleTV1088", "p3"],
    access: {
      magnifier: false,
      narrator: false,
      colorFilter: false,
      captions: false,
    },
    vpnConnected: false,
    audioDevice: "Speakers (Realtek(R) Audio)",
    audioDevices: [
      "FxSound Speakers (FxSound Audio Enhancer)",
      "Speakers (Realtek(R) Audio)",
    ],
    spatialMode: "Dolby Atmos for Speakers",
    spatialModes: [
      "Tắt",
      "Dolby Atmos for Speakers",
      "Windows Sonic cho tai nghe",
    ],
  };

  function showMainView() {
    subHost.hidden = true;
    mainChildren.forEach((el) => {
      el.hidden = false;
    });
  }

  function makeSwitch(isOn, onToggle) {
    const sw = document.createElement("button");
    sw.type = "button";
    sw.className = "qp-switch" + (isOn ? " on" : "");
    sw.addEventListener("click", (e) => {
      e.stopPropagation();
      onToggle();
    });
    return sw;
  }

  function renderSubpage(page) {
    mainChildren.forEach((el) => {
      el.hidden = true;
    });
    subHost.hidden = false;
    subHost.textContent = "";

    const head = document.createElement("div");
    head.className = "qp-sub-head";
    const back = document.createElement("button");
    back.type = "button";
    back.className = "qp-back";
    back.textContent = "←";
    back.addEventListener("click", showMainView);

    const title = document.createElement("span");
    title.className = "qp-sub-title";
    const titles = {
      wifi: "Wi-Fi",
      bt: "Bluetooth",
      access: "Khả năng tiếp cận",
      vpn: "VPN",
      audio: "Đầu ra âm thanh",
    };
    title.textContent = titles[page] || "";
    head.appendChild(back);
    head.appendChild(title);

    if (page === "wifi") {
      head.appendChild(
        makeSwitch(subState.wifiOn, () => {
          subState.wifiOn = !subState.wifiOn;
          const box = panel.querySelector('.qp-split[data-qp="wifi"]');
          const lbl = document.getElementById("qp-wifi-label");
          if (box) box.classList.toggle("active", subState.wifiOn);
          if (lbl) lbl.textContent = subState.wifiOn ? (subState.wifiActive || "Đã bật") : "Đã tắt";
          renderSubpage("wifi");
        })
      );
    } else if (page === "bt") {
      head.appendChild(
        makeSwitch(subState.btOn, () => {
          subState.btOn = !subState.btOn;
          const box = panel.querySelector('.qp-split[data-qp="bt"]');
          const lbl = document.getElementById("qp-bt-label");
          if (box) box.classList.toggle("active", subState.btOn);
          if (lbl) lbl.textContent = subState.btOn ? (subState.btConnected || "Chưa được kết nối") : "Đã tắt";
          renderSubpage("bt");
        })
      );
    }

    const body = document.createElement("div");
    body.className = "qp-sub-body";

    if (page === "wifi") {
      if (!subState.wifiOn) {
        const off = document.createElement("div");
        off.className = "qp-row-sub";
        off.textContent = "Wi-Fi đang tắt. Gạt công tắc góc trên để quét mạng.";
        body.appendChild(off);
      } else {
        subState.wifiList.forEach((ssid) => {
          const isConn = subState.wifiActive === ssid;
          const card = document.createElement("div");
          card.className = "qp-row-card" + (isConn ? " selected" : "");
          const name = document.createElement("div");
          name.className = "qp-row-name";
          name.textContent = ssid;
          card.appendChild(name);

          if (isConn) {
            const sub = document.createElement("div");
            sub.className = "qp-row-sub";
            sub.textContent = "Đã kết nối, bảo mật";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "qp-action-btn";
            btn.textContent = "Ngắt kết nối";
            btn.addEventListener("click", (e) => {
              e.stopPropagation();
              subState.wifiActive = "";
              const lbl = document.getElementById("qp-wifi-label");
              if (lbl) lbl.textContent = "Chưa kết nối";
              renderSubpage("wifi");
            });
            card.appendChild(sub);
            card.appendChild(btn);
          } else {
            card.addEventListener("click", () => {
              subState.wifiActive = ssid;
              const lbl = document.getElementById("qp-wifi-label");
              if (lbl) lbl.textContent = ssid;
              renderSubpage("wifi");
            });
          }
          body.appendChild(card);
        });
      }
    } else if (page === "bt") {
      const s1 = document.createElement("div");
      s1.className = "qp-sec-title";
      s1.textContent = "Thiết bị của bạn";
      body.appendChild(s1);

      subState.btPaired.forEach((dev) => {
        const isConn = subState.btConnected === dev;
        const card = document.createElement("div");
        card.className = "qp-row-card" + (isConn ? " selected" : "");
        const name = document.createElement("div");
        name.className = "qp-row-name";
        name.textContent = dev;
        const sub = document.createElement("div");
        sub.className = "qp-row-sub";
        sub.textContent = isConn ? "Đã kết nối" : "Không được kết nối";
        card.appendChild(name);
        card.appendChild(sub);
        card.addEventListener("click", () => {
          subState.btConnected = isConn ? "" : dev;
          const lbl = document.getElementById("qp-bt-label");
          if (lbl) lbl.textContent = subState.btConnected || "Chưa được kết nối";
          renderSubpage("bt");
        });
        body.appendChild(card);
      });

      const s2 = document.createElement("div");
      s2.className = "qp-sec-title";
      s2.textContent = "Thiết bị mới";
      body.appendChild(s2);

      subState.btNearby.forEach((dev) => {
        const card = document.createElement("div");
        card.className = "qp-row-card" + (subState.btConnected === dev ? " selected" : "");
        const name = document.createElement("div");
        name.className = "qp-row-name";
        name.textContent = dev;
        card.appendChild(name);
        card.addEventListener("click", () => {
          subState.btConnected = dev;
          const lbl = document.getElementById("qp-bt-label");
          if (lbl) lbl.textContent = dev;
          renderSubpage("bt");
        });
        body.appendChild(card);
      });
    } else if (page === "access") {
      const groups = [
        {
          heading: "Tầm nhìn",
          rows: [
            { key: "magnifier", name: "Kính lúp", desc: "Xem từ và hình ảnh rõ hơn" },
            { key: "narrator", name: "Trình tường thuật", desc: "Bộ đọc màn hình tích hợp sẵn của bạn" },
            { key: "colorFilter", name: "Bộ lọc màu", desc: "Dễ dàng phân biệt màu sắc" },
          ],
        },
        {
          heading: "Nghe",
          rows: [
            { key: "captions", name: "Chú thích trực tiếp", desc: "Chép lời âm thanh theo thời gian thực" },
          ],
        },
      ];
      groups.forEach((grp) => {
        const h = document.createElement("div");
        h.className = "qp-sec-title";
        h.textContent = grp.heading;
        body.appendChild(h);
        grp.rows.forEach((r) => {
          const on = subState.access[r.key];
          const card = document.createElement("div");
          card.className = "qp-row-card";
          const top = document.createElement("div");
          top.className = "qp-row-top";
          const textBox = document.createElement("div");
          const nm = document.createElement("div");
          nm.className = "qp-row-name";
          nm.textContent = r.name;
          const ds = document.createElement("div");
          ds.className = "qp-row-sub";
          ds.textContent = r.desc;
          textBox.appendChild(nm);
          textBox.appendChild(ds);

          const right = document.createElement("div");
          right.className = "qp-toggle-line";
          const st = document.createElement("span");
          st.textContent = on ? "Bật" : "Tắt";
          right.appendChild(st);
          right.appendChild(
            makeSwitch(on, () => {
              subState.access[r.key] = !subState.access[r.key];
              if (r.key === "colorFilter") {
                desktopScreen.style.filter = subState.access.colorFilter ? "grayscale(1)" : "";
              }
              renderSubpage("access");
            })
          );
          top.appendChild(textBox);
          top.appendChild(right);
          card.appendChild(top);
          body.appendChild(card);
        });
      });
    } else if (page === "vpn") {
      const card = document.createElement("div");
      card.className = "qp-row-card selected";
      const nm = document.createElement("div");
      nm.className = "qp-row-name";
      nm.textContent = "VPN Nhat Ban";
      card.appendChild(nm);
      if (subState.vpnConnected) {
        const sub = document.createElement("div");
        sub.className = "qp-row-sub";
        sub.textContent = "Đã kết nối";
        card.appendChild(sub);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qp-action-btn" + (subState.vpnConnected ? "" : " primary");
      btn.textContent = subState.vpnConnected ? "Ngắt kết nối" : "Kết nối";
      btn.addEventListener("click", () => {
        subState.vpnConnected = !subState.vpnConnected;
const box = panel.querySelector('.qp-split[data-qp="vpn"]');
if (box) box.classList.toggle("active", subState.vpnConnected);
renderSubpage("vpn");
});
card.appendChild(btn);
body.appendChild(card);
} else if (page === "audio") {
const s1 = document.createElement("div");
s1.className = "qp-sec-title";
s1.textContent = "Thiết bị đầu ra";
body.appendChild(s1);
subState.audioDevices.forEach((dev) => {
const card = document.createElement("div");
card.className = "qp-row-card" + (subState.audioDevice === dev ? " selected" : "");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = dev;
card.appendChild(nm);
card.addEventListener("click", () => {
subState.audioDevice = dev;
renderSubpage("audio");
});
body.appendChild(card);
});
const s2 = document.createElement("div");
s2.className = "qp-sec-title";
s2.textContent = "Âm thanh không gian";
body.appendChild(s2);
subState.spatialModes.forEach((mode) => {
const card = document.createElement("div");
card.className = "qp-row-card" + (subState.spatialMode === mode ? " selected" : "");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = mode;
card.appendChild(nm);
card.addEventListener("click", () => {
subState.spatialMode = mode;
renderSubpage("audio");
});
body.appendChild(card);
});
}
const footLabels = {
wifi: "Thêm cài đặt Wi-Fi",
bt: "Thêm cài đặt Bluetooth",
access: "Thêm cài đặt trợ năng",
vpn: "Cài đặt VPN khác",
audio: "Thêm cài đặt âm lượng",
};
const foot = document.createElement("div");
foot.className = "qp-sub-foot";
foot.textContent = footLabels[page] || "Cài đặt";
foot.addEventListener("click", () => {
panel.hidden = true;
showMainView();
openApp("settings");
});
subHost.appendChild(head);
subHost.appendChild(body);
subHost.appendChild(foot);
}
["wifi", "bt", "vpn"].forEach((key) => {
const arrow = panel.querySelector('.qp-split[data-qp="' + key + '"] .qp-arrow');
if (arrow) {
arrow.addEventListener("click", (e) => {
e.stopPropagation();
renderSubpage(key);
});
}
});
const accessTile = panel.querySelector('.qp-tile[data-qp="access"]');
if (accessTile) {
accessTile.addEventListener(
"click",
(e) => {
e.stopImmediatePropagation();
renderSubpage("access");
},
true
);
}
const audioArrow = document.getElementById("qp-audio-arrow");
if (audioArrow) {
audioArrow.addEventListener("click", (e) => {
e.stopPropagation();
renderSubpage("audio");
});
}
const wifiTrayBtn = document.getElementById("w10-net");
if (wifiTrayBtn) {
wifiTrayBtn.addEventListener("click", showMainView);
}
})();


