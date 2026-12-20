const STATE_KEY = "win11_26h2_state_v1";
const NOTE_KEY = "win11_26h2_note_v1";
const SVG_NS = "http://www.w3.org/2000/svg";

const setupScreen = document.getElementById("w11-setup");
const desktopScreen = document.getElementById("w11-desktop");
const workspace = document.getElementById("w11-workspace");
const taskList = document.getElementById("w11-task-list");
const startMenu = document.getElementById("w11-start-menu");
const searchMenu = document.getElementById("w11-search-menu");
const quickPanel = document.getElementById("w11-quick-panel");
const startBtn = document.getElementById("w11-start-btn");
const searchInput = document.getElementById("w11-search-input");
const quickTrigger = document.getElementById("w11-quick-trigger");

let state = null;
let zCounter = 20;
const openWins = new Map();

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveState(next) {
  localStorage.setItem(STATE_KEY, JSON.stringify(next));
}

function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function createAppIcon(kind, size) {
  const svg = svgEl("svg", {
    viewBox: "0 0 48 48",
    width: size,
    height: size,
    class: "svg-ico",
    "aria-hidden": "true",
  });

  if (kind === "PC") {
    svg.appendChild(svgEl("rect", { x: 6, y: 8, width: 36, height: 24, rx: 2, fill: "#1e88e5", stroke: "#d8f0ff", "stroke-width": 2 }));
    svg.appendChild(svgEl("rect", { x: 10, y: 12, width: 28, height: 16, fill: "#64b5f6" }));
    svg.appendChild(svgEl("rect", { x: 18, y: 32, width: 12, height: 4, fill: "#cfd8dc" }));
    svg.appendChild(svgEl("rect", { x: 13, y: 36, width: 22, height: 3, rx: 1, fill: "#90a4ae" }));
  } else if (kind === "FE") {
    svg.appendChild(svgEl("path", { d: "M6 12h14l4 4h18v22H6z", fill: "#f4b400", stroke: "#ffe082", "stroke-width": 1.6 }));
    svg.appendChild(svgEl("rect", { x: 6, y: 18, width: 36, height: 20, rx: 2, fill: "#ffd54f" }));
    svg.appendChild(svgEl("rect", { x: 16, y: 26, width: 16, height: 12, fill: "#1e88e5" }));
  } else if (kind === "PS") {
    svg.appendChild(svgEl("rect", { x: 6, y: 9, width: 36, height: 30, rx: 3, fill: "#012456", stroke: "#7fb3ff", "stroke-width": 2 }));
    svg.appendChild(svgEl("path", { d: "M14 19l8 5-8 5", fill: "none", stroke: "#ffffff", "stroke-width": 2.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    svg.appendChild(svgEl("line", { x1: 25, y1: 29, x2: 34, y2: 29, stroke: "#ffffff", "stroke-width": 2.8, "stroke-linecap": "round" }));
  } else if (kind === "NP" || kind === "DOC") {
    svg.appendChild(svgEl("rect", { x: 10, y: 7, width: 28, height: 34, rx: 2.5, fill: "#f5f9ff", stroke: "#90a4ae", "stroke-width": 2 }));
    svg.appendChild(svgEl("rect", { x: 10, y: 7, width: 28, height: 7, fill: "#29b6f6" }));
    svg.appendChild(svgEl("line", { x1: 15, y1: 21, x2: 33, y2: 21, stroke: "#607d8b", "stroke-width": 2 }));
    svg.appendChild(svgEl("line", { x1: 15, y1: 27, x2: 33, y2: 27, stroke: "#607d8b", "stroke-width": 2 }));
    svg.appendChild(svgEl("line", { x1: 15, y1: 33, x2: 27, y2: 33, stroke: "#607d8b", "stroke-width": 2 }));
  } else if (kind === "EDGE") {
    svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 17, fill: "#0c64b8" }));
    svg.appendChild(svgEl("path", { d: "M11 24.5a13 13 0 0 1 25.4-3.6c-1.3 5.2-6.1 8.4-11.5 8.4-4 0-7.2-2-7.2-4.8 0-2.3 1.9-4 4.5-4 2.1 0 3.7 1.1 4.1 2.8 3.5-.6 6-3.2 6-6.5A13.5 13.5 0 0 0 11 24.5Z", fill: "#32d2b4" }));
  } else if (kind === "STORE") {
    svg.appendChild(svgEl("path", { d: "M17 15v-3a7 7 0 0 1 14 0v3", fill: "none", stroke: "#cfd8dc", "stroke-width": 2.8 }));
    svg.appendChild(svgEl("rect", { x: 8, y: 15, width: 32, height: 25, rx: 3, fill: "#f3f4f6" }));
    svg.appendChild(svgEl("rect", { x: 17, y: 22, width: 6, height: 6, fill: "#f25022" }));
    svg.appendChild(svgEl("rect", { x: 25, y: 22, width: 6, height: 6, fill: "#7fba00" }));
    svg.appendChild(svgEl("rect", { x: 17, y: 30, width: 6, height: 6, fill: "#00a4ef" }));
    svg.appendChild(svgEl("rect", { x: 25, y: 30, width: 6, height: 6, fill: "#ffb900" }));
  } else {
    svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 14, fill: "none", stroke: "#90caf9", "stroke-width": 6, "stroke-dasharray": "6 5" }));
    svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 9, fill: "#1565c0", stroke: "#e3f2fd", "stroke-width": 2.5 }));
    svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 3.5, fill: "#e3f2fd" }));
  }
  return svg;
}

