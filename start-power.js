(function () {
  const SVG_NS = "http://" + "www.w3.org" + "/2000/svg";
  const startMenu = document.getElementById("w11-start-menu");
  const desktop = document.getElementById("w11-desktop");
  if (!startMenu || !desktop) return;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    return node;
  }

  function makeIcon(kind) {
    const svg = svgEl("svg", {
      viewBox: "0 0 20 20",
      width: 17,
      height: 17,
      class: "spw-ico",
      "aria-hidden": "true",
    });

    if (kind === "power") {
      svg.appendChild(
        svgEl("path", {
          d: "M10 3v6M6.2 5.4a6.2 6.2 0 1 0 7.6 0",
          fill: "none",
          stroke: "#f3f4f6",
          "stroke-width": 1.4,
          "stroke-linecap": "round",
        })
      );
    } else if (kind === "lock") {
      svg.appendChild(
        svgEl("rect", {
          x: 4.5,
          y: 9,
          width: 11,
          height: 8,
          rx: 1.6,
          fill: "none",
          stroke: "#f3f4f6",
          "stroke-width": 1.35,
        })
      );
      svg.appendChild(
        svgEl("path", {
          d: "M6.8 9V6.6a3.2 3.2 0 0 1 6.4 0V9",
          fill: "none",
          stroke: "#f3f4f6",
          "stroke-width": 1.35,
          "stroke-linecap": "round",
        })
      );
      svg.appendChild(svgEl("circle", { cx: 10, cy: 13, r: 1, fill: "#f3f4f6" }));
    } else if (kind === "sleep") {
      svg.appendChild(
        svgEl("path", {
          d: "M12.8 3.6a6.5 6.5 0 1 0 3.6 10.6A5.6 5.6 0 0 1 12.8 3.6Z",
          fill: "none",
          stroke: "#f3f4f6",
          "stroke-width": 1.35,
          "stroke-linejoin": "round",
        })
      );
    } else if (kind === "restart") {
      svg.appendChild(
        svgEl("path", {
          d: "M15.8 9.2A6 6 0 1 0 14.4 14M16 4.8v4.4h-4.4",
          fill: "none",
          stroke: "#f3f4f6",
          "stroke-width": 1.35,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
    } else {
      svg.appendChild(
        svgEl("path", {
          d: "M4 10a6 6 0 1 0 1.8-4.3L4 7.5M4 3.8v3.7h3.7",
          fill: "none",
          stroke: "#7dd3fc",
          "stroke-width": 1.35,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
    }
    return svg;
  }

  const oldResetBtn = Array.from(startMenu.querySelectorAll("button")).find((b) =>
    b.textContent.toLowerCase().includes("cài lại windows")
  );
  if (!oldResetBtn || !oldResetBtn.parentElement) return;

  oldResetBtn.hidden = true;
  oldResetBtn.style.setProperty("display", "none", "important");

  const anchorWrap = el("div", "spw-wrap");
  const powerBtn = el("button", "spw-power-btn");
  powerBtn.type = "button";
  powerBtn.title = "Nguồn";
  powerBtn.setAttribute("aria-label", "Nguồn");
  powerBtn.appendChild(makeIcon("power"));

  const popup = el("div", "spw-menu");
  popup.hidden = true;

  const stateScreen = el("div", "spw-screen");
  stateScreen.hidden = true;

  const spinner = el("div", "spw-dots");
  spinner.hidden = true;
  for (let i = 0; i < 6; i += 1) {
    const dot = el("span", "spw-dot");
    dot.style.setProperty("--i", String(i));
    spinner.appendChild(dot);
  }

  const stateTitle = el("div", "spw-screen-title");
  const stateSub = el("div", "spw-screen-sub");
  const wakeBtn = el("button", "spw-wake-btn", "Bật lại máy");
  wakeBtn.type = "button";
  stateScreen.appendChild(spinner);
  stateScreen.appendChild(stateTitle);
  stateScreen.appendChild(stateSub);
  stateScreen.appendChild(wakeBtn);
  desktop.appendChild(stateScreen);

  let restartTimer = null;

  function showPowerOverlay(title, sub, showWake, withSpinner) {
    if (restartTimer) {
      clearInterval(restartTimer);
      restartTimer = null;
    }
    popup.hidden = true;
    startMenu.hidden = true;
    spinner.hidden = !withSpinner;
    stateTitle.textContent = title;
    stateSub.textContent = sub;
    wakeBtn.hidden = !showWake;
    stateScreen.hidden = false;
  }

  function runRestartSequence() {
    const isUpdateBoot = Math.random() < 0.35;
    if (!isUpdateBoot) {
      showPowerOverlay("Restarting", "", false, true);
      restartTimer = setInterval(() => {
        clearInterval(restartTimer);
        restartTimer = null;
        stateScreen.hidden = true;
      }, 2200);
      return;
    }

    let pct = 12;
    showPowerOverlay(
      "Updates are underway · " + pct + "%",
      "Please keep your computer on",
      false,
      true
    );
    restartTimer = setInterval(() => {
      pct += 22;
      if (pct < 100) {
        stateTitle.textContent = "Updates are underway · " + pct + "%";
        return;
      }
      if (pct === 100) {
        stateTitle.textContent = "Restarting";
        stateSub.textContent = "";
        return;
      }
      clearInterval(restartTimer);
      restartTimer = null;
      stateScreen.hidden = true;
    }, 650);
  }

  wakeBtn.addEventListener("click", () => {
    stateScreen.hidden = true;
  });

  const actions = [
    {
      icon: "lock",
      label: "Khóa",
      run: () => {
        popup.hidden = true;
        startMenu.hidden = true;
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "l", altKey: true }));
      },
    },
    {
      icon: "sleep",
      label: "Ngủ",
      run: () => showPowerOverlay("Đang ở chế độ Ngủ", "Nhấn nút bên dưới để đánh thức màn hình.", true, false),
    },
    {
      icon: "power",
      label: "Tắt máy",
      run: () => showPowerOverlay("Đã tắt nguồn mô phỏng", "Nhấn nút nguồn bên dưới để mở lại phiên làm việc.", true, false),
    },
    {
      icon: "restart",
      label: "Khởi động lại",
      run: runRestartSequence,
    },
    {
      sep: true,
    },
    {
      icon: "reinstall",
      label: "Cài lại Windows",
      run: () => {
        popup.hidden = true;
        startMenu.hidden = true;
        oldResetBtn.click();
      },
    },
  ];

  actions.forEach((entry) => {
    if (entry.sep) {
      popup.appendChild(el("div", "spw-sep"));
      return;
    }
    const row = el("button", "spw-item");
    row.type = "button";
    row.appendChild(makeIcon(entry.icon));
    row.appendChild(el("span", null, entry.label));
    row.addEventListener("click", (e) => {
      e.stopPropagation();
      entry.run();
    });
    popup.appendChild(row);
  });

  powerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    popup.hidden = !popup.hidden;
  });

  anchorWrap.appendChild(popup);
  anchorWrap.appendChild(powerBtn);
  oldResetBtn.parentElement.appendChild(anchorWrap);

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".spw-wrap")) {
      popup.hidden = true;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") popup.hidden = true;
  });
})();
