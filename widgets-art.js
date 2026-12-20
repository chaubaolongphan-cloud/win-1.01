(function () {
  const SVG_NS = "http://" + "www.w3.org" + "/2000/svg";
  const panel = document.querySelector(".w11-widgets-panel");
  if (!panel) return;

  function svgNode(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    return node;
  }

  function makeBannerArt(kind) {
    const svg = svgNode("svg", {
      viewBox: "0 0 640 240",
      preserveAspectRatio: "xMidYMid slice",
      class: "wg-art-svg",
      "aria-hidden": "true",
    });

    const palettes = {
      culture: { bg: "#1d2738", c1: "#3b82f6", c2: "#f59e0b", c3: "#e2e8f0" },
      sports: { bg: "#0f2e22", c1: "#16a34a", c2: "#facc15", c3: "#dcfce7" },
      energy: { bg: "#2b2118", c1: "#ea580c", c2: "#38bdf8", c3: "#fed7aa" },
      life: { bg: "#1f2238", c1: "#6366f1", c2: "#2dd4bf", c3: "#e0e7ff" },
    };
    const p = palettes[kind] || palettes.culture;

    svg.appendChild(svgNode("rect", { width: 640, height: 240, fill: p.bg }));

    if (kind === "culture") {
      svg.appendChild(svgNode("circle", { cx: 470, cy: 74, r: 58, fill: p.c2, opacity: 0.28 }));
      svg.appendChild(svgNode("polygon", { points: "300,240 430,85 565,240", fill: p.c1, opacity: 0.42 }));
      svg.appendChild(svgNode("polygon", { points: "440,240 545,112 640,240", fill: p.c3, opacity: 0.16 }));
    } else if (kind === "sports") {
      svg.appendChild(svgNode("circle", { cx: 470, cy: 112, r: 66, fill: "none", stroke: p.c3, "stroke-width": 4, opacity: 0.25 }));
      svg.appendChild(svgNode("line", { x1: 350, y1: 0, x2: 350, y2: 240, stroke: p.c3, "stroke-width": 3, opacity: 0.2 }));
      svg.appendChild(svgNode("circle", { cx: 470, cy: 112, r: 18, fill: p.c2, opacity: 0.55 }));
    } else if (kind === "energy") {
      svg.appendChild(svgNode("polygon", { points: "475,26 420,130 468,130 448,214 532,102 480,102", fill: p.c2, opacity: 0.48 }));
      svg.appendChild(svgNode("circle", { cx: 476, cy: 118, r: 74, fill: p.c1, opacity: 0.2 }));
    } else {
      svg.appendChild(svgNode("path", { d: "M0,185 Q180,120 360,175 T640,145 L640,240 L0,240 Z", fill: p.c1, opacity: 0.36 }));
      svg.appendChild(svgNode("circle", { cx: 485, cy: 76, r: 34, fill: p.c2, opacity: 0.45 }));
    }
    return svg;
  }

  function detectKind(text) {
    const t = (text || "").toLowerCase();
    if (t.includes("bóng đá") || t.includes("thể thao")) return "sports";
    if (t.includes("năng lượng") || t.includes("kinh tế")) return "energy";
    if (t.includes("bình dương") || t.includes("đời sống")) return "life";
    return "culture";
  }

  function decorateDiscover() {
    const hero = panel.querySelector(".wg-hero-slide");
    if (hero && !hero.querySelector(".wg-art-svg")) {
      const titleEl = hero.querySelector(".wg-hero-title");
      hero.insertBefore(makeBannerArt(detectKind(titleEl && titleEl.textContent)), hero.firstChild);
    }

    panel.querySelectorAll(".wg-news-card").forEach((card) => {
      if (card.querySelector(".wg-news-thumb")) return;
      const thumb = document.createElement("div");
      thumb.className = "wg-news-thumb";
      thumb.appendChild(makeBannerArt(detectKind(card.textContent)));
      card.insertBefore(thumb, card.firstChild);
    });
  }

  function scheduleDecorate() {
    setTimeout(decorateDiscover, 0);
  }

  panel.addEventListener("click", (e) => {
    if (e.target.closest(".wg-rail-btn, .wg-slide-btn, .wg-pill-btn, .wg-icon-btn")) {
      scheduleDecorate();
    }
  });

  const weatherTrigger = document.querySelector(".tb-weather");
  if (weatherTrigger) {
    weatherTrigger.addEventListener("click", scheduleDecorate);
  }
})();