document.querySelectorAll(".d-ico-slot").forEach((slot) => {
  const kind = slot.dataset.svg || "PC";
  const size = Number(slot.dataset.size || 38);
  slot.appendChild(createAppIcon(kind, size));
});

function closeAllFlyouts() {
  startMenu.hidden = true;
  searchMenu.hidden = true;
  quickPanel.hidden = true;
}

function applyTheme(theme) {
  desktopScreen.classList.remove("theme-dark", "theme-light");
  desktopScreen.classList.add(theme === "light" ? "theme-light" : "theme-dark");
}

function focusWin(id) {
  openWins.forEach((rec, key) => {
    rec.tbChip.classList.toggle("active", key === id && !rec.minimized);
  });
  const target = openWins.get(id);
  if (target) {
    zCounter += 1;
    target.el.style.zIndex = String(zCounter);
  }
}

function openApp(id) {
  closeAllFlyouts();
  if (openWins.has(id)) {
    const existing = openWins.get(id);
    existing.minimized = false;
    existing.el.style.display = "flex";
    focusWin(id);
    return;
  }

  const defs = {
    explorer: { title: "File Explorer", left: 130, top: 36, width: 490, height: 310, build: buildExplorer },
    terminal: { title: "Windows PowerShell", left: 210, top: 72, width: 580, height: 350, build: buildPowerShell },
    notepad: { title: "Notepad - notes.txt", left: 270, top: 108, width: 440, height: 290, build: buildNotepad },
    settings: { title: "Settings", left: 180, top: 68, width: 440, height: 280, build: buildSettings },
    edge: { title: "Microsoft Edge", left: 230, top: 54, width: 520, height: 310, build: buildEdge },
    store: { title: "Microsoft Store", left: 250, top: 82, width: 480, height: 300, build: buildStore },
  };
  const cfg = defs[id];
  if (!cfg) return;

  const win = document.createElement("section");
  win.className = "w11-win";
  win.style.left = cfg.left + "px";
  win.style.top = cfg.top + "px";
  win.style.width = cfg.width + "px";
  win.style.height = cfg.height + "px";

  const titlebar = document.createElement("div");
  titlebar.className = "w11-titlebar";
  const titleText = document.createElement("span");
  titleText.textContent = cfg.title;

  const ctrls = document.createElement("div");
  ctrls.className = "w11-controls";

  const minBtn = document.createElement("button");
  minBtn.type = "button";
  minBtn.className = "w11-ctrl";
  minBtn.textContent = "_";
  minBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const rec = openWins.get(id);
    if (!rec) return;
    rec.minimized = true;
    win.style.display = "none";
    rec.tbChip.classList.remove("active");
  });

  const maxBtn = document.createElement("button");
  maxBtn.type = "button";
  maxBtn.className = "w11-ctrl";
  maxBtn.textContent = "[]";
  let prevRect = null;
  maxBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!prevRect) {
      prevRect = {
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
      win.style.left = prevRect.left;
      win.style.top = prevRect.top;
      win.style.width = prevRect.width;
      win.style.height = prevRect.height;
      prevRect = null;
    }
    focusWin(id);
  });

  const clsBtn = document.createElement("button");
  clsBtn.type = "button";
  clsBtn.className = "w11-ctrl close";
  clsBtn.textContent = "X";
  clsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const rec = openWins.get(id);
    if (rec) rec.tbChip.remove();
    win.remove();
    openWins.delete(id);
  });

  ctrls.appendChild(minBtn);
  ctrls.appendChild(maxBtn);
  ctrls.appendChild(clsBtn);
  titlebar.appendChild(titleText);
  titlebar.appendChild(ctrls);

  const body = document.createElement("div");
  body.className = "w11-body";
  body.appendChild(cfg.build());

  win.appendChild(titlebar);
  win.appendChild(body);
  workspace.appendChild(win);

  const tbChip = document.createElement("button");
  tbChip.type = "button";
  tbChip.className = "tb-open-chip active";
  tbChip.textContent = cfg.title;
  tbChip.addEventListener("click", () => {
    const rec = openWins.get(id);
    if (!rec) return;
    if (rec.minimized) {
      rec.minimized = false;
      win.style.display = "flex";
      focusWin(id);
    } else {
      rec.minimized = true;
      win.style.display = "none";
      tbChip.classList.remove("active");
    }
  });
  taskList.appendChild(tbChip);

  win.addEventListener("pointerdown", () => focusWin(id));

  let drag = null;
  titlebar.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || prevRect) return;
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

  openWins.set(id, { el: win, tbChip, minimized: false });
  focusWin(id);
}

