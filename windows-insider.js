(function () {
  const INSIDER_KEY = "win11_26h2_insider_v1";

  function loadInsider() {
    const fallbackUser =
      (typeof state !== "undefined" && state && state.user) || "Tài khoản cục bộ";
    try {
      const raw = localStorage.getItem(INSIDER_KEY);
      return raw
        ? JSON.parse(raw)
        : {
            channel: "beta",
            unenroll: false,
            account: fallbackUser,
            advOpen: false,
          };
    } catch {
      return {
        channel: "beta",
        unenroll: false,
        account: fallbackUser,
        advOpen: false,
      };
    }
  }

  let insider = loadInsider();

  function saveInsider() {
    try {
      localStorage.setItem(INSIDER_KEY, JSON.stringify(insider));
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

  const channels = [
    {
      id: "dev",
      title: "Thử nghiệm",
      desc: "Nhận quyền truy cập sớm vào các tính năng đang được phát triển cho phiên bản Windows hiện tại của bạn. Các thay đổi có thể diễn ra, bị trì hoãn hoặc không được thực hiện.",
    },
    {
      id: "beta",
      title: "Beta",
      desc: "Xem trước các tính năng và bản sửa lỗi gần hoàn thiện trước khi phát hành rộng rãi",
    },
    {
      id: "rp",
      title: "Release Preview",
      desc: "Xem trước bản sửa lỗi và tính năng chính sắp phát hành cùng quyền truy cập tùy chọn vào phiên bản Windows tiếp theo.",
    },
  ];

  function renderInsiderPage(main, onBackToUpdate) {
    let infoNote = "";

    function paint() {
      main.textContent = "";

      const crumb = el("h2", "stg-heading ins-crumb");
      const backLink = el("button", "ins-crumb-btn", "Windows Update");
      backLink.type = "button";
      backLink.addEventListener("click", onBackToUpdate);
      crumb.appendChild(backLink);
      crumb.appendChild(el("span", "ins-crumb-sep", " > "));
      crumb.appendChild(el("span", null, "Chương trình Người dùng Nội bộ Windows"));
      main.appendChild(crumb);

      const channelCard = el("section", "stg-card ins-card");
      channelCard.appendChild(el("div", "ins-card-title", "Chọn trải nghiệm của bạn"));

      channels.forEach((ch) => {
        const row = el("label", "ins-radio-row");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "win-insider-channel";
        radio.className = "ins-radio";
        radio.checked = insider.channel === ch.id;
        radio.addEventListener("change", () => {
          insider.channel = ch.id;
          saveInsider();
          paint();
        });

        const textWrap = el("div", "ins-radio-text");
        textWrap.appendChild(el("div", "stgp-row-title", ch.title));
        textWrap.appendChild(el("div", "stgp-row-desc", ch.desc));

        row.appendChild(radio);
        row.appendChild(textWrap);
        channelCard.appendChild(row);
      });
      main.appendChild(channelCard);

      const list = el("div", "stgp-list");

      const advBtn = el("button", "stgp-row wu-click-row");
      advBtn.type = "button";
      const advLeft = el("div", "stgp-row-left");
      advLeft.appendChild(el("span", "stgp-badge", "NC"));
      advLeft.appendChild(el("div", "stgp-row-title", "Tùy chọn nâng cao"));
      advBtn.appendChild(advLeft);
      advBtn.appendChild(el("span", "stg-chevron", insider.advOpen ? "^" : "v"));
      advBtn.addEventListener("click", () => {
        insider.advOpen = !insider.advOpen;
        saveInsider();
        paint();
      });
      list.appendChild(advBtn);

      if (insider.advOpen) {
        const advDrawer = el("div", "wu-drawer");
        advDrawer.appendChild(
          el(
            "div",
            "stgp-row-desc",
            "Kênh đang chọn: " +
              (channels.find((c) => c.id === insider.channel) || channels[1]).title +
              " · Nhánh bản dựng: 26H2 (OS Build 28000.1)"
          )
        );
        list.appendChild(advDrawer);
      }

      const unenrollRow = el("div", "stgp-row");
      const unenrollLeft = el("div", "stgp-row-left");
      unenrollLeft.appendChild(el("span", "stgp-badge", "HĐ"));
      const unenrollTxt = el("div", "stgp-row-text");
      unenrollTxt.appendChild(el("div", "stgp-row-title", "Hủy đăng ký thiết bị"));
      unenrollTxt.appendChild(
        el("div", "stgp-row-desc", "Hủy đăng ký thiết bị để không nhận các bản dựng xem trước")
      );
      unenrollLeft.appendChild(unenrollTxt);

      const unenrollRight = el("div", "stg-switch-wrap");
      unenrollRight.appendChild(el("span", null, insider.unenroll ? "Bật" : "Tắt"));
      const sw = el("button", "qp-switch" + (insider.unenroll ? " on" : ""));
      sw.type = "button";
      sw.addEventListener("click", () => {
        insider.unenroll = !insider.unenroll;
        saveInsider();
        paint();
      });
      unenrollRight.appendChild(sw);
      unenrollRow.appendChild(unenrollLeft);
      unenrollRow.appendChild(unenrollRight);
      list.appendChild(unenrollRow);

      const accRow = el("div", "stgp-row");
      const accLeft = el("div", "stgp-row-left");
      accLeft.appendChild(el("span", "stgp-badge", "TK"));
      accLeft.appendChild(
        el("div", "stgp-row-title", "Đã đăng nhập với tư cách " + insider.account)
      );
      const changeBtn = el("button", "qp-action-btn", "Thay đổi");
      changeBtn.type = "button";
      changeBtn.addEventListener("click", () => {
        const next = prompt("Nhập tên tài khoản hiển thị:", insider.account);
        if (next && next.trim()) {
          insider.account = next.trim();
          saveInsider();
          paint();
        }
      });
      accRow.appendChild(accLeft);
      accRow.appendChild(changeBtn);
      list.appendChild(accRow);

      const relRow = el("div", "stgp-row ins-related-row");
      relRow.appendChild(el("span", "stgp-row-title ins-rel-label", "Liên kết liên quan"));
      const relLinks = el("div", "ins-rel-links");
      [
        ["Giới thiệu Chương trình Người dùng Nội bộ Windows", "Kênh xem trước cho phép thử tính năng trước khi phát hành chính thức."],
        ["Có gì trong bản dựng mới nhất", "Bản dựng 28000.1 (26H2) cập nhật giao diện Cài đặt và hộp thoại Chạy."],
        ["Lịch sử cập nhật", "Xem danh sách bản vá và driver trong trang Windows Update."],
        ["Thông tin bản dựng hệ điều hành", "Windows 11 Pro 26H2 · OS Build 28000.1 (mô phỏng trình duyệt)."],
      ].forEach(([lbl, msg]) => {
        const b = el("button", "stg-link-btn", lbl);
        b.type = "button";
        b.addEventListener("click", () => {
          infoNote = msg;
          paint();
        });
        relLinks.appendChild(b);
      });
      relRow.appendChild(relLinks);
      list.appendChild(relRow);

      if (infoNote) {
        const noteBox = el("div", "wu-drawer");
        noteBox.appendChild(el("div", "stgp-row-desc", infoNote));
        list.appendChild(noteBox);
      }

      main.appendChild(list);

      const footLinks = el("div", "ins-foot-links");
      ["Nhận trợ giúp", "Cung cấp phản hồi"].forEach((txt) => {
        const b = el("button", "ins-foot-btn", txt);
        b.type = "button";
        b.addEventListener("click", () => {
          infoNote = txt + ": Đã ghi nhận trong phiên mô phỏng cục bộ.";
          paint();
        });
        footLinks.appendChild(b);
      });
      main.appendChild(footLinks);
    }

    paint();
  }

  function injectInsiderRow(main, reopenUpdate) {
    const list = main.querySelector(".stgp-list");
    if (!list || list.querySelector(".ins-entry-row")) return;

    const row = el("button", "stgp-row wu-click-row ins-entry-row");
    row.type = "button";
    const left = el("div", "stgp-row-left");
    left.appendChild(el("span", "stgp-badge", "NB"));
    const txt = el("div", "stgp-row-text");
    txt.appendChild(el("div", "stgp-row-title", "Chương trình Người dùng Nội bộ Windows"));
    txt.appendChild(
      el(
        "div",
        "stgp-row-desc",
        "Tải bản dựng xem trước của Windows để chia sẻ phản hồi về các tính năng mới và bản cập nhật"
      )
    );
    left.appendChild(txt);
    row.appendChild(left);
    row.appendChild(el("span", "stg-chevron", ">"));
    row.addEventListener("click", () => {
      renderInsiderPage(main, reopenUpdate);
    });
    list.appendChild(row);
  }

    function bindShell(shell) {
    if (!shell || shell.dataset.insBound === "1") return;
    shell.dataset.insBound = "1";
    const main = shell.querySelector(".stg-main");
    if (!main) return;

    function openUpdateWithInsider() {
      const updateNav = Array.from(shell.querySelectorAll(".stg-nav-item")).find(
        (btn) => btn.textContent.trim() === "Windows Update"
      );
      if (updateNav) updateNav.click();
      scheduleInject();
    }

    function scheduleInject() {
      setTimeout(() => {
        const heading = main.querySelector(".stg-heading");
        if (heading && heading.textContent.trim() === "Windows Update") {
          injectInsiderRow(main, openUpdateWithInsider);
        }
      }, 30);
    }

    shell.addEventListener("click", scheduleInject);
    shell.addEventListener("change", scheduleInject);
    scheduleInject();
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
