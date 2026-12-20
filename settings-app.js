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

  window.buildSettings = function () {
    const curUser = (typeof state !== "undefined" && state && state.user) || "Bao Long";
    const curHost = (typeof state !== "undefined" && state && state.host) || "WIN11PRO-26H2";
    let curTheme = (typeof state !== "undefined" && state && state.theme) || "dark";
    let activeTab = "home";
    let btEnabled = true;
    let selectedWall = curTheme === "light" ? "bloom-light" : "bloom-dark";

    const shell = document.createElement("div");
    shell.className = "stg-shell";

    /* Cột trái */
    const sidebar = document.createElement("aside");
    sidebar.className = "stg-sidebar";

    const profile = document.createElement("div");
    profile.className = "stg-profile";
    const avatar = document.createElement("div");
    avatar.className = "stg-avatar";
    avatar.textContent = curUser
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0].toUpperCase())
      .join("") || "U";
    const pMeta = document.createElement("div");
    const pName = document.createElement("div");
    pName.className = "stg-profile-name";
    pName.textContent = curUser;
    const pSub = document.createElement("div");
    pSub.className = "stg-profile-sub";
    pSub.textContent = "Tài khoản cục bộ";
    pMeta.appendChild(pName);
    pMeta.appendChild(pSub);
    profile.appendChild(avatar);
    profile.appendChild(pMeta);
    sidebar.appendChild(profile);

    const searchBox = document.createElement("input");
    searchBox.type = "text";
    searchBox.className = "stg-search";
    searchBox.placeholder = "Tìm cài đặt";
    sidebar.appendChild(searchBox);

    const navList = document.createElement("nav");
    navList.className = "stg-nav";
    sidebar.appendChild(navList);

    /* Vùng nội dung phải */
    const main = document.createElement("div");
    main.className = "stg-main";

    function applyColorMode(mode) {
      curTheme = mode;
      if (typeof state !== "undefined" && state) {
        state.theme = mode;
        if (typeof saveState === "function") saveState(state);
      }
      if (typeof applyTheme === "function") {
        applyTheme(mode);
      }
    }

    function applyWallpaper(preset) {
      selectedWall = preset.id;
      const ws = document.getElementById("w11-workspace");
      if (ws) ws.style.background = preset.bg;
    }

    function renderNav(filterText) {
      navList.textContent = "";
      const q = (filterText || "").trim().toLowerCase();
      navItems
        .filter((item) => !q || item.label.toLowerCase().includes(q))
        .forEach((item) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "stg-nav-item" + (activeTab === item.id ? " active" : "");
          const dot = document.createElement("span");
          dot.className = "stg-nav-dot";
          dot.style.background = item.color;
          const lbl = document.createElement("span");
          lbl.textContent = item.label;
          btn.appendChild(dot);
          btn.appendChild(lbl);
          btn.addEventListener("click", () => {
            activeTab = item.id;
            renderNav(searchBox.value);
            renderPage();
          });
          navList.appendChild(btn);
        });
    }

    function makeCard(title, subtitle) {
      const card = document.createElement("section");
      card.className = "stg-card";
      if (title) {
        const h = document.createElement("div");
        h.className = "stg-card-title";
        h.textContent = title;
        card.appendChild(h);
      }
      if (subtitle) {
        const s = document.createElement("div");
        s.className = "stg-card-sub";
        s.textContent = subtitle;
        card.appendChild(s);
      }
      return card;
    }

    function makeLinkRow(text, onClick) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "stg-list-row";
      const lbl = document.createElement("span");
      lbl.textContent = text;
      const arr = document.createElement("span");
      arr.className = "stg-chevron";
      arr.textContent = ">";
      row.appendChild(lbl);
      row.appendChild(arr);
      if (onClick) row.addEventListener("click", onClick);
      return row;
    }

    function renderHome() {
      const hero = document.createElement("div");
      hero.className = "stg-hero";

      const left = document.createElement("div");
      left.className = "stg-hero-left";
      const thumb = document.createElement("div");
      thumb.className = "stg-hero-thumb";
      const meta = document.createElement("div");
      const hostEl = document.createElement("div");
      hostEl.className = "stg-hero-host";
      hostEl.textContent = curHost;
      const modelEl = document.createElement("div");
      modelEl.className = "stg-card-sub";
      modelEl.textContent = "Windows 11 Pro 26H2 (Build 28000)";
      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.className = "stg-link-btn";
      renameBtn.textContent = "Đổi tên";
      renameBtn.addEventListener("click", () => {
        activeTab = "system";
        renderNav(searchBox.value);
        renderPage();
      });
      meta.appendChild(hostEl);
      meta.appendChild(modelEl);
      meta.appendChild(renameBtn);
      left.appendChild(thumb);
      left.appendChild(meta);

      const right = document.createElement("div");
      right.className = "stg-hero-stats";
      [
        { t: "MindX Space", s: "Đã kết nối, bảo mật" },
        { t: "Windows Update", s: "Đã cập nhật mới nhất" },
      ].forEach((st) => {
        const box = document.createElement("div");
        const t = document.createElement("div");
        t.className = "stg-stat-title";
        t.textContent = st.t;
        const s = document.createElement("div");
        s.className = "stg-card-sub";
        s.textContent = st.s;
        box.appendChild(t);
        box.appendChild(s);
        right.appendChild(box);
      });

      hero.appendChild(left);
      hero.appendChild(right);
      main.appendChild(hero);

      const grid = document.createElement("div");
      grid.className = "stg-grid";

      /* Cột 1 của Trang chủ */
      const col1 = document.createElement("div");
      col1.className = "stg-col";

      const recCard = makeCard("Cài đặt được đề xuất", "Cài đặt gần đây và thường được sử dụng");
      recCard.appendChild(makeLinkRow("Hệ thống", () => { activeTab = "system"; renderNav(searchBox.value); renderPage(); }));
      recCard.appendChild(makeLinkRow("Âm thanh", () => { activeTab = "system"; renderNav(searchBox.value); renderPage(); }));
      recCard.appendChild(makeLinkRow("Màn hình khóa", () => { activeTab = "personalize"; renderNav(searchBox.value); renderPage(); }));
      col1.appendChild(recCard);

      const persCard = makeCard("Cá nhân hóa thiết bị của bạn", null);
      const wallGrid = document.createElement("div");
      wallGrid.className = "stg-wall-grid";
      wallpaperPresets.forEach((wp) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "stg-wall-tile" + (selectedWall === wp.id ? " active" : "");
        tile.style.background = wp.bg;
        tile.title = wp.label;
        const mini = document.createElement("span");
        mini.className = "stg-wall-mini";
        tile.appendChild(mini);
        tile.addEventListener("click", () => {
          applyWallpaper(wp);
          renderPage();
        });
        wallGrid.appendChild(tile);
      });
      persCard.appendChild(wallGrid);

      const modeRow = document.createElement("div");
      modeRow.className = "stg-mode-row";
      const modeLbl = document.createElement("span");
      modeLbl.textContent = "Chế độ màu";
      const modeSel = document.createElement("select");
      modeSel.className = "stg-select";
      [
        ["dark", "Tối"],
        ["light", "Sáng"],
      ].forEach(([val, txt]) => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = txt;
        modeSel.appendChild(opt);
      });
      modeSel.value = curTheme;
      modeSel.addEventListener("change", () => applyColorMode(modeSel.value));
      modeRow.appendChild(modeLbl);
      modeRow.appendChild(modeSel);
      persCard.appendChild(modeRow);
      col1.appendChild(persCard);

      /* Cột 2 của Trang chủ */
      const col2 = document.createElement("div");
