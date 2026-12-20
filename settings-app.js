(function () {
  const navItems = [
    { id: "home", label: "Trang chủ", color: "#4cc2ff" },
    { id: "system", label: "Hệ thống", color: "#38bdf8" },
    { id: "bluetooth", label: "Bluetooth và thiết bị", color: "#60a5fa" },
    { id: "network", label: "Mạng và Internet", color: "#34d399" },
    { id: "personalize", label: "Cá nhân hoá", color: "#f472b6" },
    { id: "apps", label: "Ứng dụng", color: "#fb923c" },
    { id: "accounts", label: "Tài khoản", color: "#2dd4bf" },
    { id: "time", label: "Thời gian và ngôn ngữ", color: "#a78bfa" },
    { id: "gaming", label: "Chơi trò chơi", color: "#94a3b8" },
    { id: "access", label: "Trợ năng", color: "#38bdf8" },
    { id: "privacy", label: "Quyền riêng tư", color: "#fbbf24" },
    { id: "update", label: "Windows Update", color: "#60a5fa" },
  ];

  const wallpaperPresets = [
    { id: "bloom-dark", label: "Bloom Tối", bg: "linear-gradient(135deg, #061838, #1d6df2 60%, #040c1b)" },
    { id: "bloom-light", label: "Bloom Sáng", bg: "linear-gradient(135deg, #c7e2ff, #60a5fa 60%, #e6f2ff)" },
    { id: "sunrise", label: "Bình minh", bg: "linear-gradient(135deg, #2d1b4e, #9333ea 55%, #f97316)" },
    { id: "flow", label: "Dải lụa", bg: "linear-gradient(135deg, #111827, #be185d 55%, #6366f1)" },
    { id: "coast", label: "Bờ biển", bg: "linear-gradient(135deg, #0f172a, #0284c7 58%, #d6b88d)" },
    { id: "nord", label: "Xanh trầm", bg: "linear-gradient(135deg, #0b192c, #1e3a8a 60%, #0f172a)" },
  ];

  const ui = {
    btOn: true,
    wifiOn: true,
    hotspotOn: false,
    airplaneOn: false,
    wallId: "bloom-dark",
  };

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  window.buildSettings = function () {
    const curUser = (typeof state !== "undefined" && state && state.user) || "Bao Long";
    let curHost = (typeof state !== "undefined" && state && state.host) || "WIN11PRO-26H2";
    let curTheme = (typeof state !== "undefined" && state && state.theme) || "dark";
    let activeTab = "home";

    const shell = el("div", "stg-shell");

    setTimeout(() => {
      const win = shell.closest(".w11-win");
      if (win && win.offsetWidth < 680) {
        win.style.left = "90px";
        win.style.top = "30px";
        win.style.width = "820px";
        win.style.height = "500px";
      }
    }, 0);

    const sidebar = el("aside", "stg-sidebar");
    const profile = el("div", "stg-profile");
    const initials = curUser
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0].toUpperCase())
      .join("");
    profile.appendChild(el("div", "stg-avatar", initials || "U"));
    const pMeta = el("div");
    pMeta.appendChild(el("div", "stg-profile-name", curUser));
    pMeta.appendChild(el("div", "stg-profile-sub", "Tài khoản cục bộ"));
    profile.appendChild(pMeta);
    sidebar.appendChild(profile);

    const searchBox = el("input", "stg-search");
    searchBox.type = "text";
    searchBox.placeholder = "Tìm cài đặt";
    sidebar.appendChild(searchBox);

    const navList = el("nav", "stg-nav");
    sidebar.appendChild(navList);

    const main = el("div", "stg-main");

    function goTab(tabId) {
      activeTab = tabId;
      renderNav(searchBox.value);
      renderPage();
    }

    function makeToggle(isOn, onFlip) {
      const wrap = el("div", "stg-switch-wrap");
      wrap.appendChild(el("span", null, isOn ? "Bật" : "Tắt"));
      const sw = el("button", "qp-switch" + (isOn ? " on" : ""));
      sw.type = "button";
      sw.addEventListener("click", (e) => {
        e.stopPropagation();
        onFlip();
      });
      wrap.appendChild(sw);
      return wrap;
    }

    function makeRow(badge, title, desc, toggleVal, onFlip) {
      const row = el("div", "stgp-row");
      const left = el("div", "stgp-row-left");
      left.appendChild(el("span", "stgp-badge", badge));
      const box = el("div", "stgp-row-text");
      box.appendChild(el("div", "stgp-row-title", title));
      if (desc) box.appendChild(el("div", "stgp-row-desc", desc));
      left.appendChild(box);
      row.appendChild(left);

      const right = el("div", "stgp-row-right");
      if (typeof toggleVal === "boolean" && onFlip) {
        right.appendChild(makeToggle(toggleVal, onFlip));
      }
      right.appendChild(el("span", "stg-chevron", ">"));
      row.appendChild(right);
      return row;
    }

    function renderNav(filterText) {
      navList.textContent = "";
      const q = (filterText || "").trim().toLowerCase();
      navItems
        .filter((item) => !q || item.label.toLowerCase().includes(q))
        .forEach((item) => {
          const btn = el("button", "stg-nav-item" + (activeTab === item.id ? " active" : ""));
          btn.type = "button";
          const dot = el("span", "stg-nav-dot");
          dot.style.background = item.color;
          btn.appendChild(dot);
          btn.appendChild(el("span", null, item.label));
          btn.addEventListener("click", () => goTab(item.id));
          navList.appendChild(btn);
        });
    }

    function renderWallGrid() {
      const wallGrid = el("div", "stg-wall-grid");
      wallpaperPresets.forEach((wp) => {
        const tile = el("button", "stg-wall-tile" + (ui.wallId === wp.id ? " active" : ""));
        tile.type = "button";
        tile.title = wp.label;
        tile.style.background = wp.bg;
        tile.appendChild(el("span", "stg-wall-mini"));
        tile.addEventListener("click", () => {
          ui.wallId = wp.id;
          const ws = document.getElementById("w11-workspace");
          if (ws) ws.style.background = wp.bg;
          renderPage();
        });
        wallGrid.appendChild(tile);
      });
      return wallGrid;
    }

    function renderPage() {
      main.textContent = "";
      const current = navItems.find((i) => i.id === activeTab) || navItems[0];
      main.appendChild(el("h2", "stg-heading", current.label));

      if (activeTab === "home") {
        const hero = el("div", "stg-hero");
        const left = el("div", "stg-hero-left");
        left.appendChild(el("div", "stg-hero-thumb"));
        const meta = el("div");
        meta.appendChild(el("div", "stg-hero-host", curHost));
        meta.appendChild(el("div", "stg-card-sub", "Windows 11 Pro 26H2 (Build 28000)"));
        const rename = el("button", "stg-link-btn", "Đổi tên");
        rename.type = "button";
        rename.addEventListener("click", () => goTab("system"));
        meta.appendChild(rename);
        left.appendChild(meta);
        hero.appendChild(left);

        const stats = el("div", "stg-hero-stats");
        [
          ["MindX Space", ui.wifiOn ? "Đã kết nối, bảo mật" : "Wi-Fi đang tắt"],
          ["Windows Update", "Đã cập nhật mới nhất"],
        ].forEach(([t, s]) => {
          const b = el("div");
          b.appendChild(el("div", "stg-stat-title", t));
          b.appendChild(el("div", "stg-card-sub", s));
          stats.appendChild(b);
        });
        hero.appendChild(stats);
        main.appendChild(hero);

        const grid = el("div", "stg-grid");
        const col1 = el("div", "stg-col");
        const persCard = el("section", "stg-card");
        persCard.appendChild(el("div", "stg-card-title", "Cá nhân hóa thiết bị của bạn"));
        persCard.appendChild(renderWallGrid());

        const modeRow = el("div", "stg-mode-row");
        modeRow.appendChild(el("span", null, "Chế độ màu"));
        const sel = el("select", "stg-select");
        [
          ["dark", "Tối"],
          ["light", "Sáng"],
        ].forEach(([v, txt]) => {
          const opt = el("option", null, txt);
          opt.value = v;
          sel.appendChild(opt);
        });
        sel.value = curTheme;
        sel.addEventListener("change", () => {
          curTheme = sel.value;
          if (typeof state !== "undefined" && state) {
            state.theme = curTheme;
            if (typeof saveState === "function") saveState(state);
          }
          if (typeof applyTheme === "function") applyTheme(curTheme);
        });
        modeRow.appendChild(sel);
        persCard.appendChild(modeRow);
        col1.appendChild(persCard);

        const col2 = el("div", "stg-col");
        const btCard = el("section", "stg-card");
        btCard.appendChild(el("div", "stg-card-title", "Thiết bị Bluetooth"));
        const btTop = el("div", "stg-bt-row");
        btTop.appendChild(el("span", null, 'Khám phá là "' + curHost + '"'));
        btTop.appendChild(
          makeToggle(ui.btOn, () => {
            ui.btOn = !ui.btOn;
            renderPage();
          })
        );
        btCard.appendChild(btTop);
        col2.appendChild(btCard);

        grid.appendChild(col1);
        grid.appendChild(col2);
        main.appendChild(grid);
        return;
      }

      if (activeTab === "system") {
        const list = el("div", "stgp-list");
        [
          ["MH", "Màn hình", "Màn hình, độ sáng, ánh sáng đêm"],
          ["AT", "Âm thanh", "Mức âm lượng, đầu ra, đầu vào"],
          ["TB", "Thông báo", "Cảnh báo từ ứng dụng và hệ thống"],
          ["NG", "Nguồn", "Màn hình và chế độ ngủ"],
          ["LT", "Lưu trữ", "Dung lượng lưu trữ, ổ đĩa cục bộ"],
          ["ĐN", "Đa nhiệm", "Đính cửa sổ, màn hình nền"],
          ["KH", "Kích hoạt", "Windows 11 Pro 26H2 (Build 28000)"],
        ].forEach(([b, t, d]) => list.appendChild(makeRow(b, t, d)));
        main.appendChild(list);
        return;
      }

      if (activeTab === "bluetooth") {
        const list = el("div", "stgp-list");
        list.appendChild(
          makeRow("BT", "Bluetooth", 'Có thể khám phá là "' + curHost + '"', ui.btOn, () => {
            ui.btOn = !ui.btOn;
            renderPage();
          })
        );
        list.appendChild(makeRow("IN", "Máy in và máy quét", "Tùy chọn"));
        list.appendChild(makeRow("CM", "Camera", "Camera được kết nối"));
        list.appendChild(makeRow("CH", "Chuột", "Nút, tốc độ con trỏ chuột, cuộn"));
list.appendChild(makeRow("BP", "Bàn phím", "Lặp ký tự, phím tắt"));
main.appendChild(list);
return;
}
if (activeTab === "network") {
const list = el("div", "stgp-list");
list.appendChild(
makeRow("WF", "Wi-Fi", ui.wifiOn ? "MindX Space · Đã kết nối" : "Đã tắt", ui.wifiOn, () => {
ui.wifiOn = !ui.wifiOn;
renderPage();
})
);
list.appendChild(makeRow("ET", "Ethernet", "Xác thực, cài đặt IP và DNS"));
list.appendChild(makeRow("VP", "VPN", "VPN Nhat Ban"));
list.appendChild(
makeRow("HS", "Điểm truy cập di động", "Chia sẻ kết nối internet", ui.hotspotOn, () => {
ui.hotspotOn = !ui.hotspotOn;
renderPage();
})
);
list.appendChild(
makeRow("MB", "Chế độ trên máy bay", "Dừng giao tiếp không dây", ui.airplaneOn, () => {
ui.airplaneOn = !ui.airplaneOn;
renderPage();
})
);
main.appendChild(list);
return;
}
if (activeTab === "personalize") {
const card = el("section", "stg-card");
card.appendChild(el("div", "stg-card-title", "Chọn chủ đề để áp dụng"));
card.appendChild(renderWallGrid());
main.appendChild(card);
const list = el("div", "stgp-list");
list.appendChild(makeRow("NN", "Nền", "Hình nền, màu, trình chiếu"));
list.appendChild(makeRow("MS", "Màu", "Màu chủ đề, chế độ sáng/tối"));
list.appendChild(makeRow("TV", "Thanh tác vụ", "Hành vi và biểu tượng ghim"));
main.appendChild(list);
return;
}
if (activeTab === "apps") {
const list = el("div", "stgp-list");
list.appendChild(makeRow("ĐC", "Ứng dụng đã cài đặt", "File Explorer, Microsoft Edge, PowerShell, Notepad"));
list.appendChild(makeRow("MĐ", "Ứng dụng mặc định", "Trình duyệt và trình xem văn bản"));
list.appendChild(makeRow("KĐ", "Khởi động", "Ứng dụng tự chạy khi đăng nhập"));
main.appendChild(list);
return;
}
const list = el("div", "stgp-list");
list.appendChild(makeRow("TT", current.label, "Thiết bị: " + curHost + " · Tài khoản: " + curUser));
main.appendChild(list);
}
searchBox.addEventListener("input", () => renderNav(searchBox.value));
renderNav("");
renderPage();
shell.appendChild(sidebar);
shell.appendChild(main);
return shell;
};
})();

