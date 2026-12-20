(function () {
  const TAIL_KEY = "win11_26h2_settings_tail_v1";

  function loadTail() {
    try {
      const raw = localStorage.getItem(TAIL_KEY);
      return raw
        ? JSON.parse(raw)
        : {
            tz: "(UTC+07:00) Bangkok, Hanoi, Jakarta",
            region: "Việt Nam",
            ime: "Vietnamese Telex",
            benefitsOpen: true,
          };
    } catch {
      return {
        tz: "(UTC+07:00) Bangkok, Hanoi, Jakarta",
        region: "Việt Nam",
        ime: "Vietnamese Telex",
        benefitsOpen: true,
      };
    }
  }

  const tailState = loadTail();

  function saveTail() {
    try {
      localStorage.setItem(TAIL_KEY, JSON.stringify(tailState));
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

  function makeRow(badge, title, desc, rightGlyph, onClick) {
    const btn = el("button", "stgp-row wu-click-row");
    btn.type = "button";
    const left = el("div", "stgp-row-left");
    left.appendChild(el("span", "stgp-badge", badge));
    const txt = el("div", "stgp-row-text");
    txt.appendChild(el("div", "stgp-row-title", title));
    if (desc) txt.appendChild(el("div", "stgp-row-desc", desc));
    left.appendChild(txt);
    btn.appendChild(left);
    btn.appendChild(el("span", "stg-chevron", rightGlyph || ">"));
    if (onClick) btn.addEventListener("click", onClick);
    return btn;
  }

  function renderTimeLanguage(main) {
    main.textContent = "";
    main.appendChild(el("h2", "stg-heading", "Thời gian và ngôn ngữ"));

    const now = new Date();
    const hero = el("div", "stg-hero");
    const clockBox = el("div");
    clockBox.appendChild(
      el(
        "div",
        "st-big-clock",
        now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      )
    );
    clockBox.appendChild(
      el(
        "div",
        "stg-card-sub",
        now.toLocaleDateString("vi-VN", { day: "numeric", month: "long", year: "numeric" })
      )
    );
    hero.appendChild(clockBox);

    const stats = el("div", "stg-hero-stats");
    [
      ["Múi giờ", tailState.tz],
      ["Vùng", tailState.region],
    ].forEach(([t, s]) => {
      const b = el("div");
      b.appendChild(el("div", "stg-stat-title", t));
      b.appendChild(el("div", "stg-card-sub", s));
      stats.appendChild(b);
    });
    hero.appendChild(stats);
    main.appendChild(hero);

    const list = el("div", "stgp-list");
    list.appendChild(
      makeRow(
        "NG",
        "Ngày và giờ",
        "Múi giờ, cài đặt đồng hồ tự động, hiển thị lịch",
        ">",
        () => {
          tailState.tz =
            tailState.tz.includes("+07:00")
              ? "(UTC+09:00) Osaka, Sapporo, Tokyo"
              : "(UTC+07:00) Bangkok, Hanoi, Jakarta";
          saveTail();
          renderTimeLanguage(main);
        }
      )
    );
    list.appendChild(
      makeRow(
        "NN",
        "Ngôn ngữ và khu vực",
        "Ngôn ngữ hiển thị Windows, ngôn ngữ ưa thích, định dạng khu vực",
        ">",
        () => {
          tailState.region = tailState.region === "Việt Nam" ? "United States" : "Việt Nam";
          saveTail();
          renderTimeLanguage(main);
        }
      )
    );
    list.appendChild(
      makeRow(
        "KG",
        "Kiểu gõ",
        "Bàn phím cảm ứng, đề xuất văn bản · Đang chọn: " + tailState.ime,
        ">",
        () => {
          tailState.ime =
            tailState.ime === "Vietnamese Telex" ? "Vietnamese VNI" : "Vietnamese Telex";
          saveTail();
          renderTimeLanguage(main);
        }
      )
    );
    list.appendChild(
      makeRow(
        "GN",
        "Giọng nói",
        "Ngôn ngữ nói, thiết lập micrô nhận dạng giọng nói, tiếng"
      )
    );
    main.appendChild(list);
  }

  function renderAccounts(main) {
    const curUser =
      (typeof state !== "undefined" && state && state.user) || "Người quản trị";
    let noteText = "";

    function paint() {
      main.textContent = "";
      main.appendChild(el("h2", "stg-heading", "Tài khoản"));

      const hero = el("div", "stg-hero");
      const left = el("div", "stg-hero-left");
      const initials = curUser
        .split(/\s+/)
        .filter(Boolean)
        .slice(-2)
        .map((w) => w[0].toUpperCase())
        .join("");
      left.appendChild(el("div", "stg-avatar st-acc-avatar", initials || "TK"));
      const meta = el("div");
      meta.appendChild(el("div", "stg-hero-host", curUser.toUpperCase()));
      meta.appendChild(el("div", "stg-card-sub", "Tài khoản cục bộ"));
      meta.appendChild(el("div", "stg-card-sub", "Người quản trị"));
      left.appendChild(meta);
      hero.appendChild(left);

      const cloud = el("div");
      cloud.appendChild(el("div", "stg-stat-title", "OneDrive"));
      cloud.appendChild(el("div", "stg-card-sub", "Quản lý tệp"));
      hero.appendChild(cloud);
      main.appendChild(hero);

      const list = el("div", "stgp-list");
      list.appendChild(
        makeRow(
          "MS",
          "Tài khoản Microsoft và quyền lợi",
          "Xem các lợi ích miễn phí và các tính năng khác đi kèm tài khoản",
          tailState.benefitsOpen ? "^" : "v",
          () => {
            tailState.benefitsOpen = !tailState.benefitsOpen;
            saveTail();
            paint();
          }
        )
      );

      if (tailState.benefitsOpen) {
        const box = el("div", "wu-drawer");
        const top = el("div", "wu-drawer-row");
        const webCol = el("div");
        webCol.appendChild(el("div", "stgp-row-desc", "Các ứng dụng web đi kèm với tài khoản của bạn"));
        const badges = el("div", "st-web-badges");
        ["W", "X", "P", "O"].forEach((ch) => badges.appendChild(el("span", "st-app-dot", ch)));
        badges.appendChild(el("span", "stg-card-sub", "+ các ứng dụng khác"));
        webCol.appendChild(badges);

        const storeCol = el("div");
        storeCol.appendChild(el("div", "stgp-row-desc", "Bao gồm dung lượng lưu trữ"));
        storeCol.appendChild(el("div", "stgp-row-title", "5 GB"));
        const manageBtn = el("button", "stg-link-btn", "Quản lý bộ nhớ");
        manageBtn.type = "button";
        manageBtn.addEventListener("click", () => {
          noteText = "Dung lượng mô phỏng hiện dùng: 0,4 GB / 5,0 GB.";
          paint();
        });
        storeCol.appendChild(manageBtn);

        top.appendChild(webCol);
        top.appendChild(storeCol);
        box.appendChild(top);

        [
          ["Xem quyền lợi của tài khoản", "Xem các lợi ích"],
          ["Nhận được nhiều tiện ích hơn với gói đăng ký Microsoft 365", "Tải Microsoft 365"],
        ].forEach(([label, btnTxt]) => {
          const line = el("div", "wu-drawer-row");
          line.appendChild(el("span", "stgp-row-desc", label));
          const b = el("button", "qp-action-btn", btnTxt);
          b.type = "button";
          b.addEventListener("click", () => {
            noteText = btnTxt + " (tính năng minh họa cục bộ).";
            paint();
          });
          line.appendChild(b);
          box.appendChild(line);
        });
        list.appendChild(box);
      }

      if (noteText) {
        const info = el("div", "wu-drawer");
        info.appendChild(el("div", "stgp-row-desc", noteText));
        list.appendChild(info);
      }
      main.appendChild(list);

      main.appendChild(el("div", "wu-sec-title", "Cài đặt tài khoản"));
      const acctList = el("div", "stgp-list");
      [
        ["TT", "Thông tin của bạn", "Ảnh hồ sơ"],
        ["ĐN", "Tùy chọn đăng nhập", "Windows Hello, khóa bảo mật, mật khẩu, khoá động"],
        ["LK", "Thiết bị được liên kết", "Tìm, sửa chữa và quản lý thiết bị đã đăng nhập"],
        ["TK", "Tài khoản của bạn", "Thêm hoặc quản lý tài khoản được sử dụng trong Windows"],
        ["GĐ", "Gia đình", "Quản lý nhóm gia đình, chỉnh sửa loại tài khoản và quyền của thiết bị"],
        ["SL", "Sao lưu trong Windows", "Sao lưu các tệp, ứng dụng, tùy chọn để khôi phục trên nhiều thiết bị"],
        ["ND", "Người dùng khác", "Quyền truy cập thiết bị, người dùng cơ quan hoặc trường học, kiosk"],
        ["CV", "Truy nhập mạng nơi làm việc hoặc trường học", "Các tài nguyên tổ chức như email, ứng dụng và mạng"],
        ["PK", "Phím mật khẩu", "Sử dụng khuôn mặt, dấu vân tay hoặc mã PIN để đăng nhập ứng dụng và web"],
      ].forEach(([b, t, d]) => acctList.appendChild(makeRow(b, t, d, ">")));
      main.appendChild(acctList);

      main.appendChild(el("div", "wu-sec-title", "Cài đặt liên quan"));
      const relList = el("div", "stgp-list");
      [
        ["QR", "Quyền riêng tư của tài khoản", "Xem bảng điều khiển quyền riêng tư và quản lý dữ liệu hoạt động"],
        ["ĐK", "Đăng ký", "Quản lý các dịch vụ và đăng ký"],
        ["TT", "Các tùy chọn thanh toán", "Quản lý phương thức thanh toán cho các giao dịch mua"],
        ["ĐH", "Lịch sử đơn hàng", "Xem các giao dịch mua gần đây được thực hiện với tài khoản"],
        ["TG", "Trợ giúp về tài khoản & thanh toán", "Nhận hỗ trợ về đăng ký, thanh toán và lập hóa đơn"],
      ].forEach(([b, t, d]) => relList.appendChild(makeRow(b, t, d, "↗")));
      main.appendChild(relList);

      const helpBtn = el("button", "stg-link-btn", "Nhận trợ giúp");
      helpBtn.type = "button";
      helpBtn.addEventListener("click", () => {
        noteText = "Đang dùng tài khoản cục bộ trong phiên mô phỏng trình duyệt.";
        paint();
      });
      main.appendChild(helpBtn);
    }

    paint();
  }

  function renderAppsFull(main) {
    main.textContent = "";
    main.appendChild(el("h2", "stg-heading", "Ứng dụng"));

    const list = el("div", "stgp-list");
    [
      ["ĐC", "Ứng dụng đã cài đặt", "Gỡ cài đặt và quản lý ứng dụng trên PC của bạn"],
      ["NC", "Cài đặt ứng dụng nâng cao", "Chọn nơi tải ứng dụng, lưu trữ ứng dụng, gỡ cài đặt bản cập nhật"],
["MĐ", "Ứng dụng mặc định", "Mặc định cho loại tệp và liên kết, các mặc định khác"],
["HĐ", "Hành động", "Windows có thể đề xuất hành động từ các ứng dụng này."],
["WB", "Ứng dụng dành cho trang web", "Các trang web có thể mở trong ứng dụng thay vì trình duyệt"],
["VD", "Phát lại video", "Điều chỉnh video, phát trực tuyến HDR, tùy chọn pin"],
["KĐ", "Khởi động", "Các ứng dụng khởi động tự động khi bạn đăng nhập"],
["TT", "Tiếp tục", "Tiếp tục làm việc trên các thiết bị"],
].forEach(([b, t, d]) =>
list.appendChild(
makeRow(b, t, d, ">", () => {
if (t === "Khởi động" && typeof window.openTaskManager === "function") {
window.openTaskManager();
}
})
)
);
main.appendChild(list);
}
function bindShell(shell) {
if (!shell || shell.dataset.tailBound === "1") return;
shell.dataset.tailBound = "1";
const main = shell.querySelector(".stg-main");
if (!main) return;
shell.addEventListener("click", (e) => {
const navBtn = e.target.closest(".stg-nav-item");
if (!navBtn) return;
const label = navBtn.textContent.trim();
if (label === "Thời gian và ngôn ngữ") {
setTimeout(() => renderTimeLanguage(main), 0);
} else if (label === "Tài khoản") {
setTimeout(() => renderAccounts(main), 0);
} else if (label === "Ứng dụng") {
setTimeout(() => renderAppsFull(main), 0);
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