function buildExplorer() {
const wrap = document.createElement("div");
const head = document.createElement("div");
head.textContent = "This PC — " + state.host + " (Windows 11 Pro 26H2)";
wrap.appendChild(head);
const grid = document.createElement("div");
grid.className = "exp-grid";
[
{ name: "Local Disk (C:)", app: "terminal" },
{ name: "Documents", app: "notepad" },
{ name: "notes.txt", app: "notepad" },
{ name: "System Settings", app: "settings" },
].forEach((item) => {
const b = document.createElement("button");
b.type = "button";
b.className = "exp-card";
b.textContent = item.name;
b.addEventListener("click", () => openApp(item.app));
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
const screenHost = document.createElement("div");
screenHost.style.flex = "1";
screenHost.style.minHeight = "0";
screenHost.style.display = "flex";
screenHost.style.flexDirection = "column";
const tabs = [];
function activateTab(tabObj) {
tabs.forEach((t) => {
const isMe = t === tabObj;
t.tabEl.classList.toggle("active", isMe);
t.paneEl.hidden = !isMe;
});
tabObj.inputEl.focus();
}
function addTab() {
const tabEl = document.createElement("div");
tabEl.className = "ps-tab";
const ico = document.createElement("span");
ico.className = "ps-tab-ico";
ico.textContent = ">_";
const label = document.createElement("span");
label.textContent = "Windows PowerShell 5.1";
const close = document.createElement("button");
close.type = "button";
close.className = "ps-tab-close";
close.textContent = "×";
tabEl.appendChild(ico);
tabEl.appendChild(label);
tabEl.appendChild(close);
const paneEl = document.createElement("div");
paneEl.className = "ps-screen";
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
const inputEl = document.createElement("input");
inputEl.className = "ps-input";
inputEl.autocomplete = "off";
inputEl.spellcheck = false;
inputEl.addEventListener("keydown", (e) => {
if (e.key !== "Enter") return;
const cmd = inputEl.value.trim();
inputEl.value = "";
log.textContent += prompt.textContent + " " + cmd + "\n";
const lower = cmd.toLowerCase();
if (lower === "help" || lower === "get-help") {
log.textContent += "Commands: help, $PSVersionTable, winver, whoami, hostname, date, cls\n\n";
} else if (lower === "$psversiontable") {
log.textContent +=
"Name                           Value\n" +
"----                           -----\n" +
"PSVersion                      5.1.28000.1\n" +
"PSEdition                      Desktop\n\n";
} else if (lower === "winver") {
log.textContent += "Windows 11 Pro 26H2 (OS Build 28000)\n\n";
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
paneEl.scrollTop = paneEl.scrollHeight;
});
paneEl.addEventListener("click", () => inputEl.focus());
row.appendChild(prompt);
row.appendChild(inputEl);
paneEl.appendChild(log);
paneEl.appendChild(row);
const tabObj = { tabEl, paneEl, inputEl };
tabs.push(tabObj);
tabEl.addEventListener("click", () => activateTab(tabObj));
close.addEventListener("click", (e) => {
e.stopPropagation();
if (tabs.length <= 1) return;
const idx = tabs.indexOf(tabObj);
if (idx !== -1) tabs.splice(idx, 1);
tabEl.remove();
paneEl.remove();
activateTab(tabs[tabs.length - 1]);
});
tabbar.insertBefore(tabEl, addBtn);
screenHost.appendChild(paneEl);
activateTab(tabObj);
}
const addBtn = document.createElement("button");
addBtn.type = "button";
addBtn.className = "ps-tab-add";
addBtn.textContent = "+";
addBtn.title = "Mở tab mới";
addBtn.addEventListener("click", addTab);
tabbar.appendChild(addBtn);
wrap.appendChild(tabbar);
wrap.appendChild(screenHost);
addTab();
return wrap;
}
function buildNotepad() {
const area = document.createElement("textarea");
area.className = "note-box";
area.value =
localStorage.getItem(NOTE_KEY) ??
"Windows 11 Pro 26H2 (Build 28000)\nUser: " + state.user + "\nDevice: " + state.host + "\n";
area.addEventListener("input", () => {
localStorage.setItem(NOTE_KEY, area.value);
});
return area;
}
function buildSettings() {
const wrap = document.createElement("div");
const info = document.createElement("div");
info.style.marginBottom = "12px";
info.textContent = "Windows 11 Pro 26H2 | Build 28000 | Device: " + state.host + " | User: " + state.user;
wrap.appendChild(info);
const label = document.createElement("label");
label.textContent = "Chế độ màu ứng dụng: ";
const sel = document.createElement("select");
[
["dark", "Dark"],
["light", "Light"],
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
function buildEdge() {
const wrap = document.createElement("div");
const p = document.createElement("p");
p.style.marginTop = "0";
p.textContent = "Microsoft Edge — Trình duyệt mặc định trên Windows 11 Pro 26H2 (chế độ offline).";
wrap.appendChild(p);
return wrap;
}
function buildStore() {
const wrap = document.createElement("div");
const p = document.createElement("p");
p.style.marginTop = "0";
p.textContent = "Microsoft Store — Hệ thống đang dùng bộ ứng dụng mặc định sạch.";
wrap.appendChild(p);
return wrap;
}
/* Populate Start Menu & Search */
const defaultCatalog = [
{ label: "File Explorer", kind: "FE", type: "apps", app: "explorer" },
{ label: "Microsoft Edge", kind: "EDGE", type: "web", app: "edge" },
{ label: "Microsoft Store", kind: "STORE", type: "apps", app: "store" },
{ label: "PowerShell", kind: "PS", type: "apps", app: "terminal" },
{ label: "Notepad", kind: "NP", type: "apps", app: "notepad" },
{ label: "Settings", kind: "ST", type: "apps", app: "settings" },
{ label: "This PC", kind: "PC", type: "apps", app: "explorer" },
{ label: "notes.txt", kind: "DOC", type: "docs", app: "notepad" },
];
function renderStartAndSearch() {
const pinnedGrid = document.getElementById("w11-pinned-grid");
pinnedGrid.textContent = "";
defaultCatalog.slice(0, 7).forEach((item) => {
const b = document.createElement("button");
b.type = "button";
b.className = "pinned-item";
b.appendChild(createAppIcon(item.kind, 32));
const nm = document.createElement("span");
nm.textContent = item.label;
b.appendChild(nm);
b.addEventListener("click", () => openApp(item.app));
pinnedGrid.appendChild(b);
});
const recGrid = document.getElementById("w11-rec-grid");
recGrid.textContent = "";
[
{ label: "notes.txt", kind: "DOC", app: "notepad" },
{ label: "Windows PowerShell 5.1", kind: "PS", app: "terminal" },
].forEach((item) => {
const b = document.createElement("button");
b.type = "button";
b.className = "rec-item";
b.appendChild(createAppIcon(item.kind, 24));
const nm = document.createElement("span");
nm.textContent = item.label;
b.appendChild(nm);
b.addEventListener("click", () => openApp(item.app));
recGrid.appendChild(b);
});
const recentWrap = document.getElementById("w11-search-recent");
recentWrap.textContent = "";
defaultCatalog.slice(0, 6).forEach((item) => {
const r = document.createElement("button");
r.type = "button";
r.className = "sm-row";
r.appendChild(createAppIcon(item.kind, 22));
const t = document.createElement("span");
t.textContent = item.label;
r.appendChild(t);
r.addEventListener("click", () => openApp(item.app));
recentWrap.appendChild(r);
});
const topWrap = document.getElementById("w11-search-topapps");
topWrap.textContent = "";
defaultCatalog.slice(0, 6).forEach((item) => {
const tile = document.createElement("button");
tile.type = "button";
tile.className = "sm-app-tile";
tile.appendChild(createAppIcon(item.kind, 30));
const t = document.createElement("span");
t.textContent = item.label;
tile.appendChild(t);
tile.addEventListener("click", () => openApp(item.app));
topWrap.appendChild(tile);
});
const trendWrap = document.getElementById("w11-search-trending");
trendWrap.textContent = "";
["winver", "PowerShell", "notes.txt", "Settings", "File Explorer"].forEach((term) => {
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
let activeSearchTab = "all";
const searchHome = document.getElementById("w11-search-home");
const searchResults = document.getElementById("w11-search-results");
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
const hits = defaultCatalog.filter((item) => {
const tabOk = activeSearchTab === "all" || activeSearchTab === "more" || item.type === activeSearchTab;
const qOk = !q || item.label.toLowerCase().includes(q);
return tabOk && qOk;
});
if (hits.length === 0) {
const empty = document.createElement("div");
empty.style.padding = "10px 6px";
empty.style.opacity = "0.75";
empty.textContent = "Không tìm thấy kết quả cho: " + searchInput.value;
searchResults.appendChild(empty);
return;
}
hits.forEach((item) => {
const row = document.createElement("button");
row.type = "button";
row.className = "sm-row";
row.appendChild(createAppIcon(item.kind, 22));
const t = document.createElement("span");
t.textContent = item.label;
row.appendChild(t);
row.addEventListener("click", () => openApp(item.app));
searchResults.appendChild(row);
});
}
/* Quick Settings + 5 Subpages */
(function setupQuickSettings() {
const mainChildren = Array.from(quickPanel.children);
const subHost = document.createElement("div");
subHost.className = "qp-subview";
subHost.hidden = true;
quickPanel.appendChild(subHost);
const qpState = {
wifiOn: true,
wifiActive: "MindX Space",
wifiList: ["MindX Space", "#VITA CAFE WIFI", "Becamex", "DaLatHouse Becamex_5G"],
btOn: true,
btConnected: "",
btPaired: ["Thiet bi ca nhan"],
btNearby: ["RXIEN7C5L0ADUG7", "GoogleTV1088", "p3"],
access: { magnifier: false, narrator: false, colorFilter: false, captions: false },
vpnConnected: false,
audioDevice: "Speakers (Realtek(R) Audio)",
audioDevices: ["FxSound Speakers (FxSound Audio Enhancer)", "Speakers (Realtek(R) Audio)"],
spatialMode: "Dolby Atmos for Speakers",
spatialModes: ["Tắt", "Dolby Atmos for Speakers", "Windows Sonic cho tai nghe"],
};
function showMain() {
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
function renderSub(page) {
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
back.addEventListener("click", showMain);
const title = document.createElement("span");
title.className = "qp-sub-title";
title.textContent = {
wifi: "Wi-Fi",
bt: "Bluetooth",
access: "Khả năng tiếp cận",
vpn: "VPN",
audio: "Đầu ra âm thanh",
}[page];
head.appendChild(back);
head.appendChild(title);
if (page === "wifi") {
head.appendChild(
makeSwitch(qpState.wifiOn, () => {
qpState.wifiOn = !qpState.wifiOn;
quickPanel.querySelector('.qp-split[data-qp="wifi"]').classList.toggle("active", qpState.wifiOn);
document.getElementById("qp-wifi-label").textContent = qpState.wifiOn
? qpState.wifiActive || "Đã bật"
: "Đã tắt";
renderSub("wifi");
})
);
} else if (page === "bt") {
head.appendChild(
makeSwitch(qpState.btOn, () => {
qpState.btOn = !qpState.btOn;
quickPanel.querySelector('.qp-split[data-qp="bt"]').classList.toggle("active", qpState.btOn);
document.getElementById("qp-bt-label").textContent = qpState.btOn
? qpState.btConnected || "Chưa được kết nối"
: "Đã tắt";
renderSub("bt");
})
);
}
const body = document.createElement("div");
body.className = "qp-sub-body";
if (page === "wifi") {
if (!qpState.wifiOn) {
const msg = document.createElement("div");
msg.className = "qp-row-sub";
msg.textContent = "Wi-Fi đang tắt. Gạt công tắc để quét mạng.";
body.appendChild(msg);
} else {
qpState.wifiList.forEach((ssid) => {
const isConn = qpState.wifiActive === ssid;
const card = document.createElement("div");
card.className = "qp-row-card" + (isConn ? " selected" : "");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = ssid;
card.appendChild(nm);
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
qpState.wifiActive = "";
document.getElementById("qp-wifi-label").textContent = "Chưa kết nối";
renderSub("wifi");
});
card.appendChild(sub);
card.appendChild(btn);
} else {
card.addEventListener("click", () => {
qpState.wifiActive = ssid;
document.getElementById("qp-wifi-label").textContent = ssid;
renderSub("wifi");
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
qpState.btPaired.forEach((dev) => {
const isConn = qpState.btConnected === dev;
const card = document.createElement("div");
card.className = "qp-row-card" + (isConn ? " selected" : "");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = dev;
const sub = document.createElement("div");
sub.className = "qp-row-sub";
sub.textContent = isConn ? "Đã kết nối" : "Không được kết nối";
card.appendChild(nm);
card.appendChild(sub);
card.addEventListener("click", () => {
qpState.btConnected = isConn ? "" : dev;
document.getElementById("qp-bt-label").textContent = qpState.btConnected || "Chưa được kết nối";
renderSub("bt");
});
body.appendChild(card);
});
const s2 = document.createElement("div");
s2.className = "qp-sec-title";
s2.textContent = "Thiết bị mới";
body.appendChild(s2);
qpState.btNearby.forEach((dev) => {
const card = document.createElement("div");
card.className = "qp-row-card" + (qpState.btConnected === dev ? " selected" : "");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = dev;
card.appendChild(nm);
card.addEventListener("click", () => {
qpState.btConnected = dev;
document.getElementById("qp-bt-label").textContent = dev;
renderSub("bt");
});
body.appendChild(card);
});
} else if (page === "access") {
[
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
].forEach((grp) => {
const h = document.createElement("div");
h.className = "qp-sec-title";
h.textContent = grp.heading;
body.appendChild(h);
grp.rows.forEach((r) => {
const on = qpState.access[r.key];
const card = document.createElement("div");
card.className = "qp-row-card";
const top = document.createElement("div");
top.className = "qp-row-top";
const txt = document.createElement("div");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = r.name;
const ds = document.createElement("div");
ds.className = "qp-row-sub";
ds.textContent = r.desc;
txt.appendChild(nm);
txt.appendChild(ds);
const right = document.createElement("div");
right.className = "qp-toggle-line";
const st = document.createElement("span");
st.textContent = on ? "Bật" : "Tắt";
right.appendChild(st);
right.appendChild(
makeSwitch(on, () => {
qpState.access[r.key] = !qpState.access[r.key];
desktopScreen.style.filter = qpState.access.colorFilter ? "grayscale(1)" : "";
renderSub("access");
})
);
top.appendChild(txt);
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
if (qpState.vpnConnected) {
const sub = document.createElement("div");
sub.className = "qp-row-sub";
sub.textContent = "Đã kết nối";
card.appendChild(sub);
}
const btn = document.createElement("button");
btn.type = "button";
btn.className = "qp-action-btn" + (qpState.vpnConnected ? "" : " primary");
btn.textContent = qpState.vpnConnected ? "Ngắt kết nối" : "Kết nối";
btn.addEventListener("click", () => {
qpState.vpnConnected = !qpState.vpnConnected;
quickPanel.querySelector('.qp-split[data-qp="vpn"]').classList.toggle("active", qpState.vpnConnected);
renderSub("vpn");
});
card.appendChild(btn);
body.appendChild(card);
} else if (page === "audio") {
const s1 = document.createElement("div");
s1.className = "qp-sec-title";
s1.textContent = "Thiết bị đầu ra";
body.appendChild(s1);
qpState.audioDevices.forEach((dev) => {
const card = document.createElement("div");
card.className = "qp-row-card" + (qpState.audioDevice === dev ? " selected" : "");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = dev;
card.appendChild(nm);
card.addEventListener("click", () => {
qpState.audioDevice = dev;
renderSub("audio");
});
body.appendChild(card);
});
const s2 = document.createElement("div");
s2.className = "qp-sec-title";
s2.textContent = "Âm thanh không gian";
body.appendChild(s2);
qpState.spatialModes.forEach((mode) => {
const card = document.createElement("div");
card.className = "qp-row-card" + (qpState.spatialMode === mode ? " selected" : "");
const nm = document.createElement("div");
nm.className = "qp-row-name";
nm.textContent = mode;
card.appendChild(nm);
card.addEventListener("click", () => {
qpState.spatialMode = mode;
renderSub("audio");
});
body.appendChild(card);
});
}
const foot = document.createElement("div");
foot.className = "qp-sub-foot";
foot.textContent = {
wifi: "Thêm cài đặt Wi-Fi",
bt: "Thêm cài đặt Bluetooth",
access: "Thêm cài đặt trợ năng",
vpn: "Cài đặt VPN khác",
audio: "Thêm cài đặt âm lượng",
}[page];
foot.addEventListener("click", () => {
showMain();
openApp("settings");
});
subHost.appendChild(head);
subHost.appendChild(body);
subHost.appendChild(foot);
}
quickTrigger.addEventListener("click", (e) => {
e.stopPropagation();
const willOpen = quickPanel.hidden;
closeAllFlyouts();
if (willOpen) {
showMain();
quickPanel.hidden = false;
}
});
quickPanel.querySelectorAll(".qp-split .qp-main").forEach((btn) => {
btn.addEventListener("click", () => {
const box = btn.closest(".qp-split");
box.classList.toggle("active");
});
});
["wifi", "bt", "vpn"].forEach((key) => {
quickPanel.querySelector('.qp-split[data-qp="' + key + '"] .qp-arrow').addEventListener("click", (e) => {
e.stopPropagation();
renderSub(key);
});
});
quickPanel.querySelector('.qp-tile[data-qp="access"]').addEventListener("click", () => {
renderSub("access");
});
quickPanel.querySelector('.qp-tile[data-qp="captions"]').addEventListener("click", (e) => {
e.currentTarget.classList.toggle("active");
});
quickPanel.querySelector('.qp-tile[data-qp="airplane"]').addEventListener("click", (e) => {
e.currentTarget.classList.toggle("active");
});
document.getElementById("qp-audio-arrow").addEventListener("click", (e) => {
e.stopPropagation();
renderSub("audio");
});
document.getElementById("qp-bright").addEventListener("input", (e) => {
desktopScreen.style.filter = "brightness(" + e.target.value + "%)";
});
})();
function bootDesktop(nextState) {
state = nextState;
setupScreen.classList.remove("active");
desktopScreen.classList.add("active");
applyTheme(state.theme);
document.getElementById("w11-start-user").textContent = state.user;
renderStartAndSearch();
closeAllFlyouts();
}
document.getElementById("w11-install-btn").addEventListener("click", () => {
const btn = document.getElementById("w11-install-btn");
const bar = document.getElementById("w11-setup-bar");
const status = document.getElementById("w11-setup-status");
const nextState = {
user: document.getElementById("w11-user").value.trim() || "Bao Long",
host: document.getElementById("w11-host").value.trim().toUpperCase() || "WIN11PRO-26H2",
theme: document.getElementById("w11-theme").value,
};
btn.disabled = true;
const steps = [
"Đang chuẩn bị gói Windows 11 Pro 26H2 (Build 28000)...",
"Đang áp dụng cấu hình Taskbar & Start mặc định...",
"Đang hoàn tất tài khoản " + nextState.user + "...",
];
let i = 0;
const timer = setInterval(() => {
if (i >= steps.length) {
clearInterval(timer);
btn.disabled = false;
saveState(nextState);
bootDesktop(nextState);
return;
}
status.textContent = steps[i];
i += 1;
bar.style.width = Math.round((i / steps.length) * 100) + "%";
}, 260);
});
startBtn.addEventListener("click", (e) => {
e.stopPropagation();
const willOpen = startMenu.hidden;
closeAllFlyouts();
startMenu.hidden = !willOpen;
});
searchInput.addEventListener("focus", () => {
startMenu.hidden = true;
quickPanel.hidden = true;
searchMenu.hidden = false;
renderSearchFilter();
});
searchInput.addEventListener("input", () => {
searchMenu.hidden = false;
renderSearchFilter();
});
searchInput.addEventListener("keydown", (e) => {
if (e.key === "Enter") {
const first = searchResults.querySelector(".sm-row");
if (first && !searchResults.hidden) first.click();
} else if (e.key === "Escape") {
closeAllFlyouts();
}
});
document.getElementById("w11-search-close").addEventListener("click", () => {
searchMenu.hidden = true;
});
document.getElementById("w11-promo-try").addEventListener("click", () => {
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
document.querySelectorAll("[data-open]").forEach((el) => {
el.addEventListener("click", () => openApp(el.dataset.open));
});
document.getElementById("w11-rerun").addEventListener("click", () => {
localStorage.removeItem(STATE_KEY);
localStorage.removeItem(NOTE_KEY);
openWins.forEach((rec) => {
rec.el.remove();
rec.tbChip.remove();
});
openWins.clear();
closeAllFlyouts();
desktopScreen.classList.remove("active");
setupScreen.classList.add("active");
});
document.addEventListener("click", (e) => {
if (
!e.target.closest(".flyout") &&
!e.target.closest("#w11-start-btn") &&
!e.target.closest("#w11-search-input") &&
!e.target.closest("#w11-quick-trigger")
) {
closeAllFlyouts();
}
});
function syncClock() {
const now = new Date();
document.getElementById("w11-clock").textContent = now.toLocaleTimeString("vi-VN", {
hour: "2-digit",
minute: "2-digit",
});
document.getElementById("w11-date").textContent = now.toLocaleDateString("vi-VN", {
day: "2-digit",
month: "2-digit",
year: "numeric",
});
}
syncClock();
setInterval(syncClock, 1000);
const saved = loadState();
if (saved) {
bootDesktop(saved);
}