col2.className = "stg-col";
const btCard = makeCard("Thiết bị Bluetooth", "Quản lý, thêm và loại bỏ thiết bị");
const btTop = document.createElement("div");
btTop.className = "stg-bt-row";
const btMeta = document.createElement("div");
const btTitle = document.createElement("div");
btTitle.textContent = "Bluetooth";
const btSub = document.createElement("div");
btSub.className = "stg-card-sub";
btSub.textContent = 'Có thể khám phá là "' + curHost + '"';
btMeta.appendChild(btTitle);
btMeta.appendChild(btSub);
const btRight = document.createElement("div");
btRight.className = "stg-switch-wrap";
const btStateText = document.createElement("span");
btStateText.textContent = btEnabled ? "Bật" : "Tắt";
const btSwitch = document.createElement("button");
btSwitch.type = "button";
btSwitch.className = "qp-switch" + (btEnabled ? " on" : "");
btSwitch.addEventListener("click", () => {
btEnabled = !btEnabled;
renderPage();
});
btRight.appendChild(btStateText);
btRight.appendChild(btSwitch);
btTop.appendChild(btMeta);
btTop.appendChild(btRight);
btCard.appendChild(btTop);
btCard.appendChild(makeLinkRow("Xem tất cả thiết bị", () => {
activeTab = "bluetooth";
renderNav(searchBox.value);
renderPage();
}));
col2.appendChild(btCard);
const acctCard = makeCard(
"Tài khoản cục bộ và hệ thống",
"Đang chạy phiên bản Windows 11 Pro 26H2 sạch, không ứng dụng cài sẵn dư thừa."
);
acctCard.appendChild(makeLinkRow("Thông tin tài khoản: " + curUser, () => {
activeTab = "accounts";
renderNav(searchBox.value);
renderPage();
}));
acctCard.appendChild(makeLinkRow("Kiểm tra Windows Update", () => {
activeTab = "update";
renderNav(searchBox.value);
renderPage();
}));
col2.appendChild(acctCard);
grid.appendChild(col1);
grid.appendChild(col2);
main.appendChild(grid);
}
function renderPage() {
main.textContent = "";
const current = navItems.find((i) => i.id === activeTab) || navItems[0];
const heading = document.createElement("h2");
heading.className = "stg-heading";
heading.textContent = current.label;
main.appendChild(heading);
if (activeTab === "home") {
renderHome();
return;
}
const card = makeCard(current.label, "Thiết bị: " + curHost + " | Tài khoản: " + curUser);
card.appendChild(makeLinkRow("Quay về Trang chủ Cài đặt", () => {
activeTab = "home";
renderNav(searchBox.value);
renderPage();
}));
main.appendChild(card);
}
searchBox.addEventListener("input", () => renderNav(searchBox.value));
renderNav("");
renderPage();
shell.appendChild(sidebar);
shell.appendChild(main);
return shell;
};
})();

