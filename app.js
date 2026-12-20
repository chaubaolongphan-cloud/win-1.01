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
  const log = document.createElement("div");
  log.className = "ps-log";
  log.textContent =
    "Windows PowerShell (LTSC 21H2)\n" +
    "Go 'help' de xem lenh ho tro.\n\n";

  const row = document.createElement("div");
  row.className = "ps-row";
  const prompt = document.createElement("span");
  prompt.textContent = "PS C:\\Users\\" + state.user + ">";
  const input = document.createElement("input");
  input.className = "ps-input";
  input.autocomplete = "off";

  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const cmd = input.value.trim();
    input.value = "";
    log.textContent += prompt.textContent + " " + cmd + "\n";
    const lower = cmd.toLowerCase();
    if (lower === "help") {
      log.textContent += "Lenh: help, winver, whoami, hostname, date, cls\n";
    } else if (lower === "winver") {
      log.textContent += "Windows 10 Enterprise LTSC 21H2 (OS Build 19044)\n";
    } else if (lower === "whoami") {
      log.textContent += state.host.toLowerCase() + "\\" + state.user + "\n";
    } else if (lower === "hostname") {
      log.textContent += state.host + "\n";
    } else if (lower === "date") {
      log.textContent += new Date().toString() + "\n";
    } else if (lower === "cls" || lower === "clear") {
      log.textContent = "";
    } else if (cmd) {
      log.textContent += "Khong nhan dien lenh: " + cmd + "\n";
    }
    log.scrollTop = log.scrollHeight;
  });

  row.appendChild(prompt);
  row.appendChild(input);
  wrap.appendChild(log);
  wrap.appendChild(row);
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
const timer = setInterval(() => {
if (idx >= steps.length) {
clearInterval(timer);
btn.disabled = false;
saveState(nextState);
bootDesktop(nextState);
return;
}
status.textContent = steps[idx];
idx += 1;
bar.style.width = Math.round((idx / steps.length) * 100) + "%";
}, 280);
});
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

