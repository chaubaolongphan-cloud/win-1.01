(function () {
  const desktop = document.getElementById("w11-desktop");
  const workspace = document.getElementById("w11-workspace");
  const datetimeBtn = document.querySelector(".tray-datetime");
  const trayBtns = document.querySelectorAll(".tb-tray .tray-btn");
  const bellBtn = trayBtns[trayBtns.length - 1];

  if (!desktop || !workspace) return;

  function hideBaseFlyouts() {
    ["w11-start-menu", "w11-search-menu", "w11-quick-panel"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }

  function triggerApp(appId) {
    const target = document.querySelector('[data-open="' + appId + '"]');
    if (target) target.click();
  }

  /* Menu chuột phải trên Desktop */
  const ctxMenu = document.createElement("div");
  ctxMenu.className = "flyout w11-ctx-menu";
  ctxMenu.hidden = true;

  const ctxActions = [
    { label: "Làm mới (Refresh)", shortcut: "F5", run: refreshDesktop },
    { label: "Mở Windows PowerShell", shortcut: "Alt+T", run: () => triggerApp("terminal") },
    { label: "Mở File Explorer", shortcut: "Alt+E", run: () => triggerApp("explorer") },
    { label: "Mở Notepad", shortcut: "Alt+N", run: () => triggerApp("notepad") },
    { label: "Đổi chế độ Sáng / Tối", shortcut: "Alt+D", run: toggleTheme },
    { label: "Cá nhân hóa (Settings)", shortcut: "Alt+I", run: () => triggerApp("settings") },
  ];

  ctxActions.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ctx-row";
    const name = document.createElement("span");
    name.textContent = item.label;
    const hint = document.createElement("span");
    hint.className = "ctx-key";
    hint.textContent = item.shortcut;
    btn.appendChild(name);
    btn.appendChild(hint);
    btn.addEventListener("click", () => {
      ctxMenu.hidden = true;
      item.run();
    });
    ctxMenu.appendChild(btn);
  });
  desktop.appendChild(ctxMenu);

  /* Bảng Thông báo & Lịch tháng (góc dưới phải) */
  const calPanel = document.createElement("aside");
  calPanel.className = "flyout w11-cal-panel";
  calPanel.hidden = true;

  const notiBox = document.createElement("div");
  notiBox.className = "cal-section";
  const notiHead = document.createElement("div");
  notiHead.className = "cal-head";
  const notiTitle = document.createElement("span");
  notiTitle.textContent = "Thông báo";
  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "cal-mini-btn";
  clearBtn.textContent = "Xóa tất cả";
  notiHead.appendChild(notiTitle);
  notiHead.appendChild(clearBtn);

  const notiList = document.createElement("div");
  notiList.className = "noti-list";

  function renderDefaultNotifications() {
    notiList.textContent = "";
    [
      { app: "Windows Security", msg: "Hệ thống đang chạy ổn định (Build 28000)." },
      { app: "Phím tắt nhanh", msg: "Alt+S: Start | Alt+F: Tìm kiếm | Alt+Q: Wi-Fi" },
    ].forEach((n) => {
      const card = document.createElement("div");
      card.className = "noti-card";
      const h = document.createElement("div");
      h.className = "noti-app";
      h.textContent = n.app;
      const p = document.createElement("div");
      p.className = "noti-msg";
      p.textContent = n.msg;
      card.appendChild(h);
      card.appendChild(p);
      notiList.appendChild(card);
    });
  }
  renderDefaultNotifications();

  clearBtn.addEventListener("click", () => {
    notiList.textContent = "";
    const empty = document.createElement("div");
    empty.className = "noti-msg";
    empty.textContent = "Không có thông báo mới.";
    notiList.appendChild(empty);
  });

  notiBox.appendChild(notiHead);
  notiBox.appendChild(notiList);

  const calBox = document.createElement("div");
  calBox.className = "cal-section";
  let viewDate = new Date();

  function renderCalendar() {
    calBox.textContent = "";
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const today = new Date();

    const head = document.createElement("div");
    head.className = "cal-head";
    const monthLabel = document.createElement("span");
    monthLabel.textContent = "Tháng " + (month + 1) + ", " + year;

    const nav = document.createElement("div");
    nav.className = "cal-nav";
    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "cal-mini-btn";
    prev.textContent = "▲";
    prev.addEventListener("click", () => {
      viewDate = new Date(year, month - 1, 1);
      renderCalendar();
    });
    const next = document.createElement("button");
    next.type = "button";
    next.className = "cal-mini-btn";
    next.textContent = "▼";
    next.addEventListener("click", () => {
      viewDate = new Date(year, month + 1, 1);
      renderCalendar();
    });
    nav.appendChild(prev);
    nav.appendChild(next);
    head.appendChild(monthLabel);
    head.appendChild(nav);
    calBox.appendChild(head);

    const grid = document.createElement("div");
    grid.className = "cal-grid";
    ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((d) => {
      const wd = document.createElement("div");
      wd.className = "cal-wd";
      wd.textContent = d;
      grid.appendChild(wd);
    });

    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 0; i < firstDay; i += 1) {
      grid.appendChild(document.createElement("div"));
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const cell = document.createElement("div");
      const isToday =
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();
      cell.className = "cal-day" + (isToday ? " today" : "");
      cell.textContent = String(day);
      grid.appendChild(cell);
    }
    calBox.appendChild(grid);
  }
  renderCalendar();

  calPanel.appendChild(notiBox);
  calPanel.appendChild(calBox);
  desktop.appendChild(calPanel);

  function closeExtras() {
    ctxMenu.hidden = true;
    calPanel.hidden = true;
  }

  function toggleCalendarPanel(e) {
    e.stopPropagation();
    const willOpen = calPanel.hidden;
    hideBaseFlyouts();
    closeExtras();
    if (willOpen) {
      renderCalendar();
      calPanel.hidden = false;
    }
  }

  function refreshDesktop() {
    const icons = workspace.querySelector(".desktop-icons");
    if (!icons) return;
    icons.style.opacity = "0.25";
    setTimeout(() => {
      icons.style.opacity = "1";
    }, 140);
  }

  function toggleTheme() {
    const toLight = !desktop.classList.contains("theme-light");
    desktop.classList.toggle("theme-light", toLight);
    desktop.classList.toggle("theme-dark", !toLight);
  }

  workspace.addEventListener("contextmenu", (e) => {
    if (e.target.closest(".w11-win")) return;
    e.preventDefault();
    hideBaseFlyouts();
    closeExtras();
    ctxMenu.hidden = false;
    const x = Math.min(e.clientX, window.innerWidth - 255);
    const y = Math.min(e.clientY, window.innerHeight - 280);
    ctxMenu.style.left = Math.max(8, x) + "px";
    ctxMenu.style.top = Math.max(8, y) + "px";
  });

  if (datetimeBtn) datetimeBtn.addEventListener("click", toggleCalendarPanel);
  if (bellBtn) bellBtn.addEventListener("click", toggleCalendarPanel);

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".w11-ctx-menu")) ctxMenu.hidden = true;
    if (
      !e.target.closest(".w11-cal-panel") &&
      !e.target.closest(".tray-datetime") &&
      e.target !== bellBtn &&
      !(bellBtn && bellBtn.contains(e.target))
    ) {
      calPanel.hidden = true;
    }
  });

  /* Phím tắt toàn cục (dùng Alt để không đụng phím tắt trình duyệt) */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideBaseFlyouts();
      closeExtras();
      return;
    }
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "s") {
      e.preventDefault();
      closeExtras();
      const sb = document.getElementById("w11-start-btn");
      if (sb) sb.click();
    } else if (k === "f") {
      e.preventDefault();
      closeExtras();
      const si = document.getElementById("w11-search-input");
      if (si) si.focus();
    } else if (k === "q") {
      e.preventDefault();
      closeExtras();
      const qb = document.getElementById("w11-quick-trigger");
      if (qb) qb.click();
    } else if (k === "c") {
      e.preventDefault();
      toggleCalendarPanel(e);
    } else if (k === "e") {
      e.preventDefault();
      closeExtras();
      triggerApp("explorer");
    } else if (k === "t") {
      e.preventDefault();
      closeExtras();
      triggerApp("terminal");
    } else if (k === "n") {
      e.preventDefault();
      closeExtras();
      triggerApp("notepad");
    } else if (k === "i") {
      e.preventDefault();
      closeExtras();
      triggerApp("settings");
    } else if (k === "d") {
      e.preventDefault();
      toggleTheme();
    }
  });
})();
(function setupWinShortcutsAndRun() {
  const desktop = document.getElementById("w11-desktop");
  if (!desktop) return;

  function triggerApp(appId) {
    const target = document.querySelector('[data-open="' + appId + '"]');
    if (target) target.click();
  }

  function lockMetaKeys() {
    if (navigator.keyboard && typeof navigator.keyboard.lock === "function") {
      navigator.keyboard.lock(["MetaLeft", "MetaRight", "KeyI", "KeyR"]).catch(() => {});
    }
  }

  document.addEventListener("fullscreenchange", lockMetaKeys);
  lockMetaKeys();

  const runBox = document.createElement("aside");
  runBox.className = "flyout w11-run-dialog";
  runBox.hidden = true;

  const head = document.createElement("div");
  head.className = "run-head";
  const headTitle = document.createElement("span");
  headTitle.textContent = "Run";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "sm-close";
  closeBtn.textContent = "X";
  closeBtn.addEventListener("click", () => {
    runBox.hidden = true;
  });
  head.appendChild(headTitle);
  head.appendChild(closeBtn);

  const body = document.createElement("div");
  body.className = "run-body";
  const desc = document.createElement("div");
  desc.className = "run-desc";
  desc.textContent = "Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.";

  const row = document.createElement("div");
  row.className = "run-input-row";
  const lbl = document.createElement("label");
  lbl.setAttribute("for", "w11-run-input");
  lbl.textContent = "Open:";
  const input = document.createElement("input");
  input.id = "w11-run-input";
  input.type = "text";
  input.value = "powershell";
  input.autocomplete = "off";
  row.appendChild(lbl);
  row.appendChild(input);

  const errMsg = document.createElement("div");
  errMsg.className = "run-err";

  body.appendChild(desc);
  body.appendChild(row);
  body.appendChild(errMsg);

  const foot = document.createElement("div");
  foot.className = "run-foot";
  const okBtn = document.createElement("button");
  okBtn.type = "button";
  okBtn.className = "qp-action-btn primary";
  okBtn.textContent = "OK";
  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "qp-action-btn";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => {
    runBox.hidden = true;
  });
  foot.appendChild(okBtn);
  foot.appendChild(cancelBtn);

  runBox.appendChild(head);
  runBox.appendChild(body);
  runBox.appendChild(foot);
  desktop.appendChild(runBox);

  function executeRun() {
    const cmd = input.value.trim().toLowerCase();
    errMsg.textContent = "";
    const aliases = {
      powershell: "terminal",
      "powershell.exe": "terminal",
      pwsh: "terminal",
      cmd: "terminal",
      "cmd.exe": "terminal",
      wt: "terminal",
      notepad: "notepad",
      "notepad.exe": "notepad",
      explorer: "explorer",
      "explorer.exe": "explorer",
      "ms-settings:": "settings",
      settings: "settings",
      control: "settings",
      msedge: "edge",
      edge: "edge",
      "ms-windows-store:": "store",
      store: "store",
    };

    if (cmd === "winver") {
      runBox.hidden = true;
      errMsg.textContent = "";
      triggerApp("settings");
      return;
    }

    const mapped = aliases[cmd];
    if (!mapped) {
      errMsg.textContent = "Windows cannot find '" + input.value.trim() + "'.";
      return;
    }
    runBox.hidden = true;
    triggerApp(mapped);
  }

  okBtn.addEventListener("click", executeRun);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      executeRun();
    } else if (e.key === "Escape") {
      runBox.hidden = true;
    }
  });

  function openRunDialog() {
    errMsg.textContent = "";
    runBox.hidden = false;
    input.focus();
    input.select();
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && !runBox.hidden) {
        runBox.hidden = true;
        return;
      }
      const isWinOrAlt = (e.metaKey || e.altKey) && !e.ctrlKey && !e.shiftKey;
      if (!isWinOrAlt) return;

      if (e.code === "KeyI") {
        e.preventDefault();
        e.stopPropagation();
        runBox.hidden = true;
        triggerApp("settings");
      } else if (e.code === "KeyR") {
        e.preventDefault();
        e.stopPropagation();
        openRunDialog();
      }
    },
    true
  );
})();
