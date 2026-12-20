(function () {
  const SVG_NS = "http://" + "www.w3.org" + "/2000/svg";
  const desktop = document.getElementById("w11-desktop");
  const workspace = document.getElementById("w11-workspace");
  if (!desktop || !workspace) return;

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
      width: 16,
      height: 16,
      class: "dctx-ico",
      "aria-hidden": "true",
    });

    if (kind === "view") {
      [
        [3.2, 3.2],
        [10.8, 3.2],
        [3.2, 10.8],
        [10.8, 10.8],
      ].forEach(([x, y]) => {
        svg.appendChild(
          svgEl("rect", { x, y, width: 6, height: 6, rx: 1.5, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 })
        );
      });
    } else if (kind === "sort") {
      svg.appendChild(
        svgEl("path", {
          d: "M6.5 4v12M3.5 7l3-3 3 3M13.5 16V4M10.5 13l3 3 3-3",
          fill: "none",
          stroke: "#e5e7eb",
          "stroke-width": 1.3,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
    } else if (kind === "refresh") {
      svg.appendChild(
        svgEl("path", {
          d: "M15.8 9.2A6 6 0 1 0 14.5 14M16 4.8v4.4h-4.4",
          fill: "none",
          stroke: "#e5e7eb",
          "stroke-width": 1.3,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
    } else if (kind === "paste") {
      svg.appendChild(
        svgEl("rect", { x: 4, y: 4.5, width: 9.5, height: 11.5, rx: 1.4, fill: "none", stroke: "#71717a", "stroke-width": 1.3 })
      );
      svg.appendChild(
        svgEl("rect", { x: 8.5, y: 7.5, width: 7.5, height: 9, rx: 1.2, fill: "#232528", stroke: "#71717a", "stroke-width": 1.3 })
      );
    } else if (kind === "new") {
      svg.appendChild(svgEl("circle", { cx: 10, cy: 10, r: 6.8, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(
        svgEl("path", { d: "M10 6.8v6.4M6.8 10h6.4", stroke: "#e5e7eb", "stroke-width": 1.3, "stroke-linecap": "round" })
      );
    } else if (kind === "display") {
      svg.appendChild(
        svgEl("rect", { x: 2.5, y: 3.5, width: 14, height: 10, rx: 1.4, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 })
      );
      svg.appendChild(svgEl("path", { d: "M6.5 16h6", stroke: "#e5e7eb", "stroke-width": 1.3, "stroke-linecap": "round" }));
      svg.appendChild(svgEl("circle", { cx: 14.5, cy: 13.5, r: 2.6, fill: "#38bdf8" }));
    } else if (kind === "personalize") {
      svg.appendChild(
        svgEl("path", {
          d: "M14.8 3.6a1.6 1.6 0 0 1 2.2 2.2l-7.2 7.2-2.9.7.7-2.9 7.2-7.2Z",
          fill: "none",
          stroke: "#e5e7eb",
          "stroke-width": 1.3,
          "stroke-linejoin": "round",
        })
      );
      svg.appendChild(svgEl("path", { d: "M4.5 15.5c.4-1.5 1.7-2 2.8-1.3.7 1.1.2 2.4-1.3 2.8-.9.2-1.7-.6-1.5-1.5Z", fill: "#38bdf8" }));
    } else if (kind === "ext") {
      svg.appendChild(svgEl("rect", { x: 3.2, y: 3.2, width: 6, height: 6, rx: 1, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(svgEl("rect", { x: 10.8, y: 10.8, width: 6, height: 6, rx: 1, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(svgEl("rect", { x: 3.2, y: 10.8, width: 6, height: 6, rx: 1, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(svgEl("rect", { x: 11.2, y: 2.8, width: 5.5, height: 5.5, rx: 1, transform: "rotate(12 14 5.5)", fill: "#38bdf8" }));
    } else if (kind === "customize") {
      svg.appendChild(svgEl("rect", { x: 3, y: 3.5, width: 11.5, height: 13, rx: 1.4, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(svgEl("path", { d: "M5.5 7h6.5M5.5 10h6.5M5.5 13h4", stroke: "#e5e7eb", "stroke-width": 1.2, "stroke-linecap": "round" }));
      svg.appendChild(svgEl("circle", { cx: 14.5, cy: 13.5, r: 2.6, fill: "#38bdf8" }));
    } else if (kind === "terminal") {
      svg.appendChild(svgEl("rect", { x: 2.2, y: 3.5, width: 15.6, height: 13, rx: 2, fill: "#27272a", stroke: "#71717a", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("path", { d: "M5.5 7.5l3 2.5-3 2.5", fill: "none", stroke: "#f4f4f5", "stroke-width": 1.4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      svg.appendChild(svgEl("line", { x1: 10, y1: 12.8, x2: 14, y2: 12.8, stroke: "#f4f4f5", "stroke-width": 1.4, "stroke-linecap": "round" }));
    } else if (kind === "folder") {
      svg.appendChild(svgEl("path", { d: "M2.5 5.5h5.2l1.8 1.8h8v8.2h-15z", fill: "#f59e0b" }));
      svg.appendChild(svgEl("rect", { x: 2.5, y: 8.2, width: 15, height: 7.3, rx: 1.2, fill: "#fcd34d" }));
    } else if (kind === "zip") {
      svg.appendChild(svgEl("path", { d: "M2.5 5.5h5.2l1.8 1.8h8v8.2h-15z", fill: "#eab308" }));
      svg.appendChild(svgEl("rect", { x: 8.8, y: 7.3, width: 2.4, height: 8.2, fill: "#38bdf8" }));
    } else if (kind === "shortcut") {
      svg.appendChild(svgEl("rect", { x: 3, y: 3, width: 14, height: 14, rx: 2.2, fill: "#0284c7" }));
      svg.appendChild(svgEl("path", { d: "M7 13l6-6M8.5 7H13v4.5", fill: "none", stroke: "#ffffff", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    } else if (kind === "rtf") {
      svg.appendChild(svgEl("rect", { x: 3.5, y: 2.5, width: 13, height: 15, rx: 1.5, fill: "#f8fafc" }));
      svg.appendChild(svgEl("rect", { x: 2.2, y: 6.5, width: 8, height: 7, rx: 1, fill: "#1d4ed8" }));
      svg.appendChild(svgEl("line", { x1: 11, y1: 7.5, x2: 14.5, y2: 7.5, stroke: "#64748b", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("line", { x1: 11, y1: 10.5, x2: 14.5, y2: 10.5, stroke: "#64748b", "stroke-width": 1.2 }));
    } else if (kind === "txt") {
      svg.appendChild(svgEl("rect", { x: 3.8, y: 2.5, width: 12.4, height: 15, rx: 1.4, fill: "#e2e8f0" }));
      svg.appendChild(svgEl("line", { x1: 6.2, y1: 6.5, x2: 13.8, y2: 6.5, stroke: "#475569", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("line", { x1: 6.2, y1: 9.5, x2: 13.8, y2: 9.5, stroke: "#475569", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("line", { x1: 6.2, y1: 12.5, x2: 11.5, y2: 12.5, stroke: "#475569", "stroke-width": 1.2 }));
    } else if (kind === "tm") {
      svg.appendChild(svgEl("rect", { x: 2.5, y: 3.5, width: 15, height: 13, rx: 1.8, fill: "#0f172a", stroke: "#38bdf8", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("polyline", { points: "4.5,12.5 7.8,8.8 10.2,11 13.2,7 15.5,10", fill: "none", stroke: "#4cc2ff", "stroke-width": 1.5, "stroke-linejoin": "round" }));
    } else if (kind === "large") {
      svg.appendChild(svgEl("rect", { x: 3.2, y: 4, width: 13.6, height: 9.2, rx: 1.2, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(svgEl("line", { x1: 5.5, y1: 15.5, x2: 14.5, y2: 15.5, stroke: "#e5e7eb", "stroke-width": 1.3 }));
    } else if (kind === "medium") {
      svg.appendChild(svgEl("rect", { x: 5.5, y: 3.5, width: 9, height: 7.5, rx: 1.2, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(svgEl("line", { x1: 6, y1: 13.5, x2: 14, y2: 13.5, stroke: "#e5e7eb", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("line", { x1: 6, y1: 16, x2: 14, y2: 16, stroke: "#e5e7eb", "stroke-width": 1.2 }));
    } else if (kind === "auto") {
      svg.appendChild(svgEl("rect", { x: 3.2, y: 3.2, width: 13.6, height: 13.6, rx: 1.4, fill: "#0284c7", stroke: "#7dd3fc", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("polygon", { points: "10.8,5.2 7.2,10.5 9.8,10.5 9,14.8 12.8,9.4 10.2,9.4", fill: "#ffffff" }));
    } else if (kind === "grid") {
      svg.appendChild(svgEl("path", { d: "M5 3v14M3 5h14M15 5v10H5", fill: "none", stroke: "#e5e7eb", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("rect", { x: 7.5, y: 7.5, width: 5, height: 5, rx: 0.8, fill: "none", stroke: "#38bdf8", "stroke-width": 1.2 }));
    } else if (kind === "showdesk") {
      svg.appendChild(svgEl("rect", { x: 2.8, y: 4, width: 14.4, height: 10.5, rx: 1.5, fill: "none", stroke: "#e5e7eb", "stroke-width": 1.3 }));
      svg.appendChild(svgEl("path", { d: "M6 12a4 4 0 0 1 8 0", fill: "none", stroke: "#38bdf8", "stroke-width": 1.3 }));
    } else if (kind === "blank") {
      /* Giữ cột icon thẳng hàng như ảnh 4 và ảnh 5 */
    } else {
      svg.appendChild(
        svgEl("path", {
          d: "M10.5 4.5H5a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 5 16.5h9a1.5 1.5 0 0 0 1.5-1.5V9.5",
          fill: "none",
          stroke: "#e5e7eb",
          "stroke-width": 1.3,
          "stroke-linecap": "round",
        })
      );
      svg.appendChild(
        svgEl("path", {
          d: "M11.5 3.5h5v5M16.5 3.5 9.5 10.5",
          fill: "none",
          stroke: "#e5e7eb",
          "stroke-width": 1.3,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
    }
    return svg;
  }

  let iconMode = "medium";
  let autoArrange = false;
  let alignGrid = false;
  let iconsVisible = true;
  let sortAsc = true;
  let showExtGroup = true;
  let lastCoords = { x: 120, y: 120 };

  const menu = el("div", "dctx-menu");
  menu.hidden = true;
  const subMenu = el("div", "dctx-menu dctx-submenu");
  subMenu.hidden = true;
  desktop.appendChild(menu);
  desktop.appendChild(subMenu);

  function closeMenus() {
    menu.hidden = true;
    subMenu.hidden = true;
  }

  function hideOtherPopups() {
    ["w11-start-menu", "w11-search-menu", "w11-quick-panel"].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.hidden = true;
    });
document
.querySelectorAll(".w11-ctx-menu, .w11-cal-panel, .w11-widgets-panel, .ai-side-panel, .wc-winx, .wc-tray-pop, .wc-tb-ctx")
.forEach((n) => {
n.hidden = true;
});
}
function openSettingsSection(sectionName) {
closeMenus();
const st = document.querySelector('[data-open="settings"]');
if (st) st.click();
setTimeout(() => {
const nav = Array.from(document.querySelectorAll(".stg-nav-item")).find(
(b) => b.textContent.trim() === sectionName
);
if (nav) nav.click();
}, 35);
}
function setDesktopIconSize(mode, px) {
iconMode = mode;
const grid = workspace.querySelector(".desktop-icons");
if (!grid) return;
grid.querySelectorAll(".d-ico-slot svg").forEach((svg) => {
svg.setAttribute("width", String(px));
svg.setAttribute("height", String(px));
});
}
function sortDesktopIcons(byName) {
const grid = workspace.querySelector(".desktop-icons");
if (!grid) return;
const nodes = Array.from(grid.children);
nodes.sort((a, b) => {
const ta = a.textContent.trim();
const tb = b.textContent.trim();
if (!byName) return ta.length - tb.length;
return sortAsc ? ta.localeCompare(tb) : tb.localeCompare(ta);
});
if (byName) sortAsc = !sortAsc;
nodes.forEach((n) => grid.appendChild(n));
}
function getViewItems() {
return [
{ mark: iconMode === "large" ? "•" : "", icon: "large", label: "Biểu tượng lớn", shortcut: "Ctrl+Shift+2", run: () => setDesktopIconSize("large", 46) },
{ mark: iconMode === "medium" ? "•" : "", icon: "medium", label: "Biểu tượng trung bình", shortcut: "Ctrl+Shift+3", run: () => setDesktopIconSize("medium", 38) },
{ mark: iconMode === "small" ? "•" : "", icon: "view", label: "Biểu tượng nhỏ", shortcut: "Ctrl+Shift+4", run: () => setDesktopIconSize("small", 28) },
{ sep: true },
{
mark: autoArrange ? "✓" : "",
icon: "auto",
label: "Tự động sắp đặt biểu tượng",
run: () => {
autoArrange = !autoArrange;
if (autoArrange) sortDesktopIcons(true);
},
},
{
mark: alignGrid ? "✓" : "",
icon: "grid",
label: "Căn biểu tượng theo lưới",
run: () => {
alignGrid = !alignGrid;
},
},
{
mark: iconsVisible ? "✓" : "",
icon: "showdesk",
label: "Hiện các biểu tượng trên bàn làm việc",
run: () => {
iconsVisible = !iconsVisible;
const grid = workspace.querySelector(".desktop-icons");
if (grid) grid.style.visibility = iconsVisible ? "visible" : "hidden";
},
},
];
}
function getNewItems() {
const openFE = () => {
const fe = document.querySelector('[data-open="explorer"]');
if (fe) fe.click();
};
const openNP = () => {
const np = document.querySelector('[data-open="notepad"]');
if (np) np.click();
};
return [
{ icon: "folder", label: "Cặp", run: openFE },
{ icon: "shortcut", label: "Lối tắt", run: openFE },
{ icon: "rtf", label: "Tệp RTF", run: openNP },
{ icon: "txt", label: "Tài liệu văn bản", run: openNP },
{ icon: "zip", label: "Cặp Nén (zipped)", run: openFE },
];
}
function openSubmenu(anchorRow, items, widthPx) {
subMenu.textContent = "";
subMenu.style.width = (widthPx || 248) + "px";
const hasMarks = items.some((it) => it.mark);
items.forEach((entry) => {
if (entry.sep) {
subMenu.appendChild(el("div", "dctx-sep"));
return;
}
const b = el("button", "dctx-row");
b.type = "button";
if (hasMarks) {
b.appendChild(el("span", "dctx-mark", entry.mark || ""));
}
b.appendChild(makeIcon(entry.icon || "blank"));
b.appendChild(el("span", "dctx-label", entry.label));
if (entry.shortcut) {
b.appendChild(el("span", "dctx-right", entry.shortcut));
}
b.addEventListener("click", () => {
closeMenus();
if (entry.run) entry.run();
});
subMenu.appendChild(b);
});
const rect = anchorRow.getBoundingClientRect();
subMenu.hidden = false;
const sw = widthPx || 248;
const left = rect.right + sw > window.innerWidth - 8 ? Math.max(8, rect.left - sw - 4) : rect.right + 4;
const top = Math.min(rect.top - 4, window.innerHeight - subMenu.offsetHeight - 10);
subMenu.style.left = left + "px";
subMenu.style.top = Math.max(8, top) + "px";
}
function addSep() {
menu.appendChild(el("div", "dctx-sep"));
}
function addItem(opts) {
const row = el("button", "dctx-row" + (opts.disabled ? " disabled" : ""));
row.type = "button";
row.disabled = Boolean(opts.disabled);
row.appendChild(makeIcon(opts.icon || "blank"));
row.appendChild(el("span", "dctx-label", opts.label));
if (opts.shortcut) {
row.appendChild(el("span", "dctx-right", opts.shortcut));
} else if (opts.children) {
row.appendChild(el("span", "dctx-right dctx-chev", ">"));
row.addEventListener("mouseenter", () => openSubmenu(row, opts.children, opts.subWidth));
row.addEventListener("click", (e) => {
e.stopPropagation();
openSubmenu(row, opts.children, opts.subWidth);
});
} else {
row.addEventListener("mouseenter", () => {
subMenu.hidden = true;
});
}
    if (opts.onClick && !opts.disabled) {
      row.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!opts.keepOpen) closeMenus();
        opts.onClick();
      });
    }
menu.appendChild(row);
}
function refreshDesktopGrid() {
const grid = workspace.querySelector(".desktop-icons");
if (!grid) return;
grid.style.opacity = "0.25";
setTimeout(() => {
grid.style.opacity = "1";
}, 120);
}
function renderMainMenu() {
menu.classList.remove("dctx-classic");
menu.textContent = "";
addItem({ icon: "view", label: "Xem", children: getViewItems(), subWidth: 274 });
addItem({
icon: "sort",
label: "Sắp xếp theo",
children: [
{ icon: "blank", label: "Tên", run: () => sortDesktopIcons(true) },
{ icon: "blank", label: "Loại mục", run: () => sortDesktopIcons(false) },
],
subWidth: 190,
});
addItem({ icon: "refresh", label: "Làm mới", onClick: refreshDesktopGrid });
addSep();
addItem({ icon: "paste", label: "Dán", shortcut: "Ctrl+V", disabled: true });
addSep();
addItem({ icon: "new", label: "Mới", children: getNewItems(), subWidth: 230 });
addSep();
addItem({ icon: "display", label: "Cài đặt hiển thị", onClick: () => openSettingsSection("Hệ thống") });
addItem({ icon: "personalize", label: "Cá nhân hóa", onClick: () => openSettingsSection("Cá nhân hoá") });
if (showExtGroup) {
addSep();
addItem({
icon: "ext",
label: "Phần mở rộng ứng dụng",
children: [
{
icon: "terminal",
label: "Mở trong Bảng điều khiển",
run: () => {
const ps = document.querySelector('[data-open="terminal"]');
if (ps) ps.click();
},
},
{
icon: "blank",
label: "Quản lý tiện ích mở rộng",
run: () => openSettingsSection("Ứng dụng"),
},
],
subWidth: 238,
});
}
addSep();
addItem({
icon: "customize",
label: "Tùy chỉnh menu",
onClick: () => {
showExtGroup = !showExtGroup;
renderMainMenu();
menu.hidden = false;
},
});
    addItem({
      icon: "more",
      label: "Xem thêm tùy chọn",
      keepOpen: true,
      onClick: () => {
        subMenu.hidden = true;
        renderClassicMenu();
        menu.hidden = false;
        menu.style.left = Math.max(8, Math.min(lastCoords.x, window.innerWidth - 266)) + "px";
        menu.style.top = Math.max(8, Math.min(lastCoords.y, window.innerHeight - menu.offsetHeight - 54)) + "px";
      },
    });

}
function renderClassicMenu() {
menu.classList.add("dctx-classic");
menu.textContent = "";
addItem({ icon: "blank", label: "Xem", children: getViewItems(), subWidth: 274 });
addItem({
icon: "blank",
label: "Sắp xếp theo",
children: [
{ icon: "blank", label: "Tên", run: () => sortDesktopIcons(true) },
{ icon: "blank", label: "Loại mục", run: () => sortDesktopIcons(false) },
],
subWidth: 190,
});
addItem({ icon: "blank", label: "Làm mới", onClick: refreshDesktopGrid });
addSep();
addItem({ icon: "blank", label: "Dán", disabled: true });
addItem({
icon: "terminal",
label: "Mở trong Bảng điều khiển",
onClick: () => {
const ps = document.querySelector('[data-open="terminal"]');
if (ps) ps.click();
},
});
addItem({
icon: "terminal",
label: "Mở Command Prompt (cmd)",
onClick: () => {
if (typeof window.openCmd === "function") window.openCmd();
},
});
addItem({
  icon: "restart",
  label: "Khởi động lại",
  run: runRestartSequence,
});

addSep();
addItem({
icon: "tm",
label: "Trình quản lý Tác vụ",
onClick: () => {
if (typeof window.openTaskManager === "function") window.openTaskManager();
},
});
addSep();
addItem({ icon: "blank", label: "Mới", children: getNewItems(), subWidth: 230 });
addSep();
addItem({ icon: "display", label: "Cài đặt hiển thị", onClick: () => openSettingsSection("Hệ thống") });
addItem({ icon: "personalize", label: "Cá nhân hóa", onClick: () => openSettingsSection("Cá nhân hoá") });
}
workspace.addEventListener(
"contextmenu",
(e) => {
if (e.target.closest(".w11-win")) return;
e.preventDefault();
e.stopImmediatePropagation();
hideOtherPopups();
closeMenus();
lastCoords = { x: e.clientX, y: e.clientY };
renderMainMenu();
menu.hidden = false;
const x = Math.min(e.clientX, window.innerWidth - 270);
const y = Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 54);
menu.style.left = Math.max(8, x) + "px";
menu.style.top = Math.max(8, y) + "px";
},
true
);
document.addEventListener("click", (e) => {
if (!e.target.closest(".dctx-menu")) closeMenus();
});
document.addEventListener("keydown", (e) => {
if (e.key === "Escape") closeMenus();
});
})();
