(function () {
  const SVG_NS = "http://" + "www.w3.org" + "/2000/svg";

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    return node;
  }

  function makeWallpaperSvg(kind) {
    const svg = svgEl("svg", {
      viewBox: "0 0 320 180",
      preserveAspectRatio: "xMidYMid slice",
      class: "sv-fill-svg",
      "aria-hidden": "true",
    });

    if (kind === "bloom-light") {
      svg.appendChild(svgEl("rect", { width: 320, height: 180, fill: "#d8ebff" }));
      svg.appendChild(svgEl("ellipse", { cx: 160, cy: 108, rx: 92, ry: 54, fill: "#60a5fa", opacity: 0.72 }));
      svg.appendChild(svgEl("ellipse", { cx: 132, cy: 90, rx: 66, ry: 44, fill: "#3b82f6", opacity: 0.78 }));
      svg.appendChild(svgEl("ellipse", { cx: 188, cy: 84, rx: 58, ry: 42, fill: "#93c5fd", opacity: 0.85 }));
      svg.appendChild(svgEl("ellipse", { cx: 160, cy: 118, rx: 46, ry: 24, fill: "#eff6ff", opacity: 0.72 }));
    } else if (kind === "mountain") {
      svg.appendChild(svgEl("rect", { width: 320, height: 180, fill: "#b8c7d9" }));
      svg.appendChild(svgEl("rect", { y: 98, width: 320, height: 82, fill: "#475569" }));
      svg.appendChild(svgEl("polygon", { points: "18,180 128,46 244,180", fill: "#1e293b" }));
      svg.appendChild(svgEl("polygon", { points: "128,46 96,86 128,78 158,88", fill: "#f8fafc" }));
      svg.appendChild(svgEl("polygon", { points: "148,180 242,68 320,164 320,180", fill: "#334155" }));
    } else if (kind === "violet") {
      svg.appendChild(svgEl("rect", { width: 320, height: 180, fill: "#140f2d" }));
      svg.appendChild(svgEl("path", { d: "M-10,145 Q95,25 215,112 T335,62 L335,180 L-10,180 Z", fill: "#6d28d9", opacity: 0.58 }));
      svg.appendChild(svgEl("path", { d: "M-10,165 Q125,75 235,135 T335,95 L335,180 L-10,180 Z", fill: "#ec4899", opacity: 0.48 }));
    } else if (kind === "petal") {
      svg.appendChild(svgEl("rect", { width: 320, height: 180, fill: "#161118" }));
      svg.appendChild(svgEl("ellipse", { cx: 168, cy: 102, rx: 86, ry: 32, transform: "rotate(-26 168 102)", fill: "#e11d48", opacity: 0.85 }));
      svg.appendChild(svgEl("ellipse", { cx: 158, cy: 96, rx: 68, ry: 24, transform: "rotate(22 158 96)", fill: "#fb7185", opacity: 0.78 }));
      svg.appendChild(svgEl("ellipse", { cx: 176, cy: 112, rx: 52, ry: 18, transform: "rotate(-6 176 112)", fill: "#f59e0b", opacity: 0.72 }));
    } else if (kind === "coast") {
      svg.appendChild(svgEl("rect", { width: 320, height: 180, fill: "#bae6fd" }));
      svg.appendChild(svgEl("rect", { y: 78, width: 320, height: 52, fill: "#0284c7" }));
      svg.appendChild(svgEl("path", { d: "M0,126 Q140,108 320,136 L320,180 L0,180 Z", fill: "#e5cfa3" }));
      svg.appendChild(svgEl("path", { d: "M0,124 Q140,104 320,132", fill: "none", stroke: "#f8fafc", "stroke-width": 4, opacity: 0.85 }));
    } else {
      svg.appendChild(svgEl("rect", { width: 320, height: 180, fill: "#051433" }));
      svg.appendChild(svgEl("ellipse", { cx: 162, cy: 112, rx: 98, ry: 56, fill: "#1d4ed8", opacity: 0.72 }));
      svg.appendChild(svgEl("ellipse", { cx: 132, cy: 92, rx: 68, ry: 44, fill: "#2563eb", opacity: 0.85 }));
      svg.appendChild(svgEl("ellipse", { cx: 186, cy: 86, rx: 58, ry: 42, fill: "#38bdf8", opacity: 0.78 }));
      svg.appendChild(svgEl("ellipse", { cx: 160, cy: 116, rx: 42, ry: 22, fill: "#93c5fd", opacity: 0.65 }));
    }

    return svg;
  }

  function makeWifiSvg() {
    const svg = svgEl("svg", {
      viewBox: "0 0 48 48",
      width: 30,
      height: 30,
      "aria-hidden": "true",
    });
    svg.appendChild(svgEl("path", { d: "M6 18a26 26 0 0 1 36 0", fill: "none", stroke: "#4cc2ff", "stroke-width": 4, "stroke-linecap": "round" }));
    svg.appendChild(svgEl("path", { d: "M12.5 25a16.5 16.5 0 0 1 23 0", fill: "none", stroke: "#4cc2ff", "stroke-width": 4, "stroke-linecap": "round" }));
    svg.appendChild(svgEl("path", { d: "M19 32a7.5 7.5 0 0 1 10 0", fill: "none", stroke: "#4cc2ff", "stroke-width": 4, "stroke-linecap": "round" }));
    svg.appendChild(svgEl("circle", { cx: 24, cy: 38, r: 2.8, fill: "#4cc2ff" }));
    return svg;
  }

  function makePhoneSvg() {
    const svg = svgEl("svg", {
      viewBox: "0 0 44 68",
      width: 38,
      height: 58,
      "aria-hidden": "true",
    });
    svg.appendChild(svgEl("rect", { x: 4, y: 2, width: 36, height: 64, rx: 6, fill: "#0f172a", stroke: "#64748b", "stroke-width": 2 }));
    svg.appendChild(svgEl("rect", { x: 7, y: 6, width: 30, height: 54, rx: 3.5, fill: "#0ea5e9" }));
    svg.appendChild(svgEl("path", { d: "M7 42 Q22 26 37 38 L37 60 L7 60 Z", fill: "#1d4ed8", opacity: 0.78 }));
    svg.appendChild(svgEl("circle", { cx: 22, cy: 9.5, r: 1.4, fill: "#0f172a" }));
    svg.appendChild(svgEl("rect", { x: 16, y: 56.5, width: 12, height: 1.8, rx: 1, fill: "#e0f2fe", opacity: 0.85 }));
    return svg;
  }

  const labelToKind = {
    "Bloom Tối": "bloom-dark",
    "Bloom Sáng": "bloom-light",
    "Đỉnh núi": "mountain",
    "Ánh tím": "violet",
    "Cánh hoa": "petal",
    "Bờ biển": "coast",
  };

  function getSavedThemeKind() {
    try {
      const saved = JSON.parse(localStorage.getItem("win11_26h2_settings_core_v1") || "{}");
      return saved.themeId || "bloom-dark";
    } catch {
      return "bloom-dark";
    }
  }

  function enhanceSettingsVisuals(shell) {
    if (!shell) return;
    const currentKind = getSavedThemeKind();

    shell.querySelectorAll(".stg-wall-tile").forEach((tile) => {
      if (tile.querySelector(".sv-fill-svg")) return;
      const kind = labelToKind[tile.title] || "bloom-dark";
      tile.insertBefore(makeWallpaperSvg(kind), tile.firstChild);
    });

    shell.querySelectorAll(".stg-hero-thumb, .stgp-pers-preview").forEach((box) => {
      box.textContent = "";
      box.appendChild(makeWallpaperSvg(currentKind));
    });

    shell.querySelectorAll(".stgp-wifi-circle").forEach((circle) => {
      circle.textContent = "";
      circle.appendChild(makeWifiSvg());
    });

    shell.querySelectorAll(".stgp-phone-ico").forEach((phone) => {
      phone.textContent = "";
      phone.classList.add("sv-phone-clean");
      phone.appendChild(makePhoneSvg());
    });
  }

  function bindShell(shell) {
    if (!shell || shell.dataset.svBound === "1") return;
    shell.dataset.svBound = "1";
    const schedule = () => setTimeout(() => enhanceSettingsVisuals(shell), 15);
    shell.addEventListener("click", schedule);
    schedule();
  }

  const origBuildSettings = window.buildSettings;
  if (typeof origBuildSettings === "function") {
    window.buildSettings = function () {
      const shell = origBuildSettings();
      bindShell(shell);
      return shell;
    };
  }

  document.querySelectorAll(".stg-shell").forEach(bindShell);
})();
