(function () {
  const desktop = document.getElementById("w11-desktop");
  const weatherTrigger = document.querySelector(".tb-weather");
  if (!desktop || !weatherTrigger) return;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function hideOtherFlyouts() {
    ["w11-start-menu", "w11-search-menu", "w11-quick-panel"].forEach((id) => {
      const node = document.getElementById(id);
      if (node) node.hidden = true;
    });
    document.querySelectorAll(".w11-ctx-menu, .w11-cal-panel").forEach((node) => {
      node.hidden = true;
    });
  }

  const panel = el("aside", "flyout w11-widgets-panel");
  panel.hidden = true;

  /* Rail trái 2 tab: Các tiện ích / Khám phá */
  const rail = el("div", "wg-rail");
  const tabWidgets = el("button", "wg-rail-btn active");
  tabWidgets.type = "button";
  tabWidgets.appendChild(el("span", "wg-rail-ico", "TI"));
  tabWidgets.appendChild(el("span", null, "Các tiện ích"));

  const tabDiscover = el("button", "wg-rail-btn");
  tabDiscover.type = "button";
  tabDiscover.appendChild(el("span", "wg-rail-ico alt", "KP"));
  tabDiscover.appendChild(el("span", null, "Khám phá"));

  const railGear = el("button", "wg-rail-gear", "CFG");
  railGear.type = "button";
  railGear.title = "Cài đặt";
  railGear.addEventListener("click", () => {
    panel.hidden = true;
    const st = document.querySelector('[data-open="settings"]');
    if (st) st.click();
  });

  rail.appendChild(tabWidgets);
  rail.appendChild(tabDiscover);
  rail.appendChild(railGear);

  const content = el("div", "wg-content");
  panel.appendChild(rail);
  panel.appendChild(content);
  desktop.appendChild(panel);

  let activeTab = "widgets";
  let slideIdx = 0;
  let compactMode = true;

  const hourly = [
    { t: "10 SA", temp: "32°", rain: "24%" },
    { t: "11 SA", temp: "32°", rain: "24%" },
    { t: "12 CH", temp: "32°", rain: "24%" },
    { t: "1 CH", temp: "33°", rain: "24%" },
    { t: "2 CH", temp: "33°", rain: "2%" },
  ];

  const daily = [
    { d: "Th 2", hi: "33°", lo: "24°", rain: "1%" },
    { d: "Th 3", hi: "33°", lo: "25°", rain: "1%" },
    { d: "Th 4", hi: "34°", lo: "26°", rain: "11%" },
    { d: "Th 5", hi: "34°", lo: "26°", rain: "2%" },
    { d: "Th 6", hi: "34°", lo: "24°", rain: "8%" },
  ];

  const eplMatches = [
    { home: "Liverpool", score: "2 - 1", away: "Tottenham", note: "Chung kết · 20/12" },
    { home: "Leeds United", score: "3 - 0", away: "Fulham", note: "Chung kết · 19/12" },
    { home: "Bournemouth", score: "1 - 1", away: "Coventry", note: "Chung kết · 19/12" },
  ];

  const watchlist = [
    { code: "DJI", name: "DOW", chg: "+1,23%", val: "49.574,63", up: true },
    { code: "USDVND", name: "Đô la Mỹ/Việt Nam Đồng", chg: "-0,27%", val: "26.045", up: false },
    { code: "C", name: "Citigroup Inc.", chg: "+2,00%", val: "110,44", up: true },
    { code: "VNDUSD", name: "Việt Nam Đồng/Đô la Mỹ", chg: "+0,26%", val: "3,838E-05", up: true },
    { code: "D", name: "Dominion Energy, Inc.", chg: "+1,24%", val: "65,38", up: true },
    { code: "JPYVND", name: "Đồng Yên Nhật/Việt Nam Đồng", chg: "-0,42%", val: "160,97", up: false },
    { code: "EURVND", name: "Euro/Việt Nam Đồng", chg: "-0,81%", val: "27.776,99", up: false },
  ];

  const slides = [
    { src: "Bản tin sáng · 19 giờ", title: "Điểm tin văn hóa và giải trí cuối tuần" },
    { src: "Thể thao · 21 giờ", title: "Tổng hợp kết quả các giải bóng đá châu Âu" },
    { src: "Kinh tế · 22 giờ", title: "Cập nhật biến động giá năng lượng trong nước" },
  ];

  function buildWeatherCard(includeDaily) {
    const card = el("section", "wg-card wg-weather-card");
    card.appendChild(el("div", "wg-card-title", "Thủ Dầu Một"));

    const top = el("div", "wg-weather-top");
    top.appendChild(el("span", "wg-sun"));
    top.appendChild(el("span", "wg-big-temp", "31°C"));
    top.appendChild(el("span", "wg-weather-note", "Dự kiến thời tiết nóng trong 6 ngày tới kể từ Ngày mai."));
    card.appendChild(top);

    const hRow = el("div", "wg-strip-5");
    hourly.forEach((h) => {
      const col = el("div", "wg-mini-col");
      col.appendChild(el("span", "wg-muted", h.t));
      col.appendChild(el("span", "wg-mini-sun"));
      col.appendChild(el("strong", null, h.temp));
      col.appendChild(el("span", "wg-rain", h.rain));
      hRow.appendChild(col);
    });
    card.appendChild(hRow);

    if (includeDaily) {
      const dRow = el("div", "wg-strip-5");
      daily.forEach((d) => {
        const col = el("div", "wg-mini-col");
        col.appendChild(el("span", "wg-muted", d.d));
        col.appendChild(el("span", "wg-mini-sun"));
        col.appendChild(el("strong", null, d.hi));
        col.appendChild(el("span", "wg-muted", d.lo));
        col.appendChild(el("span", "wg-rain", d.rain));
        dRow.appendChild(col);
      });
      card.appendChild(dRow);
      card.appendChild(el("div", "wg-card-link", "Xem dự báo đầy đủ"));
    }
    return card;
  }

  function renderWidgetsTab() {
    const head = el("div", "wg-head");
    head.appendChild(el("h2", "wg-title", "Các tiện ích"));
    const addBtn = el("button", "wg-icon-btn", "+");
    addBtn.type = "button";
    addBtn.title = "Làm mới bảng tiện ích";
    addBtn.addEventListener("click", render);
    head.appendChild(addBtn);
    content.appendChild(head);

    const grid = el("div", "wg-grid-3");

    /* Cột 1: Thời tiết + Sự kiện gần bạn */
    const col1 = el("div", "wg-col");
    col1.appendChild(buildWeatherCard(true));

    const evCard = el("section", "wg-card");
    evCard.appendChild(el("div", "wg-card-title", "Sự kiện gần bạn"));
    const evRow = el("div", "wg-event-row");
    evRow.appendChild(el("div", "wg-event-thumb", "EV"));
    const evMeta = el("div", "wg-event-meta");
    evMeta.appendChild(el("strong", null, "Sự kiện cộng đồng cuối tuần"));
    evMeta.appendChild(el("span", "wg-muted", "Thủ Dầu Một · Thứ Sáu, 12:00 PM"));
    const evDate = el("div", "wg-event-date");
    evDate.appendChild(el("span", "wg-muted", "Thg 12"));
    evDate.appendChild(el("strong", null, "25"));
    evRow.appendChild(evMeta);
    evRow.appendChild(evDate);
    evCard.appendChild(evRow);
    evCard.appendChild(el("div", "wg-card-link", "Xem sự kiện khác"));
    col1.appendChild(evCard);

    /* Cột 2: Giải Ngoại Hạng */
    const col2 = el("div", "wg-col");
    const eplCard = el("section", "wg-card");
    eplCard.appendChild(el("div", "wg-card-title", "Thịnh hành trong Giải Ngoại Hạng"));
    eplMatches.forEach((m) => {
      const box = el("div", "wg-match");
      box.appendChild(el("span", "wg-team", m.home));
      const mid = el("div", "wg-score-box");
      mid.appendChild(el("strong", null, m.score));
      mid.appendChild(el("span", "wg-muted", m.note));
      box.appendChild(mid);
      box.appendChild(el("span", "wg-team right", m.away));
      eplCard.appendChild(box);
    });
    eplCard.appendChild(el("div", "wg-card-link", "Xem thêm Giải Ngoại Hạng"));
    col2.appendChild(eplCard);

    /* Cột 3: Danh sách theo dõi thị trường */
    const col3 = el("div", "wg-col");
    const finCard = el("section", "wg-card");
    finCard.appendChild(el("div", "wg-card-title", "Được đề xuất cho bạn"));
    watchlist.forEach((w) => {
      const row = el("div", "wg-fin-row");
      const left = el("div");
      left.appendChild(el("div", "wg-fin-code", w.code));
      left.appendChild(el("div", "wg-muted", w.name));
      const right = el("div", "wg-fin-right");
      right.appendChild(el("div", w.up ? "wg-up" : "wg-down", w.chg));
      right.appendChild(el("div", null, w.val));
      row.appendChild(left);
      row.appendChild(right);
      finCard.appendChild(row);
    });
    col3.appendChild(finCard);

    grid.appendChild(col1);
    grid.appendChild(col2);
    grid.appendChild(col3);
    content.appendChild(grid);
  }

  function renderDiscoverTab() {
    const userLabel = document.getElementById("w11-start-user");
    const userName = (userLabel && userLabel.textContent.trim()) || "Bảo Long";

    const head = el("div", "wg-head");
    head.appendChild(el("h2", "wg-title", "Chào buổi sáng, " + userName));
    const controls = el("div", "wg-head-actions");
    const modeBtn = el("button", "wg-pill-btn", compactMode ? "Giao diện mới: Bật" : "Giao diện mới: Tắt");
    modeBtn.type = "button";
    modeBtn.addEventListener("click", () => {
      compactMode = !compactMode;
      render();
    });
    const reloadBtn = el("button", "wg-icon-btn", "↻");
    reloadBtn.type = "button";
    reloadBtn.addEventListener("click", render);
    controls.appendChild(modeBtn);
    controls.appendChild(reloadBtn);
    head.appendChild(controls);
    content.appendChild(head);

    const topRow = el("div", "wg-discover-top");
    const hero = el("section", "wg-hero-slide");
    const curSlide = slides[slideIdx];
    hero.appendChild(el("div", "wg-muted", curSlide.src));
    hero.appendChild(el("h3", "wg-hero-title", curSlide.title));
    const slideBtns = el("div", "wg-slide-btns");
    const prev = el("button", "wg-slide-btn", "<");
    prev.type = "button";
    prev.addEventListener("click", () => {
      slideIdx = (slideIdx - 1 + slides.length) % slides.length;
      render();
    });
    const next = el("button", "wg-slide-btn", ">");
    next.type = "button";
    next.addEventListener("click", () => {
      slideIdx = (slideIdx + 1) % slides.length;
      render();
    });
    slideBtns.appendChild(prev);
    slideBtns.appendChild(next);
    hero.appendChild(slideBtns);

    topRow.appendChild(hero);
    topRow.appendChild(buildWeatherCard(false));
    content.appendChild(topRow);

    const midRow = el("div", "wg-grid-3");
    const c1 = el("section", "wg-card");
    c1.appendChild(el("div", "wg-card-title", "Giải Ngoại Hạng"));
    c1.appendChild(el("div", "wg-score-inline", "LFC  2 - 1  TOT"));
c1.appendChild(el("div", "wg-muted", "Chung kết · 20 thg 12"));
const c2 = el("section", "wg-card");
c2.appendChild(el("div", "wg-card-title", "Thị trường"));
const idxRow = el("div", "wg-fin-row");
idxRow.appendChild(el("strong", null, "VN Index"));
idxRow.appendChild(el("span", null, "1.643,33"));
idxRow.appendChild(el("span", "wg-down", "-0,32%"));
c2.appendChild(idxRow);
const c3 = el("section", "wg-card");
c3.appendChild(el("div", "wg-card-title", "LaLiga"));
c3.appendChild(el("div", "wg-score-inline", "BAR  3 - 0  RSO"));
c3.appendChild(el("div", "wg-muted", "Chung kết · 20 thg 12"));
midRow.appendChild(c1);
midRow.appendChild(c2);
midRow.appendChild(c3);
content.appendChild(midRow);
if (compactMode) {
const newsRow = el("div", "wg-grid-3");
[
{ src: "Bản tin · 21 giờ", title: "Cập nhật lịch thi đấu bóng đá quốc tế" },
{ src: "Kinh tế · 22 giờ", title: "Diễn biến thị trường năng lượng ngày 19/12" },
{ src: "Đời sống · 23 giờ", title: "Gợi ý lịch trình cuối tuần tại Bình Dương" },
].forEach((n) => {
const card = el("section", "wg-card wg-news-card");
card.appendChild(el("div", "wg-muted", n.src));
card.appendChild(el("div", "wg-news-title", n.title));
newsRow.appendChild(card);
});
content.appendChild(newsRow);
}
}
function render() {
tabWidgets.classList.toggle("active", activeTab === "widgets");
tabDiscover.classList.toggle("active", activeTab === "discover");
content.textContent = "";
if (activeTab === "widgets") {
renderWidgetsTab();
} else {
renderDiscoverTab();
}
}
tabWidgets.addEventListener("click", () => {
activeTab = "widgets";
render();
});
tabDiscover.addEventListener("click", () => {
activeTab = "discover";
render();
});
function togglePanel(e) {
if (e) e.stopPropagation();
const willOpen = panel.hidden;
hideOtherFlyouts();
panel.hidden = !willOpen;
if (willOpen) render();
}
weatherTrigger.addEventListener("click", togglePanel);
document.addEventListener("click", (e) => {
if (
!panel.hidden &&
!e.target.closest(".w11-widgets-panel") &&
!e.target.closest(".tb-weather")
) {
panel.hidden = true;
}
});
document.addEventListener("keydown", (e) => {
if (e.key === "Escape") {
panel.hidden = true;
} else if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "w") {
e.preventDefault();
togglePanel(e);
}
});
})();

