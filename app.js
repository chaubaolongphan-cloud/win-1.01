const STATE_KEY = "win101_sim_state_v1";
const NOTE_KEY = "win101_sim_note_v1";

const screens = {
  welcome: document.getElementById("step-welcome"),
  loading: document.getElementById("step-loading"),
  info: document.getElementById("step-info"),
  drivers: document.getElementById("step-drivers"),
  desktop: document.getElementById("desktop-screen"),
};

function showScreen(name) {
  Object.values(screens).forEach((el) => {
    if (el) el.classList.remove("active");
  });
  if (screens[name]) screens[name].classList.add("active");
}

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const diskFiles = [
  { disk: "Disk #1 (Setup)", file: "WIN100.BIN" },
  { disk: "Disk #1 (Setup)", file: "KERNEL.EXE" },
  { disk: "Disk #1 (Setup)", file: "GDI.EXE" },
  { disk: "Disk #1 (Setup)", file: "USER.EXE" },
  { disk: "Disk #2 (Build)", file: "MSDOS.EXE" },
  { disk: "Disk #2 (Build)", file: "WINOLDAP.MOD" },
  { disk: "Disk #2 (Build)", file: "SYSTEM.DRV" },
  { disk: "Disk #3 (Utility)", file: "CONTROL.EXE" },
  { disk: "Disk #3 (Utility)", file: "NOTEPAD.EXE" },
  { disk: "Disk #3 (Utility)", file: "CALC.EXE" },
  { disk: "Disk #4 (Desktop)", file: "CLOCK.EXE" },
  { disk: "Disk #4 (Desktop)", file: "WIN.INI" },
];

let copyTimer = null;

function startFileCopy() {
  showScreen("loading");
  const bar = document.getElementById("copy-bar");
  const pct = document.getElementById("copy-pct");
  const log = document.getElementById("copy-log");
  const diskLabel = document.getElementById("disk-label");
  const status = document.getElementById("copy-status");
  const nextBtn = document.getElementById("btn-to-info");

  clearInterval(copyTimer);
  bar.style.width = "0%";
  pct.textContent = "0%";
  log.textContent = "C:\\> MD C:\\WINDOWS\n";
  nextBtn.disabled = true;

  let idx = 0;
  copyTimer = setInterval(() => {
    if (idx >= diskFiles.length) {
      clearInterval(copyTimer);
      status.textContent = "Hoàn tất chép 12/12 tập tin hệ thống.";
      nextBtn.disabled = false;
      return;
    }
    const entry = diskFiles[idx];
    diskLabel.textContent = `Đang đọc ổ A:\\ (${entry.disk})...`;
    log.textContent += `COPY A:\\${entry.file}  ->  C:\\WINDOWS\\${entry.file}  [OK]\n`;
    log.scrollTop = log.scrollHeight;
    idx += 1;
    const percent = Math.round((idx / diskFiles.length) * 100);
    bar.style.width = `${percent}%`;
    pct.textContent = `${percent}%`;
  }, 220);
}

function detectAdaptiveDefaults() {
  const w = window.innerWidth;
  const dpr = window.devicePixelRatio || 1;
  const cores = navigator.hardwareConcurrency || 2;
  document.getElementById("hw-probe").textContent =
    `Dò phần cứng trình duyệt: ${w}x${window.innerHeight} (DPR ${dpr}), ${cores} luồng CPU -> Gợi ý driver thích ứng bên dưới.`;

  const displaySelect = document.getElementById("drv-display");
  if (w >= 900) {
    displaySelect.value = "ega";
  } else if (w >= 640) {
    displaySelect.value = "cga";
  } else {
    displaySelect.value = "mono";
  }
}

const draftInfo = {
  userName: "",
  org: "",
  host: "IBM-PC-AT",
  serial: "W101-1985-0042",
};

document.getElementById("btn-start-setup").addEventListener("click", startFileCopy);

document.getElementById("btn-to-info").addEventListener("click", () => {
  showScreen("info");
  document.getElementById("inp-name").focus();
});

document.getElementById("btn-to-drivers").addEventListener("click", () => {
  const nameVal = document.getElementById("inp-name").value.trim();
  const orgVal = document.getElementById("inp-org").value.trim();
  const hostVal = document.getElementById("inp-host").value.trim();
  const serialVal = document.getElementById("inp-serial").value.trim();
  const err = document.getElementById("info-error");

  if (!nameVal || !hostVal) {
    err.textContent = "Vui lòng nhập đầy đủ Họ tên và Tên máy tính.";
    return;
  }
  err.textContent = "";
  draftInfo.userName = nameVal;
  draftInfo.org = orgVal || "Personal Workstation";
  draftInfo.host = hostVal.toUpperCase();
  draftInfo.serial = serialVal || "W101-1985-0042";

  detectAdaptiveDefaults();
  showScreen("drivers");
});

document.getElementById("btn-back-info").addEventListener("click", () => {
  showScreen("info");
});

