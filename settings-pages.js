(function () {
  const pageState = {
    btOn: true,
    wifiOn: true,
    hotspotOn: false,
    airplaneOn: false,
    selectedTheme: "bloom-dark",
  };

  const themes = [
    { id: "bloom-dark", label: "Bloom Tối", bg: "linear-gradient(135deg, #061838, #1d6df2 60%, #040c1b)" },
    { id: "bloom-light", label: "Bloom Sáng", bg: "linear-gradient(135deg, #c7e2ff, #60a5fa 60%, #e6f2ff)" },
    { id: "mountain", label: "Đỉnh núi", bg: "linear-gradient(135deg, #0f172a, #64748b 55%, #e2e8f0)" },
    { id: "violet", label: "Ánh tím", bg: "linear-gradient(135deg, #1e1b4b, #7c3aed 55%, #0f172a)" },
    { id: "lotus", label: "Cánh hoa", bg: "linear-gradient(135deg, #111827, #e11d48 55%, #f59e0b)" },
    { id: "coast", label: "Bờ biển", bg: "linear-gradient(135deg, #0c4a6e, #38bdf8 55%, #d6b88d)" },
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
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

  function makeSettingRow(opts) {
    const row = el("div", "stgp-row");
    const left = el("div", "stgp-row-left");
    left.appendChild(el("span", "stgp-badge", opts.badge));
    const textBox = el("div", "stgp-row-text");
    textBox.appendChild(el("div", "stgp-row-title", opts.title));
    if (opts.desc) textBox.appendChild(el("div", "stgp-row-desc", opts.desc));
    left.appendChild(textBox);
    row.appendChild(left);

    const right = el("div", "stgp-row-right");
    if (opts.actionLabel) {
      const btn = el("button", "qp-action-btn primary", opts.actionLabel);
      btn.type = "button";
      if (opts.onAction) btn.addEventListener("click", opts.onAction);
      right.appendChild(btn);
    }
    if (typeof opts.toggle === "boolean" && opts.onToggle) {
      right.appendChild(makeToggle(opts.toggle, opts.onToggle));
    }
    if (opts.arrow !== false) {
      right.appendChild(el("span", "stg-chevron", ">"));
    }
    row.appendChild(right);
    return row;
  }

  function renderSystem(container, ctx, rerender) {
    const hero = el("div", "stg-hero");
    const left = el("div", "stg-hero-left");
    left.appendChild(el("div", "stg-hero-thumb"));
    const meta = el("div");
    meta.appendChild(el("div", "stg-hero-host", ctx.host));
    meta.appendChild(el("div", "stg-card-sub", "Windows 11 Pro 26H2 (Build 28000)"));
    const rename = el("button", "stg-link-btn", "Đổi tên");
    rename.type = "button";
    rename.addEventListener("click", () => {
      const next = prompt("Nhập tên thiết bị mới:", ctx.host);
      if (next && next.trim()) {
        ctx.host = next.trim().toUpperCase();
        if (typeof state !== "undefined" && state) {
          state.host = ctx.host;
          if (typeof saveState === "function") saveState(state);
        }
        rerender();
      }
    });
    meta.appendChild(rename);
    left.appendChild(meta);

    const stats = el("div", "stg-hero-stats");
    [
      { t: "Microsoft 365", s: "Bắt đầu" },
      { t: "Windows Update", s: "Kiểm tra lần gần đây nhất: 1 giờ trước" },
    ].forEach((st) => {
      const b = el("div");
      b.appendChild(el("div", "stg-stat-title", st.t));
      b.appendChild(el("div", "stg-card-sub", st.s));
      stats.appendChild(b);
    });
    hero.appendChild(left);
    hero.appendChild(stats);
    container.appendChild(hero);

    const list = el("div", "stgp-list");
    [
      { badge: "MH", title: "Màn hình", desc: "Màn hình, độ sáng, ánh sáng đêm, hồ sơ hiển thị" },
      { badge: "AT", title: "Âm thanh", desc: "Mức âm lượng, đầu ra, đầu vào, thiết bị âm thanh" },
      { badge: "TB", title: "Thông báo", desc: "Cảnh báo từ ứng dụng và hệ thống, không làm phiền" },
      { badge: "TT", title: "Tập trung", desc: "Giảm xao nhãng" },
      { badge: "NG", title: "Nguồn", desc: "Màn hình và chế độ ngủ, chế độ nguồn" },
      { badge: "LT", title: "Lưu trữ", desc: "Dung lượng lưu trữ, ổ đĩa, quy tắc cấu hình" },
      { badge: "CS", title: "Chia sẻ", desc: "Chia sẻ tệp, ảnh, liên kết và nhiều nội dung khác" },
      { badge: "ĐN", title: "Đa nhiệm", desc: "Đính cửa sổ, màn hình nền, chuyển đổi tác vụ" },
      { badge: "NC", title: "Nâng cao", desc: "Hiệu suất, tối ưu hóa và các tính năng của nhà phát triển" },
      { badge: "KH", title: "Kích hoạt", desc: "Trạng thái bản quyền Windows 11 Pro 26H2" },
    ].forEach((r) => list.appendChild(makeSettingRow(r)));
    container.appendChild(list);
  }

  function renderBluetooth(container, ctx, rerender) {
    const topCards = el("div", "stgp-bt-cards");

    const devCard = el("div", "stgp-bt-card");
    devCard.appendChild(el("div", "stgp-phone-ico", "TB"));
    devCard.appendChild(el("div", "stgp-row-title", "Thiết bị đã ghép nối"));
    devCard.appendChild(el("div", "stgp-row-desc", "Đã ghép nối"));
    topCards.appendChild(devCard);

    const addCard = el("button", "stgp-bt-card stgp-bt-add");
    addCard.type = "button";
    addCard.appendChild(el("div", "stgp-plus", "+"));
    addCard.appendChild(el("div", "stgp-row-title", "Thêm thiết bị"));
    topCards.appendChild(addCard);

    container.appendChild(topCards);

    const viewMore = el("button", "stgp-wide-btn", "Xem thêm thiết bị");
    viewMore.type = "button";
    container.appendChild(viewMore);

    const list = el("div", "stgp-list");
    list.appendChild(
      makeSettingRow({
        badge: "BT",
        title: "Bluetooth",
        desc: 'Có thể khám phá là "' + ctx.host + '"',
        toggle: pageState.btOn,
        arrow: false,
        onToggle: () => {
          pageState.btOn = !pageState.btOn;
          rerender();
        },
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "PK",
        title: "Thiết bị",
        desc: "Chuột, bàn phím, bút, âm thanh, màn hình và đế cắm, các thiết bị khác",
        actionLabel: "Thêm thiết bị",
      })
    );
    [
      { badge: "IN", title: "Máy in và máy quét", desc: "Tùy chọn" },
      { badge: "DĐ", title: "Thiết bị di động", desc: "Truy cập ngay vào thiết bị di động của bạn từ PC" },
      { badge: "CM", title: "Camera", desc: "Camera được kết nối, cài đặt ảnh mặc định" },
      { badge: "CH", title: "Chuột", desc: "Nút, tốc độ con trỏ chuột, cuộn" },
      { badge: "BP", title: "Bàn phím", desc: "Lặp ký tự, phím tắt" },
    ].forEach((r) => list.appendChild(makeSettingRow(r)));
    container.appendChild(list);
  }

  function renderNetwork(container, _ctx, rerender) {
    const hero = el("div", "stg-hero");
    const left = el("div", "stg-hero-left");
    left.appendChild(el("div", "stgp-wifi-circle", "Wi"));
    const meta = el("div");
    meta.appendChild(el("div", "stg-hero-host", pageState.wifiOn ? "Wi-Fi (MindX Space)" : "Wi-Fi (Đã tắt)"));
    meta.appendChild(el("div", "stg-card-sub", pageState.wifiOn ? "Đã kết nối, bảo mật" : "Chưa kết nối"));
    left.appendChild(meta);

    const stats = el("div", "stg-hero-stats");
    [
      { t: "Thuộc tính", s: "Mạng riêng tư · 5 GHz" },
      { t: "Sử dụng dữ liệu", s: "9,55 GB, 30 ngày qua" },
    ].forEach((st) => {
      const b = el("div");
      b.appendChild(el("div", "stg-stat-title", st.t));
      b.appendChild(el("div", "stg-card-sub", st.s));
      stats.appendChild(b);
    });
    hero.appendChild(left);
    hero.appendChild(stats);
    container.appendChild(hero);

    const list = el("div", "stgp-list");
    list.appendChild(
      makeSettingRow({
        badge: "WF",
        title: "Wi-Fi",
        desc: "Kết nối, quản lý các mạng đã biết, mạng đo được",
        toggle: pageState.wifiOn,
        onToggle: () => {
          pageState.wifiOn = !pageState.wifiOn;
          rerender();
        },
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "ET",
        title: "Ethernet",
        desc: "Xác thực, cài đặt IP và DNS, mạng đo được",
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "VP",
        title: "VPN",
        desc: "Thêm, kết nối, quản lý",
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "HS",
        title: "Điểm truy cập di động",
        desc: "Chia sẻ kết nối internet của bạn",
        toggle: pageState.hotspotOn,
        onToggle: () => {
          pageState.hotspotOn = !pageState.hotspotOn;
          rerender();
        },
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "MB",
        title: "Chế độ trên máy bay",
        desc: "Dừng giao tiếp không dây",
        toggle: pageState.airplaneOn,
        onToggle: () => {
          pageState.airplaneOn = !pageState.airplaneOn;
          rerender();
        },
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "PX",
        title: "Proxy",
        desc: "Máy chủ proxy cho kết nối Wi-Fi và Ethernet",
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "QS",
        title: "Quay số",
        desc: "Thiết lập kết nối internet quay số",
      })
    );
    list.appendChild(
      makeSettingRow({
        badge: "NC",
        title: "Cài đặt mạng nâng cao",
        desc: "Xem tất cả bộ điều hợp mạng, đặt lại mạng",
      })
    );
    container.appendChild(list);
  }

  function renderPersonalize(container, _ctx, rerender) {
    const top = el("div", "stgp-pers-top");
    const activeTheme = themes.find((t) => t.id === pageState.selectedTheme) || themes[0];
    const preview = el("div", "stgp-pers-preview");
    preview.style.background = activeTheme.bg;
    top.appendChild(preview);
    const picker = el("div", "stgp-pers-picker");
picker.appendChild(el("div", "stg-stat-title", "Chọn chủ đề để áp dụng"));
const grid = el("div", "stg-wall-grid");
themes.forEach((t) => {
const tile = el("button", "stg-wall-tile" + (t.id === pageState.selectedTheme ? " active" : ""));
tile.type = "button";
tile.title = t.label;
tile.style.background = t.bg;
tile.appendChild(el("span", "stg-wall-mini"));
tile.addEventListener("click", () => {
pageState.selectedTheme = t.id;
const ws = document.getElementById("w11-workspace");
if (ws) ws.style.background = t.bg;
rerender();
});
grid.appendChild(tile);
});
picker.appendChild(grid);
top.appendChild(picker);
container.appendChild(top);
const list = el("div", "stgp-list");
[
{ badge: "NN", title: "Nền", desc: "Hình nền, màu, trình chiếu" },
{ badge: "MS", title: "Màu", desc: "Màu chủ đề, hiệu ứng độ trong suốt, chủ đề màu" },
{ badge: "CĐ", title: "Chủ đề", desc: "Cài đặt, tạo, quản lý" },
{ badge: "CS", title: "Chiếu sáng Động", desc: "Thiết bị được kết nối, hiệu ứng, cài đặt ứng dụng" },
{ badge: "MK", title: "Màn hình khóa", desc: "Hình ảnh màn hình khóa, ứng dụng, hình ảnh động" },
{ badge: "VB", title: "Giao diện nhập văn bản", desc: "Bàn phím cảm ứng, nhập liệu bằng giọng nói, biểu tượng cảm xúc" },
{ badge: "BĐ", title: "Bắt đầu", desc: "Ứng dụng và mục gần đây, thư mục" },
{ badge: "TV", title: "Thanh tác vụ", desc: "Hành vi thanh tác vụ, biểu tượng ghim trên thanh tác vụ" },
].forEach((r) => list.appendChild(makeSettingRow(r)));
container.appendChild(list);
}
function renderApps(container) {
const list = el("div", "stgp-list");
[
{ badge: "ĐC", title: "Ứng dụng đã cài đặt", desc: "Gỡ cài đặt và quản lý ứng dụng trên PC của bạn" },
{ badge: "NC", title: "Cài đặt ứng dụng nâng cao", desc: "Chọn nơi tải ứng dụng, lưu trữ ứng dụng, gỡ cài đặt bản cập nhật" },
{ badge: "MĐ", title: "Ứng dụng mặc định", desc: "Mặc định cho loại tệp và liên kết, các mặc định khác" },
{ badge: "HĐ", title: "Hành động", desc: "Windows có thể đề xuất hành động từ các ứng dụng này" },
{ badge: "WB", title: "Ứng dụng dành cho trang web", desc: "Các trang web có thể mở trong ứng dụng thay vì trình duyệt" },
{ badge: "VD", title: "Phát lại video", desc: "Điều chỉnh video, phát trực tuyến HDR, tùy chọn nguồn" },
{ badge: "KĐ", title: "Khởi động", desc: "Các ứng dụng khởi động tự động khi bạn đăng nhập" },
{ badge: "TT", title: "Tiếp tục", desc: "Tiếp tục làm việc trên các thiết bị" },
].forEach((r) => list.appendChild(makeSettingRow(r)));
container.appendChild(list);
}
const renderers = {
"Hệ thống": renderSystem,
"Bluetooth và thiết bị": renderBluetooth,
"Mạng và Internet": renderNetwork,
"Cá nhân hoá": renderPersonalize,
"Ứng dụng": renderApps,
};
if (typeof window.buildSettings !== "function") return;
const origBuildSettings = window.buildSettings;
window.buildSettings = function () {
const shell = origBuildSettings();
const main = shell.querySelector(".stg-main");
if (!main) return shell;
const ctx = {
host: (typeof state !== "undefined" && state && state.host) || "WIN11PRO-26H2",
};
let busy = false;
function enhance() {
if (busy) return;
const heading = main.querySelector(".stg-heading");
if (!heading) return;
const fn = renderers[heading.textContent.trim()];
if (!fn) return;
busy = true;
main.textContent = "";
main.appendChild(heading);
fn(main, ctx, enhance);
busy = false;
}
const obs = new MutationObserver(enhance);
obs.observe(main, { childList: true });
return shell;
};
})();


