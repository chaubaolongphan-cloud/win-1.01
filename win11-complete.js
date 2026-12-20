(function () {
  const RUN_HIST_KEY = "win11_26h2_run_history_v1";
  const desktop = document.getElementById("w11-desktop");
  const workspace = document.getElementById("w11-workspace");
  const startBtn = document.getElementById("w11-start-btn");
  const taskbar = document.querySelector(".taskbar");
  if (!desktop || !workspace) return;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function hidePopups() {
    [
      "w11-start-menu",
      "w11-search-menu",
      "w11-quick-panel",
    ].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.hidden = true;
    });
    document
      .querySelectorAll(
        ".w11-ctx-menu, .w11-cal-panel, .w11-widgets-panel, .ai-side-panel, .wc-winx, .wc-tray-pop, .wc-tb-ctx"
      )
      .forEach((n) => {
        n.hidden = true;
      });
  }

  function execSys(cmd, fallbackApp) {
    hidePopups();
    if (typeof window.runSystemCommand === "function" && window.runSystemCommand(cmd)) {
      return;
    }
    if (fallbackApp) {
      const target = document.querySelector('[data-open="' + fallbackApp + '"]');
      if (target) target.click();
    }
  }

  /* 1. Màn hình khóa (Alt + L hoặc Win + L khi khóa phím) */
  const lockOverlay = el("div", "wc-lock");
  lockOverlay.hidden = true;
  const lockTime = el("div", "wc-lock-time", "09:20");
  const lockDate = el("div", "wc-lock-date", "Chủ Nhật, 20 tháng 12");
  const curUser = (typeof state !== "undefined" && state && state.user) || "Bao Long";
  const lockUser = el("div", "wc-lock-user", curUser);
  const unlockBtn = el("button", "wc-unlock-btn", "Đăng nhập");
  unlockBtn.type = "button";
  lockOverlay.appendChild(lockTime);
  lockOverlay.appendChild(lockDate);
  lockOverlay.appendChild(lockUser);
  lockOverlay.appendChild(unlockBtn);
  desktop.appendChild(lockOverlay);

  function showLockScreen() {
    hidePopups();
    const now = new Date();
    lockTime.textContent = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    lockDate.textContent = now.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    const uLabel = document.getElementById("w11-start-user");
    lockUser.textContent = (uLabel && uLabel.textContent.trim()) || curUser;
    lockOverlay.hidden = false;
    unlockBtn.focus();
  }

  unlockBtn.addEventListener("click", () => {
    lockOverlay.hidden = true;
  });

  /* 2. Menu Quick Link (Win + X / Alt + X / Chuột phải nút Start) */
  const winxMenu = el("aside", "flyout wc-winx");
  winxMenu.hidden = true;

  [
    ["Ứng dụng đã cài đặt", () => execSys("ms-settings:", "settings")],
    ["Hệ thống", () => execSys("msinfo32", "settings")],
    ["Quản lý thiết bị", () => execSys("devmgmt.msc", "settings")],
    ["Quản lý đĩa", () => execSys("diskmgmt.msc", "explorer")],
    ["Thiết bị đầu cuối (PowerShell)", () => execSys("powershell", "terminal")],
    ["Command Prompt (cmd)", () => execSys("cmd")],
    ["Trình quản lý Tác vụ", () => execSys("taskmgr")],
    ["Cài đặt", () => execSys("ms-settings:", "settings")],
    [
      "Tìm kiếm",
      () => {
        hidePopups();
        const si = document.getElementById("w11-search-input");
        if (si) si.focus();
      },
    ],
    ["Chạy (Run)", () => execSys("run")],
    ["Khóa màn hình (Alt+L)", showLockScreen],
  ].forEach(([label, handler]) => {
    const b = el("button", "wc-menu-item", label);
    b.type = "button";
    b.addEventListener("click", handler);
    winxMenu.appendChild(b);
  });
  desktop.appendChild(winxMenu);

  function toggleWinX(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const willOpen = winxMenu.hidden;
    hidePopups();
    winxMenu.hidden = !willOpen;
  }

  if (startBtn) {
    startBtn.addEventListener("contextmenu", toggleWinX);
  }

  /* 3. Popup khay biểu tượng ẩn (^) */
  const trayPop = el("aside", "flyout wc-tray-pop");
  trayPop.hidden = true;
  [
    ["BM", "Bảo mật Windows", () => execSys("tpm.msc")],
    ["TM", "Trình quản lý Tác vụ", () => execSys("taskmgr")],
    ["CM", "Command Prompt", () => execSys("cmd")],
    ["RG", "Registry Editor", openRegedit],
  ].forEach(([code, title, fn]) => {
    const tile = el("button", "wc-tray-tile");
    tile.type = "button";
    tile.title = title;
    tile.appendChild(el("span", "wc-tray-badge", code));
    tile.addEventListener("click", fn);
    trayPop.appendChild(tile);
  });
  desktop.appendChild(trayPop);

  const firstTrayBtn = document.querySelector(".tb-tray .tray-btn");
  if (firstTrayBtn) {
    firstTrayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = trayPop.hidden;
      hidePopups();
      trayPop.hidden = !willOpen;
    });
  }

  /* 4. Menu chuột phải thanh Taskbar */
  const tbCtx = el("div", "flyout wc-tb-ctx");
  tbCtx.hidden = true;
  [
    ["Trình quản lý Tác vụ", () => execSys("taskmgr")],
    ["Cài đặt thanh tác vụ", () => execSys("ms-settings:", "settings")],
  ].forEach(([lbl, fn]) => {
    const b = el("button", "wc-menu-item", lbl);
    b.type = "button";
    b.addEventListener("click", fn);
    tbCtx.appendChild(b);
  });
  desktop.appendChild(tbCtx);

  if (taskbar) {
    taskbar.addEventListener("contextmenu", (e) => {
      if (e.target.closest("#w11-start-btn")) return;
      e.preventDefault();
      hidePopups();
      tbCtx.hidden = false;
      tbCtx.style.left = Math.min(e.clientX, window.innerWidth - 220) + "px";
    });
  }

  /* 5. Registry Editor (regedit) */
  const regTree = {
    "HKEY_CURRENT_USER\\Software\\Win11Sim": [
      ["Edition", "REG_SZ", "Windows 11 Pro 26H2"],
      ["Build", "REG_DWORD", "28000 (0x00006d60)"],
      ["LiteMode", "REG_DWORD", "1"],
    ],
    "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion": [
      ["ProductName", "REG_SZ", "Windows 11 Pro"],
      ["DisplayVersion", "REG_SZ", "26H2"],
      ["CurrentBuild", "REG_SZ", "28000"],
    ],
    "HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\TPM": [
      ["Start", "REG_DWORD", "3 (Manual)"],
      ["SpecVersion", "REG_SZ", "2.0"],
    ],
  };

  function openRegedit() {
    hidePopups();
    const existing = workspace.querySelector(".wc-reg-win");
    if (existing) {
      existing.style.display = "flex";
      existing.style.zIndex = "9490";
      return;
    }
    const win = el("section", "w11-win wc-reg-win");
    win.style.left = "140px";
    win.style.top = "56px";
    win.style.width = "640px";
    win.style.height = "360px";
    win.style.zIndex = "9490";

    const bar = el("div", "w11-titlebar");
    bar.appendChild(el("span", null, "Registry Editor"));
    const ctrls = el("div", "w11-controls");
    const cls = el("button", "w11-ctrl close", "X");
    cls.type = "button";
    cls.addEventListener("click", () => win.remove());
    ctrls.appendChild(cls);
    bar.appendChild(ctrls);

    const body = el("div", "w11-body wc-reg-body");
    const left = el("div", "wc-reg-keys");
    const right = el("div", "wc-reg-vals");
    const keys = Object.keys(regTree);
    let activeKey = keys[0];

    function paintReg() {
      left.textContent = "";
      right.textContent = "";
      keys.forEach((k) => {
        const b = el("button", "wc-reg-key" + (k === activeKey ? " active" : ""), k.split("\\").pop());
        b.type = "button";
        b.title = k;
        b.addEventListener("click", () => {
          activeKey = k;
          paintReg();
        });
        left.appendChild(b);
      });
      right.appendChild(el("div", "wc-reg-path", "Computer\\" + activeKey));
      regTree[activeKey].forEach(([name, type, val]) => {
        const row = el("div", "wc-reg-row");
        row.appendChild(el("span", null, name));
        row.appendChild(el("span", "rt-muted", type));
        row.appendChild(el("span", null, val));
        right.appendChild(row);
      });
    }
    paintReg();

    body.appendChild(left);
    body.appendChild(right);
    win.appendChild(bar);
    win.appendChild(body);
    workspace.appendChild(win);
  }

  /* 6. Bắt lệnh regedit & lưu lịch sử hộp thoại Chạy vào localStorage */
  function saveRunHistory(cmd) {
    const clean = (cmd || "").trim();
    if (!clean) return;
    try {
      const prev = JSON.parse(localStorage.getItem(RUN_HIST_KEY) || "[]");
      const next = [clean, ...prev.filter((x) => x !== clean)].slice(0, 10);
      localStorage.setItem(RUN_HIST_KEY, JSON.stringify(next));
    } catch {
      /* bỏ qua nếu bộ nhớ đầy */
    }
  }

  const runInp = document.getElementById("w11-run-input");
  const runDrop = document.querySelector(".rn-dropdown");
  if (runInp && runDrop) {
    try {
      const saved = JSON.parse(localStorage.getItem(RUN_HIST_KEY) || "[]");
      saved.reverse().forEach((cmdText) => {
        const opt = el("button", "rn-drop-item", cmdText);
        opt.type = "button";
        opt.addEventListener("click", () => {
          runInp.value = cmdText;
          runDrop.hidden = true;
          runInp.dispatchEvent(new Event("input"));
          runInp.focus();
        });
        runDrop.insertBefore(opt, runDrop.firstChild);
      });
    } catch {
      /* bỏ qua */
    }
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" && e.target && e.target.id === "w11-run-input") {
        const val = e.target.value.trim();
        saveRunHistory(val);
        if (val.toLowerCase() === "regedit" || val.toLowerCase() === "regedit.exe") {
          e.preventDefault();
          e.stopImmediatePropagation();
          const dialog = document.querySelector(".w11-run-dialog");
          if (dialog) dialog.hidden = true;
          openRegedit();
        }
      }
    },
    true
  );