document.getElementById("btn-install-drivers").addEventListener("click", () => {
  const btn = document.getElementById("btn-install-drivers");
  const bar = document.getElementById("drv-bar");
  const status = document.getElementById("drv-status");
  const drivers = {
    display: document.getElementById("drv-display").value,
    mouse: document.getElementById("drv-mouse").value,
    keyboard: document.getElementById("drv-kbd").value,
    printer: document.getElementById("drv-prn").value,
  };

  btn.disabled = true;
  const steps = [
    `Đang biên dịch DISPLAY.DRV (${drivers.display.toUpperCase()})...`,
    `Đang nạp MOUSE.DRV (${drivers.mouse})...`,
    `Đang nạp KEYBOARD.DRV (${drivers.keyboard})...`,
    `Đang ghi WIN.INI cho ${draftInfo.userName} (${draftInfo.host})...`,
  ];

  let i = 0;
  const timer = setInterval(() => {
    if (i >= steps.length) {
      clearInterval(timer);
      btn.disabled = false;
      const finalState = {
        installed: true,
        installedAt: new Date().toLocaleString("vi-VN"),
        user: { ...draftInfo },
        drivers,
      };
      saveState(finalState);
      bootDesktop(finalState);
      return;
    }
    status.textContent = steps[i];
    i += 1;
    bar.style.width = `${Math.round((i / steps.length) * 100)}%`;
  }, 360);
});

const openApps = new Set(["exec", "clock"]);
let currentState = loadState() || { installed: true, user: { ...draftInfo }, drivers: { display: "cga", mouse: "Microsoft Serial Mouse (COM1)", keyboard: "US/VI Enhanced 101-Key", printer: "None" } };

function applyDisplayDriver(displayMode) {
  const desk = screens.desktop;
  desk.classList.remove("mode-ega", "mode-cga", "mode-mono");
  desk.classList.add(`mode-${displayMode || "ega"}`);
}

function createTile(id, title, bodyNode, closable) {
  const win = document.createElement("section");
  win.className = "w1-win";
  const bar = document.createElement("div");
  bar.className = "w1-titlebar";
  const label = document.createElement("span");
  label.textContent = title;
  bar.appendChild(label);

  if (closable) {
    const closeBtn = document.createElement("button");
    closeBtn.className = "w1-close";
    closeBtn.textContent = "X";
    closeBtn.title = "Đóng cửa sổ";
    closeBtn.addEventListener("click", () => {
      openApps.delete(id);
      renderTiles();
    });
    bar.appendChild(closeBtn);
  }

  const content = document.createElement("div");
  content.className = "w1-content";
  content.appendChild(bodyNode);

  win.appendChild(bar);
  win.appendChild(content);
  return win;
}

function buildExecBody() {
  const wrap = document.createElement("div");
  const info = document.createElement("div");
  info.innerHTML =
    `<strong>Drive C:\\WINDOWS</strong> — Máy: ${escapeHtml(currentState.user.host)} | Chủ sở hữu: <strong>${escapeHtml(currentState.user.userName)}</strong>`;
  wrap.appendChild(info);

  const list = document.createElement("div");
  list.className = "exec-list";
  const files = [
    { name: "NOTEPAD.EXE", app: "notepad" },
    { name: "CALC.EXE", app: "calc" },
    { name: "CLOCK.EXE", app: "clock" },
    { name: "CONTROL.EXE", app: "control" },
    { name: "WIN.INI", app: "notepad" },
    { name: "README.DOC", app: "control" },
  ];
  files.forEach((f) => {
    const btn = document.createElement("button");
    btn.className = "exec-item";
    btn.textContent = f.name;
    btn.addEventListener("click", () => {
      openApps.add(f.app);
      renderTiles();
    });
    list.appendChild(btn);
  });
  wrap.appendChild(list);
  return wrap;
}

function buildNotepadBody() {
  const wrap = document.createElement("div");
  const area = document.createElement("textarea");
  area.className = "note-area";
  const defaultIni =
    `[windows]\n` +
    `User=${currentState.user.userName}\n` +
    `Organization=${currentState.user.org}\n` +
    `Computer=${currentState.user.host}\n` +
    `Serial=${currentState.user.serial}\n\n` +
    `[drivers]\n` +
    `display=${currentState.drivers.display}\n` +
    `mouse=${currentState.drivers.mouse}\n` +
    `keyboard=${currentState.drivers.keyboard}\n` +
    `printer=${currentState.drivers.printer}\n`;
  area.value = localStorage.getItem(NOTE_KEY) ?? defaultIni;

  const savedMsg = document.createElement("div");
  savedMsg.style.marginTop = "6px";
  savedMsg.textContent = "Tự động lưu vào bộ nhớ trình duyệt.";
  area.addEventListener("input", () => {
    localStorage.setItem(NOTE_KEY, area.value);
    savedMsg.textContent = `Đã lưu lúc ${new Date().toLocaleTimeString("vi-VN")}`;
  });
  wrap.appendChild(area);
  wrap.appendChild(savedMsg);
  return wrap;
}

