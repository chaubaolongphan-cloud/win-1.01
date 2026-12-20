(function () {
  const LITE_KEY = "win11_26h2_lite_mode";
  const MAX_TABS_LITE = 3;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function applyLiteMode(enabled) {
    document.body.classList.toggle("lite-mode", enabled);
    localStorage.setItem(LITE_KEY, enabled ? "1" : "0");
  }

  const savedLite = localStorage.getItem(LITE_KEY);
  applyLiteMode(savedLite === null ? true : savedLite === "1");

  const bookmarks = [
    { name: "Trang chủ", url: "edge://newtab" },
    { name: "Hệ thống", url: "edge://system" },
    { name: "Hiệu năng", url: "edge://performance" },
    { name: "Ghi chú", url: "edge://notes" },
  ];

  window.buildEdge = function () {
    const wrap = el("div", "edge-shell");
    const tabbar = el("div", "edge-tabbar");
    const navbar = el("div", "edge-navbar");
    const viewport = el("div", "edge-view");

    const backBtn = el("button", "edge-nav-btn", "←");
    backBtn.type = "button";
    const fwdBtn = el("button", "edge-nav-btn", "→");
    fwdBtn.type = "button";
    const reloadBtn = el("button", "edge-nav-btn", "↻");
    reloadBtn.type = "button";

    const addrInput = el("input", "edge-addr");
    addrInput.type = "text";
    addrInput.placeholder = "Nhập edge://newtab, edge://performance hoặc từ khóa";

    const liteBtn = el("button", "edge-lite-btn");
    liteBtn.type = "button";

    function syncLiteBtn() {
      const on = document.body.classList.contains("lite-mode");
      liteBtn.textContent = on ? "Máy yếu: BẬT" : "Máy yếu: TẮT";
      liteBtn.classList.toggle("on", on);
    }

    liteBtn.addEventListener("click", () => {
      const next = !document.body.classList.contains("lite-mode");
      applyLiteMode(next);
      syncLiteBtn();
      renderActive();
    });
    syncLiteBtn();

    navbar.appendChild(backBtn);
    navbar.appendChild(fwdBtn);
    navbar.appendChild(reloadBtn);
    navbar.appendChild(addrInput);
    navbar.appendChild(liteBtn);

    const tabs = [];
    let activeTab = null;

    function navigate(tab, rawUrl) {
      const target = (rawUrl || "").trim() || "edge://newtab";
      if (tab.history[tab.idx] !== target) {
        tab.history = tab.history.slice(0, tab.idx + 1);
        tab.history.push(target);
        tab.idx = tab.history.length - 1;
      }
      tab.url = target;
      tab.titleEl.textContent = target.startsWith("edge://")
        ? target.replace("edge://", "Edge · ")
        : target.slice(0, 18);
      if (tab === activeTab) {
        addrInput.value = target;
        renderActive();
      }
    }

    function renderActive() {
      if (!activeTab) return;
      viewport.textContent = "";
      addrInput.value = activeTab.url;
      const url = activeTab.url.toLowerCase();

      if (url === "edge://newtab") {
        const home = el("div", "edge-home");
        home.appendChild(el("div", "edge-logo-text", "Microsoft Edge"));
        const box = el("input", "edge-home-search");
        box.type = "text";
        box.placeholder = "Tìm kiếm nội bộ hoặc gõ edge://performance";
        box.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && box.value.trim()) {
            navigate(activeTab, box.value.trim());
          }
        });
        home.appendChild(box);

        const grid = el("div", "edge-quick-grid");
        bookmarks.forEach((bm) => {
          const tile = el("button", "edge-quick-tile", bm.name);
          tile.type = "button";
          tile.addEventListener("click", () => navigate(activeTab, bm.url));
          grid.appendChild(tile);
        });
        home.appendChild(grid);
        viewport.appendChild(home);
        return;
      }

      if (url === "edge://performance") {
        const isLite = document.body.classList.contains("lite-mode");
        const card = el("div", "edge-page-card");
        card.appendChild(el("h3", null, "Tối ưu cho máy yếu (Efficiency Mode)"));
        card.appendChild(
          el(
            "p",
            null,
            isLite
              ? "Đang bật: đã tắt hiệu ứng làm mờ kính (backdrop-filter), tắt blur nền Bloom, giảm đổ bóng và giới hạn tối đa 3 tab Edge."
              : "Đang tắt: hiển thị đầy đủ hiệu ứng làm mờ và đổ bóng."
          )
        );
        const info = el("div", "edge-meta-list");
        info.appendChild(el("div", null, "Số tab Edge đang mở: " + tabs.length));
        info.appendChild(
          el("div", null, "Luồng CPU trình duyệt báo cáo: " + (navigator.hardwareConcurrency || "N/A"))
        );
        if (navigator.deviceMemory) {
          info.appendChild(el("div", null, "RAM ước tính: " + navigator.deviceMemory + " GB"));
        }
        card.appendChild(info);
        viewport.appendChild(card);
        return;
      }

      if (url === "edge://system") {
        const card = el("div", "edge-page-card");
        card.appendChild(el("h3", null, "Thông tin hệ thống"));
        const host = (typeof state !== "undefined" && state && state.host) || "WIN11PRO-26H2";
        const user = (typeof state !== "undefined" && state && state.user) || "Bao Long";
        card.appendChild(el("div", null, "Phiên bản: Windows 11 Pro 26H2 (Build 28000)"));
        card.appendChild(el("div", null, "Thiết bị: " + host));
        card.appendChild(el("div", null, "Tài khoản: " + user));
        viewport.appendChild(card);
        return;
      }

      if (url === "edge://notes") {
        const card = el("div", "edge-page-card");
        card.appendChild(el("h3", null, "Ghi chú nhanh"));
        const saved = localStorage.getItem("win11_26h2_note_v1") || "Chưa có nội dung trong notes.txt.";
        card.appendChild(el("pre", "edge-pre", saved));
        viewport.appendChild(card);
        return;
      }

      const card = el("div", "edge-page-card");
      card.appendChild(el("h3", null, "Chế độ ngoại tuyến"));
      card.appendChild(
        el(
          "p",
          null,
          'Đã ghi nhận truy vấn "' +
            activeTab.url +
            '". Trình mô phỏng chạy offline để tiết kiệm RAM và không tải trang ngoài.'
        )
      );
      const backHome = el("button", "edge-lite-btn on", "Về trang tab mới");
      backHome.type = "button";
      backHome.addEventListener("click", () => navigate(activeTab, "edge://newtab"));
      card.appendChild(backHome);
      viewport.appendChild(card);
    }

    function setActive(tab) {
      activeTab = tab;
      tabs.forEach((t) => t.tabEl.classList.toggle("active", t === tab));
      renderActive();
    }

    const addTabBtn = el("button", "edge-add-tab", "+");
    addTabBtn.type = "button";
    addTabBtn.title = "Tab mới";

    function createTab(initialUrl) {
      if (document.body.classList.contains("lite-mode") && tabs.length >= MAX_TABS_LITE) {
        setActive(tabs[tabs.length - 1]);
        return;
      }
      const tabEl = el("div", "edge-tab");
      const titleEl = el("span", "edge-tab-title", "Edge · newtab");
      const closeEl = el("button", "edge-tab-close", "×");
      closeEl.type = "button";
      tabEl.appendChild(titleEl);
      tabEl.appendChild(closeEl);

      const tab = {
        url: initialUrl,
        history: [initialUrl],
        idx: 0,
        tabEl,
        titleEl,
      };
      tabs.push(tab);

      tabEl.addEventListener("click", () => setActive(tab));
      closeEl.addEventListener("click", (e) => {
        e.stopPropagation();
        if (tabs.length <= 1) return;
        const pos = tabs.indexOf(tab);
        if (pos !== -1) tabs.splice(pos, 1);
        tabEl.remove();
        if (activeTab === tab) setActive(tabs[Math.max(0, pos - 1)]);
      });

      tabbar.insertBefore(tabEl, addTabBtn);
      setActive(tab);
    }

    addTabBtn.addEventListener("click", () => createTab("edge://newtab"));
    tabbar.appendChild(addTabBtn);

    backBtn.addEventListener("click", () => {
      if (activeTab && activeTab.idx > 0) {
        activeTab.idx -= 1;
        activeTab.url = activeTab.history[activeTab.idx];
        activeTab.titleEl.textContent = activeTab.url.replace("edge://", "Edge · ");
        renderActive();
      }
    });

    fwdBtn.addEventListener("click", () => {
      if (activeTab && activeTab.idx < activeTab.history.length - 1) {
        activeTab.idx += 1;
        activeTab.url = activeTab.history[activeTab.idx];
        activeTab.titleEl.textContent = activeTab.url.replace("edge://", "Edge · ");
        renderActive();
      }
    });

    reloadBtn.addEventListener("click", renderActive);
    addrInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && activeTab) {
        navigate(activeTab, addrInput.value);
      }
    });

    wrap.appendChild(tabbar);
    wrap.appendChild(navbar);
    wrap.appendChild(viewport);
    createTab("edge://newtab");
    return wrap;
  };
})();