/* 7. Snap cửa sổ trái / phải / phóng to (Alt + mũi tên) */
function getTopWindow() {
let best = null;
let bestZ = -1;
workspace.querySelectorAll(".w11-win").forEach((w) => {
if (w.style.display === "none") return;
const z = Number(w.style.zIndex || 1);
if (z >= bestZ) {
bestZ = z;
best = w;
}
});
return best;
}
document.addEventListener("keydown", (e) => {
if (e.key === "Escape") {
winxMenu.hidden = true;
trayPop.hidden = true;
tbCtx.hidden = true;
return;
}
if (!e.altKey || e.ctrlKey || e.metaKey) return;
const k = e.key.toLowerCase();
if (k === "x") {
toggleWinX(e);
} else if (k === "l") {
e.preventDefault();
showLockScreen();
} else if (e.key === "ArrowLeft") {
const top = getTopWindow();
if (!top) return;
e.preventDefault();
top.style.left = "0px";
top.style.top = "0px";
top.style.width = "50%";
top.style.height = "100%";
} else if (e.key === "ArrowRight") {
const top = getTopWindow();
if (!top) return;
e.preventDefault();
top.style.left = "50%";
top.style.top = "0px";
top.style.width = "50%";
top.style.height = "100%";
} else if (e.key === "ArrowUp") {
const top = getTopWindow();
if (!top) return;
e.preventDefault();
top.style.left = "0px";
top.style.top = "0px";
top.style.width = "100%";
top.style.height = "100%";
}
});
document.addEventListener("click", (e) => {
if (!e.target.closest(".wc-winx")) winxMenu.hidden = true;
if (!e.target.closest(".wc-tray-pop") && !e.target.closest(".tb-tray .tray-btn")) {
trayPop.hidden = true;
}
if (!e.target.closest(".wc-tb-ctx")) tbCtx.hidden = true;
});
})();