function buildCalcBody() {
  const wrap = document.createElement("div");
  const display = document.createElement("input");
  display.className = "dos-input";
  display.style.width = "100%";
  display.style.maxWidth = "240px";
  display.readOnly = true;
  display.value = "0";
  wrap.appendChild(display);

  let expr = "";
  const keys = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", "C", "=", "+"];
  const grid = document.createElement("div");
  grid.className = "calc-grid";
  keys.forEach((k) => {
    const b = document.createElement("button");
    b.className = "calc-btn";
    b.textContent = k;
    b.addEventListener("click", () => {
      if (k === "C") {
        expr = "";
        display.value = "0";
        return;
      }
      if (k === "=") {
        if (!/^[0-9+\-*/. ]+$/.test(expr)) {
          display.value = "ERR";
          expr = "";
          return;
        }
        try {
          const val = Function(`return (${expr})`)();
          display.value = Number.isFinite(val) ? String(val) : "ERR";
expr = display.value === "ERR" ? "" : display.value;
} catch {
display.value = "ERR";
expr = "";
}
return;
}
expr += k;
display.value = expr;
});
grid.appendChild(b);
});
wrap.appendChild(grid);
return wrap;
}
function buildClockBody() {
const wrap = document.createElement("div");
wrap.style.textAlign = "center";
wrap.style.paddingTop = "18px";
const big = document.createElement("div");
big.className = "live-clock-text";
big.style.fontSize = "32px";
big.style.fontWeight = "700";
big.textContent = new Date().toLocaleTimeString("vi-VN");
const sub = document.createElement("div");
sub.style.marginTop = "8px";
sub.textContent = new Date().toLocaleDateString("vi-VN");
wrap.appendChild(big);
wrap.appendChild(sub);
return wrap;
}
function makeLabeledRow(labelText, valueText) {
  const row = document.createElement("div");
  const strong = document.createElement("strong");
  strong.textContent = labelText + " ";
  row.appendChild(strong);
  row.appendChild(document.createTextNode(valueText));
  return row;
}
function buildControlBody() {
const wrap = document.createElement("div");
const info = document.createElement("div");
info.style.marginBottom = "10px";
info.innerHTML =
info.appendChild(makeLabeledRow("Người dùng:", currentState.user.userName));
info.appendChild(makeLabeledRow("Đơn vị:", currentState.user.org));
info.appendChild(makeLabeledRow("Máy:", `${currentState.user.host} (SN: ${currentState.user.serial})`));
info.appendChild(makeLabeledRow("Chuột:", currentState.drivers.mouse));
info.appendChild(makeLabeledRow("Bàn phím:", currentState.drivers.keyboard));
info.appendChild(makeLabeledRow("Máy in:", currentState.drivers.printer));
wrap.appendChild(info);
const label = document.createElement("label");
label.textContent = "Đổi driver màn hình trực tiếp: ";
label.style.fontWeight = "700";
const sel = document.createElement("select");
const options = [
["ega", "EGA Color"],
["cga", "CGA High-Res"],
["mono", "Hercules Monochrome"],
];
options.forEach(([val, text]) => {
const opt = document.createElement("option");
opt.value = val;
opt.textContent = text;
sel.appendChild(opt);
});
sel.value = currentState.drivers.display;
sel.addEventListener("change", () => {
currentState.drivers.display = sel.value;
saveState(currentState);
applyDisplayDriver(sel.value);
});
wrap.appendChild(label);
wrap.appendChild(sel);
return wrap;
}
function renderTiles() {
const area = document.getElementById("tile-area");
area.innerHTML = "";
if (openApps.has("exec")) {
area.appendChild(createTile("exec", "MS-DOS Executive - C:\WINDOWS", buildExecBody(), false));
}
if (openApps.has("notepad")) {
area.appendChild(createTile("notepad", "Notepad - WIN.INI", buildNotepadBody(), true));
}
if (openApps.has("calc")) {
area.appendChild(createTile("calc", "Calculator", buildCalcBody(), true));
}
if (openApps.has("clock")) {
area.appendChild(createTile("clock", "Clock", buildClockBody(), true));
}
if (openApps.has("control")) {
area.appendChild(createTile("control", "Control Panel (Drivers)", buildControlBody(), true));
}
}
function bootDesktop(state) {
document.getElementById("top-user-badge").textContent =
`${state.user.userName}@${state.user.host}`;
applyDisplayDriver(state.drivers.display);
showScreen("desktop");
renderTiles();
}
document.querySelectorAll("[data-launch]").forEach((el) => {
el.addEventListener("click", () => {
openApps.add(el.dataset.launch);
renderTiles();
});
});
document.getElementById("btn-rerun-setup").addEventListener("click", () => {
localStorage.removeItem(STATE_KEY);
localStorage.removeItem(NOTE_KEY);
showScreen("welcome");
});
setInterval(() => {
const now = new Date().toLocaleTimeString("vi-VN");
document.getElementById("tray-clock").textContent = now;
document.querySelectorAll(".live-clock-text").forEach((el) => {
el.textContent = now;
});
}, 1000);
const saved = loadState();
if (saved && saved.installed) {
bootDesktop(saved);
} else {
showScreen("welcome");
}

