(function () {
  const CORE_KEY = "win11_26h2_settings_core_v1";

  const themes = [
    { id: "bloom-dark", label: "Bloom Tối", bg: "linear-gradient(135deg, #061838, #1d6df2 60%, #040c1b)" },
    { id: "bloom-light", label: "Bloom Sáng", bg: "linear-gradient(135deg, #c7e2ff, #60a5fa 60%, #e6f2ff)" },
    { id: "mountain", label: "Đỉnh núi", bg: "linear-gradient(135deg, #0f172a, #64748b 55%, #e2e8f0)" },
    { id: "violet", label: "Ánh tím", bg: "linear-gradient(135deg, #1e1b4b, #7c3aed 55%, #0f172a)" },
    { id: "petal", label: "Cánh hoa", bg: "linear-gradient(135deg, #111827, #e11d48 55%, #f59e0b)" },
    { id: "coast", label: "Bờ biển", bg: "linear-gradient(135deg, #0c4a6e, #38bdf8 55%, #d6b88d)" },
  ];

  const defaults = {
    wifiOn: true,
    wifiName: "Bao Long",
    btOn: true,
    hotspotOn: false,
    airplaneOn: false,
    themeId: "bloom-dark",
  };

  function loadCore() {
    try {
      const raw = localStorage.getItem(CORE_KEY);
      return raw ? Object.assign({}, defaults, JSON.parse(raw)) : Object.assign({}, defaults);
    } catch {
      return Object.assign({}, defaults);
    }
  }

  const core = loadCore();

  function saveCore() {
    try {
      localStorage.setItem(CORE_KEY, JSON.stringify(core));
    } catch {
      /* bỏ qua nếu bộ nhớ đầy */
    }
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function getHostUser() {
    const host = (typeof state !== "undefined" && state && state.host) || "WIN11PRO-26H2";
    const user = (typeof state !== "undefined" && state && state.user) || "Bao Long";
    return { host, user };
  }

  function makeSwitch(isOn, onFlip) {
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

  function makeRow(opts) {
    const row = el("div", "stgp-row");
    const left = el("div", "stgp-row-left");
    left.appendChild(el("span", "stgp-badge", opts.badge));
    const txt = el("div", "stgp-row-text");
    txt.appendChild(el("div", "stgp-row-title", opts.title));
    if (opts.desc) txt.appendChild(el("div", "stgp-row-desc", opts.desc));
    left.appendChild(txt);
    row.appendChild(left);

    const right = el("div", "stgp-row-right");
    if (opts.btnLabel) {
      const b = el("button", "qp-action-btn primary", opts.btnLabel);
      b.type = "button";
      if (opts.onBtn) b.addEventListener("click", opts.onBtn);
      right.appendChild(b);
    }
    if (typeof opts.toggle === "boolean" && opts.onToggle) {
      right.appendChild(makeSwitch(opts.toggle, opts.onToggle));
    }
    if (opts.arrow !== false) {
      right.appendChild(el("span", "stg-chevron", ">"));
    }
    if (opts.onClick) {
      row.style.cursor = "pointer";
      row.addEventListener("click", opts.onClick);
    }
    row.appendChild(right);
    return row;
  }

  function makeThemeGrid(onPick) {
    const grid = el("div", "stg-wall-grid");
    themes.forEach((t) => {
      const tile = el("button", "stg-wall-tile" + (core.themeId === t.id ? " active" : ""));
      tile.type = "button";
      tile.title = t.label;
      tile.style.background = t.bg;
      tile.appendChild(el("span", "stg-wall-mini"));
      tile.addEventListener("click", () => {
        core.themeId = t.id;
        saveCore();
        const ws = document.getElementById("w11-workspace");
        if (ws) ws.style.background = t.bg;
        onPick();
      });
      grid.appendChild(tile);
    });
    return grid;
  }

  function promptRename(rerender) {
    const { host } = getHostUser();
    const next = prompt("Nhập tên thiết bị mới:", host);
    if (next && next.trim()) {
      const clean = next.trim().toUpperCase();
      if (typeof state !== "undefined" && state) {
        state.host = clean;
        if (typeof saveState === "function") saveState(state);
      }
      rerender();
    }
  }

  function jumpToNav(shell, labelText) {
    const target = Array.from(shell.querySelectorAll(".stg-nav-item")).find(
      (b) => b.textContent.trim() === labelText
    );
    if (target) target.click();
  }

  function renderHome(main, shell) {
    const { host } = getHostUser();
    const activeTheme = themes.find((t) => t.id === core.themeId) || themes[0];
    const colorMode = (typeof state !== "undefined" && state && state.theme) || "dark";

    main.textContent = "";
    main.appendChild(el("h2", "stg-heading", "Trang chủ"));

    const hero = el("div", "stg-hero");
    const left = el("div", "stg-hero-left");
    const thumb = el("div", "stg-hero-thumb");
    thumb.style.background = activeTheme.bg;
    const meta = el("div");
    meta.appendChild(el("div", "stg-hero-host", host));
    meta.appendChild(el("div", "stg-card-sub", "Windows 11 Pro 26H2 (Build 28000)"));
    const rename = el("button", "stg-link-btn", "Đổi tên");
    rename.type = "button";
    rename.addEventListener("click", () => promptRename(() => renderHome(main, shell)));
    meta.appendChild(rename);
    left.appendChild(thumb);
    left.appendChild(meta);
    hero.appendChild(left);

    const stats = el("div", "stg-hero-stats");
    [
      [core.wifiName, core.wifiOn ? "Đã kết nối, bảo mật" : "Wi-Fi đang tắt"],
      ["Windows Update", "Kiểm tra lần gần đây nhất: 2 giờ trước"],
    ].forEach(([t, s]) => {
      const box = el("div");
      box.appendChild(el("div", "stg-stat-title", t));
      box.appendChild(el("div", "stg-card-sub", s));
      stats.appendChild(box);
    });
    hero.appendChild(stats);
    main.appendChild(hero);

    const grid = el("div", "stg-grid");
    const col1 = el("div", "stg-col");
    const col2 = el("div", "stg-col");

    /* Cài đặt được đề xuất */
    const rec = el("section", "stg-card");
    rec.appendChild(el("div", "stg-card-title", "Cài đặt được đề xuất"));
    rec.appendChild(el("div", "stg-card-sub", "Cài đặt gần đây và thường được sử dụng"));
    rec.appendChild(
      makeRow({
        badge: "WF",
        title: "Wi-Fi",
        toggle: core.wifiOn,
        onToggle: () => {
          core.wifiOn = !core.wifiOn;
          saveCore();
          renderHome(main, shell);
        },
      })
    );
    rec.appendChild(
      makeRow({
        badge: "NG",
        title: "Nguồn và pin",
        onClick: () => jumpToNav(shell, "Hệ thống"),
      })
    );
    rec.appendChild(
      makeRow({
        badge: "ƯD",
        title: "Ứng dụng đã cài đặt",
        onClick: () => jumpToNav(shell, "Ứng dụng"),
      })
    );
    col1.appendChild(rec);

    /* Cá nhân hóa thiết bị của bạn */
    const pers = el("section", "stg-card");
    pers.appendChild(el("div", "stg-card-title", "Cá nhân hóa thiết bị của bạn"));
    pers.appendChild(makeThemeGrid(() => renderHome(main, shell)));
    const modeRow = el("div", "stg-mode-row");
    modeRow.appendChild(el("span", null, "Chế độ màu"));
    const sel = document.createElement("select");
    sel.className = "stg-select";
    [
      ["dark", "Tối"],
      ["light", "Sáng"],
    ].forEach(([v, txt]) => {
      const opt = el("option", null, txt);
      opt.value = v;
      sel.appendChild(opt);
    });
    sel.value = colorMode;
    sel.addEventListener("change", () => {
      if (typeof state !== "undefined" && state) {
        state.theme = sel.value;
        if (typeof saveState === "function") saveState(state);
      }
      if (typeof applyTheme === "function") applyTheme(sel.value);
    });
    modeRow.appendChild(sel);
    pers.appendChild(modeRow);
    pers.appendChild(
      makeRow({
        badge: "CN",
        title: "Duyệt tìm thêm nền, màu và chủ đề",
        onClick: () => jumpToNav(shell, "Cá nhân hoá"),
      })
    );
    col1.appendChild(pers);

    /* Thiết bị Bluetooth */
    const bt = el("section", "stg-card");
    bt.appendChild(el("div", "stg-card-title", "Thiết bị Bluetooth"));
    bt.appendChild(el("div", "stg-card-sub", "Quản lý, thêm và loại bỏ thiết bị"));
    bt.appendChild(
      makeRow({
        badge: "BT",
        title: "Bluetooth",
        desc: 'Có thể khám phá là "' + host + '"',
        toggle: core.btOn,
        arrow: false,
        onToggle: () => {
          core.btOn = !core.btOn;
          saveCore();
          renderHome(main, shell);
        },
      })
    );
    bt.appendChild(
      makeRow({
        badge: "ĐP",
        title: "Thiết bị đã ghép nối",
        desc: core.btOn ? "Đã kết nối · 80%" : "Bluetooth đang tắt",
      })
    );
    bt.appendChild(
      makeRow({
        badge: "+",
        title: "Xem tất cả thiết bị",
        btnLabel: "Thêm thiết bị",
        onClick: () => jumpToNav(shell, "Bluetooth và thiết bị"),
      })
    );
    col2.appendChild(bt);

    /* Tài khoản và quyền lợi */
    const acct = el("section", "stg-card");
    acct.appendChild(el("div", "stg-card-title", "Tài khoản Microsoft và quyền lợi"));
    acct.appendChild(
      el("div", "stg-card-sub", "Tài khoản đi kèm 5 GB dung lượng lưu trữ đám mây và các ứng dụng miễn phí.")
    );
    acct.appendChild(
      makeRow({
        badge: "WB",
        title: "Các ứng dụng web đi kèm với tài khoản của bạn",
        onClick: () => jumpToNav(shell, "Tài khoản"),
      })
    );
    acct.appendChild(
      makeRow({
        badge: "QL",
        title: "Nhận thêm quyền lợi khi sử dụng gói đăng ký",
        onClick: () => jumpToNav(shell, "Tài khoản"),
      })
    );
    col2.appendChild(acct);

    grid.appendChild(col1);
    grid.appendChild(col2);
    main.appendChild(grid);

    const foot = el("div", "ins-foot-links");
    ["Nhận trợ giúp", "Cung cấp phản hồi"].forEach((txt) => {
        const b = el("button", "ins-foot-btn", txt);
b.type = "button";
foot.appendChild(b);
});
main.appendChild(foot);
}
function renderSystemFull(main) {
const { host } = getHostUser();
const activeTheme = themes.find((t) => t.id === core.themeId) || themes[0];
main.textContent = "";
main.appendChild(el("h2", "stg-heading", "Hệ thống"));
const hero = el("div", "stg-hero");
const left = el("div", "stg-hero-left");
const thumb = el("div", "stg-hero-thumb");
thumb.style.background = activeTheme.bg;
const meta = el("div");
meta.appendChild(el("div", "stg-hero-host", host));
meta.appendChild(el("div", "stg-card-sub", "Windows 11 Pro 26H2 (Build 28000)"));
const rename = el("button", "stg-link-btn", "Đổi tên");
rename.type = "button";
rename.addEventListener("click", () => promptRename(() => renderSystemFull(main)));
meta.appendChild(rename);
left.appendChild(thumb);
left.appendChild(meta);
hero.appendChild(left);
const stats = el("div", "stg-hero-stats");
[
["Microsoft 365", "Bắt đầu"],
["Windows Update", "Kiểm tra lần gần đây nhất: 2 giờ trước"],
].forEach(([t, s]) => {
const box = el("div");
box.appendChild(el("div", "stg-stat-title", t));
box.appendChild(el("div", "stg-card-sub", s));
stats.appendChild(box);
});
hero.appendChild(stats);
main.appendChild(hero);
const list = el("div", "stgp-list");
[
["MH", "Màn hình", "Màn hình, độ sáng, ánh sáng đêm, hồ sơ hiển thị"],
["AT", "Âm thanh", "Mức âm lượng, đầu ra, đầu vào, thiết bị âm thanh"],
["TB", "Thông báo", "Cảnh báo từ ứng dụng và hệ thống, không làm phiền"],
["TT", "Tập trung", "Giảm xao nhãng"],
["NG", "Nguồn và pin", "Màn hình và chế độ ngủ, mức sử dụng pin, chế độ nguồn, tiết kiệm năng lượng"],
["LT", "Lưu trữ", "Dung lượng lưu trữ, ổ đĩa, quy tắc cấu hình"],
["CS", "Chia sẻ", "Chia sẻ tệp, ảnh, liên kết và nhiều nội dung khác"],
["ĐN", "Đa nhiệm", "Đính cửa sổ, màn hình nền, chuyển đổi tác vụ"],
["NC", "Nâng cao", "Hiệu suất, tối ưu hóa và các tính năng của nhà phát triển"],
["KH", "Kích hoạt", "Trạng thái kích hoạt, đăng ký, khóa sản phẩm"],
["SC", "Khắc phục sự cố", "Bộ hướng dẫn giải quyết trực tiếp được đề xuất, tùy chọn, lịch sử"],
["PH", "Phục hồi", "Đặt lại, khởi động nâng cao, quay lại"],
["CL", "Chiếu lên máy tính này", "Quyền, mã PIN ghép nối, khả năng khám phá"],
["TX", "Máy tính Từ xa", "Người dùng Máy tính Từ xa, các quyền kết nối"],
["BT", "Bảng tạm", "Lịch sử cắt và sao chép, đồng bộ hoá, xoá bảng tạm"],
["CP", "Cấu phần hệ thống", "Quản lý các cấu phần hệ thống được cài đặt sẵn trên Windows"],
["AI", "Thành phần AI", "Xem và gỡ cài đặt các cấu phần AI được cài đặt trên PC của bạn"],
["TC", "Tính năng tùy chọn", "Chức năng bổ sung cho thiết bị của bạn"],
["GT", "Giới thiệu", "Đặc tả thiết bị, đổi tên PC, đặc tả Windows"],
].forEach(([badge, title, desc]) => {
list.appendChild(
makeRow({
badge,
title,
desc,
onClick:
title === "Giới thiệu" && typeof window.runSystemCommand === "function"
? () => window.runSystemCommand("msinfo32")
: null,
})
);
});
main.appendChild(list);
}
function renderBluetoothFull(main) {
const { host } = getHostUser();
main.textContent = "";
main.appendChild(el("h2", "stg-heading", "Bluetooth và thiết bị"));
const topCards = el("div", "stgp-bt-cards");
const devCard = el("div", "stgp-bt-card");
devCard.appendChild(el("div", "stgp-phone-ico", "ĐP"));
devCard.appendChild(el("div", "stgp-row-title", "Thiết bị đã ghép nối"));
devCard.appendChild(el("div", "stgp-row-desc", core.btOn ? "Đã kết nối · 80%" : "Đã ngắt kết nối"));
topCards.appendChild(devCard);
const addCard = el("button", "stgp-bt-card stgp-bt-add");
addCard.type = "button";
addCard.appendChild(el("div", "stgp-plus", "+"));
addCard.appendChild(el("div", "stgp-row-title", "Thêm thiết bị"));
topCards.appendChild(addCard);
main.appendChild(topCards);
const viewMore = el("button", "stgp-wide-btn", "Xem thêm thiết bị");
viewMore.type = "button";
main.appendChild(viewMore);
const list = el("div", "stgp-list");
list.appendChild(
makeRow({
badge: "BT",
title: "Bluetooth",
desc: 'Có thể khám phá là "' + host + '"',
toggle: core.btOn,
arrow: false,
onToggle: () => {
core.btOn = !core.btOn;
saveCore();
renderBluetoothFull(main);
},
})
);
list.appendChild(
makeRow({
badge: "TB",
title: "Thiết bị",
desc: "Chuột, bàn phím, bút, âm thanh, màn hình và đế cắm, các thiết bị khác",
btnLabel: "Thêm thiết bị",
})
);
[
["IN", "Máy in và máy quét", "Tùy chọn"],
["DĐ", "Thiết bị di động", "Truy cập ngay vào thiết bị di động của bạn từ PC"],
["CM", "Camera", "Camera được kết nối, cài đặt ảnh mặc định"],
["CH", "Chuột", "Nút, tốc độ con trỏ chuột, cuộn"],
["BP", "Bàn phím", "Lặp ký tự, phím tắt"],
["BC", "Bàn chạm", "Nhấn, thao tác, cuộn, thu phóng"],
["CƯ", "Cảm ứng", "Thao tác, cuộn, thu phóng, nhấn"],
["PI", "Bút và Windows Ink", "Thuận tay phải hoặc thuận tay trái, thao tác nhanh qua nút trên bút, chữ viết tay"],
["PT", "Phát Tự động", "Mặc định cho ổ đĩa rời và thẻ bộ nhớ"],
["US", "USB", "Thông báo, trình tiết kiệm pin USB"],
].forEach(([badge, title, desc]) => list.appendChild(makeRow({ badge, title, desc })));
main.appendChild(list);
}
function renderNetworkFull(main) {
main.textContent = "";
main.appendChild(el("h2", "stg-heading", "Mạng và internet"));
const hero = el("div", "stg-hero");
const left = el("div", "stg-hero-left");
left.appendChild(el("div", "stgp-wifi-circle", "Wi"));
const meta = el("div");
meta.appendChild(
el("div", "stg-hero-host", core.wifiOn ? "Wi-Fi (" + core.wifiName + ")" : "Wi-Fi (Đã tắt)")
);
meta.appendChild(el("div", "stg-card-sub", core.wifiOn ? "Đã kết nối, bảo mật" : "Chưa kết nối"));
left.appendChild(meta);
hero.appendChild(left);
const stats = el("div", "stg-hero-stats");
[
["Thuộc tính", "Mạng công cộng · 5 GHz"],
["Sử dụng dữ liệu", "721.16 GB, 30 ngày qua"],
].forEach(([t, s]) => {
const box = el("div");
box.appendChild(el("div", "stg-stat-title", t));
box.appendChild(el("div", "stg-card-sub", s));
stats.appendChild(box);
});
hero.appendChild(stats);
main.appendChild(hero);
const list = el("div", "stgp-list");
list.appendChild(
makeRow({
badge: "WF",
title: "Wi-Fi",
desc: "Kết nối, quản lý các mạng đã biết, mạng đo được",
toggle: core.wifiOn,
onToggle: () => {
core.wifiOn = !core.wifiOn;
saveCore();
renderNetworkFull(main);
},
})
);
list.appendChild(
makeRow({
badge: "ET",
title: "Ethernet",
desc: "Xác thực, cài đặt IP và DNS, mạng đo được",
})
);
list.appendChild(
makeRow({
badge: "VP",
title: "VPN",
desc: "Thêm, kết nối, quản lý",
})
);
list.appendChild(
makeRow({
badge: "HS",
title: "Điểm truy cập di động",
desc: "Chia sẻ kết nối internet của bạn",
toggle: core.hotspotOn,
onToggle: () => {
core.hotspotOn = !core.hotspotOn;
saveCore();
renderNetworkFull(main);
},
})
);
list.appendChild(
makeRow({
badge: "MB",
title: "Chế độ trên máy bay",
desc: "Dừng giao tiếp không dây",
toggle: core.airplaneOn,
onToggle: () => {
core.airplaneOn = !core.airplaneOn;
if (core.airplaneOn) core.wifiOn = false;
saveCore();
renderNetworkFull(main);
},
})
);
list.appendChild(
makeRow({
badge: "PX",
title: "Proxy",
desc: "Máy chủ proxy cho kết nối Wi-Fi và Ethernet",
})
);
list.appendChild(
makeRow({
badge: "QS",
title: "Quay số",
desc: "Thiết lập kết nối internet quay số",
})
);
list.appendChild(
makeRow({
badge: "NC",
title: "Cài đặt mạng nâng cao",
desc: "Xem tất cả bộ điều hợp mạng, đặt lại mạng",
})
);
main.appendChild(list);
}
function renderPersonalizeFull(main) {
const activeTheme = themes.find((t) => t.id === core.themeId) || themes[0];
main.textContent = "";
main.appendChild(el("h2", "stg-heading", "Cá nhân hoá"));
const top = el("div", "stgp-pers-top");
const preview = el("div", "stgp-pers-preview");
preview.style.background = activeTheme.bg;
top.appendChild(preview);
const picker = el("div", "stgp-pers-picker");
picker.appendChild(el("div", "stg-stat-title", "Chọn chủ đề để áp dụng"));
picker.appendChild(makeThemeGrid(() => renderPersonalizeFull(main)));
top.appendChild(picker);
main.appendChild(top);
const list = el("div", "stgp-list");
[
["NN", "Nền", "Hình nền, màu, trình chiếu"],
["MS", "Màu", "Màu chủ đề, hiệu ứng độ trong suốt, chủ đề màu"],
["CĐ", "Chủ đề", "Cài đặt, tạo, quản lý"],
["CS", "Chiếu sáng Động", "Thiết bị được kết nối, hiệu ứng, cài đặt ứng dụng"],
["MK", "Màn hình khóa", "Hình ảnh màn hình khóa, ứng dụng, hình ảnh động"],
["VB", "Giao diện nhập văn bản", "Bàn phím cảm ứng, nhập liệu bằng giọng nói, biểu tượng cảm xúc và hơn thế nữa"],
["BĐ", "Bắt đầu", "Ứng dụng và mục gần đây, thư mục"],
["TV", "Thanh tác vụ", "Hành vi thanh tác vụ, biểu tượng ghim trên thanh tác vụ"],
["NC", "Menu ngữ cảnh", "Hành động tệp, phần mở rộng, tổ chức"],
["PC", "Phông chữ", "Cài đặt, quản lý"],
["SD", "Sử dụng thiết bị", "Chọn các cách bạn định sử dụng thiết bị để nhận mẹo và đề xuất"],
].forEach(([badge, title, desc]) => list.appendChild(makeRow({ badge, title, desc })));
main.appendChild(list);
}
const pageMap = {
"Trang chủ": renderHome,
"Hệ thống": renderSystemFull,
"Bluetooth và thiết bị": renderBluetoothFull,
"Mạng và Internet": renderNetworkFull,
"Mạng và internet": renderNetworkFull,
"Cá nhân hoá": renderPersonalizeFull,
};
function bindShell(shell) {
if (!shell || shell.dataset.coreFullBound === "1") return;
shell.dataset.coreFullBound = "1";
const main = shell.querySelector(".stg-main");
if (!main) return;
const currentHeading = main.querySelector(".stg-heading");
if (currentHeading && currentHeading.textContent.trim() === "Trang chủ") {
renderHome(main, shell);
}
shell.addEventListener("click", (e) => {
const navBtn = e.target.closest(".stg-nav-item");
if (!navBtn) return;
const fn = pageMap[navBtn.textContent.trim()];
if (fn) {
setTimeout(() => fn(main, shell), 0);
}
});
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

