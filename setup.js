(function () {
  const KEY = "win11_26h2_state_v1";
  const btn = document.getElementById("w11-install-btn");
  const setup = document.getElementById("w11-setup");
  const desktop = document.getElementById("w11-desktop");
  const bar = document.getElementById("w11-setup-bar");
  const status = document.getElementById("w11-setup-status");

  if (!btn || !setup || !desktop) return;

  btn.onclick = function () {
    const userEl = document.getElementById("w11-user");
    const hostEl = document.getElementById("w11-host");
    const themeEl = document.getElementById("w11-theme");

    const nextState = {
      user: (userEl && userEl.value.trim()) || "Bao Long",
      host: (hostEl && hostEl.value.trim().toUpperCase()) || "WIN11PRO-26H2",
      theme: (themeEl && themeEl.value) || "dark",
    };

    btn.disabled = true;
    const steps = [
      "Đang chuẩn bị gói Windows 11 Pro 26H2 (Build 28000)...",
      "Đang áp dụng cấu hình Taskbar & Start mặc định...",
      "Đang hoàn tất tài khoản " + nextState.user + "...",
    ];

    let i = 0;
    const timer = setInterval(function () {
      if (i >= steps.length) {
        clearInterval(timer);
        btn.disabled = false;
        localStorage.setItem(KEY, JSON.stringify(nextState));

        if (typeof window.bootDesktop === "function") {
          window.bootDesktop(nextState);
          return;
        }

        setup.classList.remove("active");
        desktop.classList.add("active");
        desktop.classList.remove("theme-dark", "theme-light");
        desktop.classList.add(nextState.theme === "light" ? "theme-light" : "theme-dark");
        const userLabel = document.getElementById("w11-start-user");
        if (userLabel) userLabel.textContent = nextState.user;
        return;
      }

      if (status) status.textContent = steps[i];
      i += 1;
      if (bar) bar.style.width = Math.round((i / steps.length) * 100) + "%";
    }, 240);
  };
})();
(function fillIconsFallback() {
  const ns = "http://w3.org";
  const make = function (tag, attrs) {
    const el = document.createElementNS(ns, tag);
    Object.keys(attrs).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    return el;
  };

  document.querySelectorAll(".d-ico-slot").forEach(function (slot) {
    if (slot.firstChild) return;
    const kind = slot.dataset.svg || "PC";
    const size = slot.dataset.size || "38";
    const svg = make("svg", { viewBox: "0 0 48 48", width: size, height: size, "aria-hidden": "true" });

    if (kind === "PC") {
      svg.appendChild(make("rect", { x: 6, y: 8, width: 36, height: 24, rx: 2, fill: "#1e88e5", stroke: "#d8f0ff", "stroke-width": 2 }));
      svg.appendChild(make("rect", { x: 10, y: 12, width: 28, height: 16, fill: "#64b5f6" }));
      svg.appendChild(make("rect", { x: 18, y: 32, width: 12, height: 4, fill: "#cfd8dc" }));
      svg.appendChild(make("rect", { x: 13, y: 36, width: 22, height: 3, rx: 1, fill: "#90a4ae" }));
    } else if (kind === "FE") {
      svg.appendChild(make("path", { d: "M6 12h14l4 4h18v22H6z", fill: "#f4b400", stroke: "#ffe082", "stroke-width": 1.6 }));
      svg.appendChild(make("rect", { x: 6, y: 18, width: 36, height: 20, rx: 2, fill: "#ffd54f" }));
      svg.appendChild(make("rect", { x: 16, y: 26, width: 16, height: 12, fill: "#1e88e5" }));
    } else if (kind === "PS") {
      svg.appendChild(make("rect", { x: 6, y: 9, width: 36, height: 30, rx: 3, fill: "#012456", stroke: "#7fb3ff", "stroke-width": 2 }));
      svg.appendChild(make("path", { d: "M14 19l8 5-8 5", fill: "none", stroke: "#ffffff", "stroke-width": 2.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      svg.appendChild(make("line", { x1: 25, y1: 29, x2: 34, y2: 29, stroke: "#ffffff", "stroke-width": 2.8, "stroke-linecap": "round" }));
    } else if (kind === "NP") {
      svg.appendChild(make("rect", { x: 10, y: 7, width: 28, height: 34, rx: 2.5, fill: "#f5f9ff", stroke: "#90a4ae", "stroke-width": 2 }));
      svg.appendChild(make("rect", { x: 10, y: 7, width: 28, height: 7, fill: "#29b6f6" }));
      svg.appendChild(make("line", { x1: 15, y1: 21, x2: 33, y2: 21, stroke: "#607d8b", "stroke-width": 2 }));
      svg.appendChild(make("line", { x1: 15, y1: 27, x2: 33, y2: 27, stroke: "#607d8b", "stroke-width": 2 }));
      svg.appendChild(make("line", { x1: 15, y1: 33, x2: 27, y2: 33, stroke: "#607d8b", "stroke-width": 2 }));
    } else if (kind === "EDGE") {
      svg.appendChild(make("circle", { cx: 24, cy: 24, r: 17, fill: "#0c64b8" }));
      svg.appendChild(make("path", { d: "M11 24.5a13 13 0 0 1 25.4-3.6c-1.3 5.2-6.1 8.4-11.5 8.4-4 0-7.2-2-7.2-4.8 0-2.3 1.9-4 4.5-4 2.1 0 3.7 1.1 4.1 2.8 3.5-.6 6-3.2 6-6.5A13.5 13.5 0 0 0 11 24.5Z", fill: "#32d2b4" }));
    } else if (kind === "STORE") {
      svg.appendChild(make("path", { d: "M17 15v-3a7 7 0 0 1 14 0v3", fill: "none", stroke: "#cfd8dc", "stroke-width": 2.8 }));
      svg.appendChild(make("rect", { x: 8, y: 15, width: 32, height: 25, rx: 3, fill: "#f3f4f6" }));
      svg.appendChild(make("rect", { x: 17, y: 22, width: 6, height: 6, fill: "#f25022" }));
      svg.appendChild(make("rect", { x: 25, y: 22, width: 6, height: 6, fill: "#7fba00" }));
      svg.appendChild(make("rect", { x: 17, y: 30, width: 6, height: 6, fill: "#00a4ef" }));
      svg.appendChild(make("rect", { x: 25, y: 30, width: 6, height: 6, fill: "#ffb900" }));
    } else {
      svg.appendChild(make("circle", { cx: 24, cy: 24, r: 14, fill: "none", stroke: "#90caf9", "stroke-width": 6, "stroke-dasharray": "6 5" }));
      svg.appendChild(make("circle", { cx: 24, cy: 24, r: 9, fill: "#1565c0", stroke: "#e3f2fd", "stroke-width": 2.5 }));
      svg.appendChild(make("circle", { cx: 24, cy: 24, r: 3.5, fill: "#e3f2fd" }));
    }
    slot.appendChild(svg);
  });
})();
