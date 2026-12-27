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
            pendingChannel: null,
            unenroll: false,
            account: fallbackUser,
            advOpen: false,
          };
    } catch {
      return {
        channel: "beta",
        pendingChannel: null,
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

  // Hiệu ứng khởi động lại áp dụng kênh Insider (và kích hoạt GSOD nếu chọn kênh Thử nghiệm)
  function triggerInsiderRestart(targetChannelId) {
    const targetObj = channels.find((c) => c.id === targetChannelId) || channels[1];
    insider.channel = targetChannelId;
    insider.pendingChannel = null;
    saveInsider();

    const screen = document.createElement("div");
    screen.style.cssText =
      "position: fixed; inset: 0; background: #000000; color: #ffffff;" +
      "z-index: 999990; display: flex; flex-direction: column; align-items: center;" +
      "justify-content: center; font-family: 'Segoe UI', sans-serif; user-select: none;";

    screen.innerHTML =
      '<div style="width: 44px; height: 44px; border: 3px solid rgba(255,255,255,0.2);' +
      'border-top-color: #60cdff; border-radius: 50%; animation: insSpin 0.9s linear infinite; margin-bottom: 22px;"></div>' +
      '<div style="font-size: 20px; font-weight: 400; margin-bottom: 8px;">Đang khởi động lại sang kênh ' +
      targetObj.title +
      "...</div>" +
      '<div style="font-size: 14px; color: #aaa;">Đang áp dụng cấu hình Windows Insider Preview (Build 28000.1)</div>' +
      "<style>@keyframes insSpin { to { transform: rotate(360deg); } }</style>";

    document.body.appendChild(screen);

    setTimeout(() => {
      // Nếu người dùng liều chọn kênh "Thử nghiệm" -> Dính GSOD xanh lá đặc trưng của Insider!
      if (targetChannelId === "dev") {
        screen.remove();
        if (window.WinSapSOD) {
          window.WinSapSOD.trigger({
            type: "GSOD",
            stopCode: "INSIDER_DEV_CHANNEL_KERNEL_PANIC",
            reason: "Kênh Thử nghiệm (Dev/Canary) chưa ổn định đã làm sập nhân Win Sập ngay khi khởi động lại!",
          });
        } else if (window.triggerWinSapBSOD) {
          window.triggerWinSapBSOD(
            "INSIDER_DEV_CHANNEL_KERNEL_PANIC",
            "Kênh Thử nghiệm (Dev/Canary) làm sập Win Sập!",
            "GSOD"
          );
        } else {
          location.reload();
        }
      } else {
        location.reload();
      }
    }, 2200);
  }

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

      // Banner yêu cầu khởi động lại khi vừa đổi kênh Insider
      const activeChoice = insider.pendingChannel || insider.channel;
      if (insider.pendingChannel && insider.pendingChannel !== insider.channel) {
        const targetCh = channels.find((c) => c.id === insider.pendingChannel);
        const restartBanner = el("div", "stg-card ins-card");
        restartBanner.style.cssText =
          "border-left: 4px solid #60cdff; background: rgba(96, 205, 255, 0.08);" +
          "display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;";

        const msgWrap = el("div");
        const msgTitle = el("div", "stgp-row-title", "🔄 Yêu cầu khởi động lại thiết bị");
        const msgDesc = el(
          "div",
          "stgp-row-desc",
          'Bạn đã chọn chuyển sang kênh "' +
            (targetCh ? targetCh.title : insider.pendingChannel) +
            '". Khởi động lại ngay để áp dụng thay đổi bản dựng xem trước.'
        );
        msgWrap.appendChild(msgTitle);
        msgWrap.appendChild(msgDesc);

        const btnGroup = el("div");
        btnGroup.style.cssText = "display: flex; gap: 8px; flex-shrink: 0;";

        const restartNowBtn = el("button", "qp-action-btn", "Khởi động lại ngay");
        restartNowBtn.type = "button";
        restartNowBtn.style.cssText =
          "background: #0078d4; color: #fff; border-color: #0078d4; font-weight: 600;";
        restartNowBtn.addEventListener("click", () => {
          triggerInsiderRestart(insider.pendingChannel);
        });

        const laterBtn = el("button", "qp-action-btn", "Để sau");
        laterBtn.type = "button";
        laterBtn.addEventListener("click", () => {
          infoNote = "Đã lên lịch chuyển sang kênh " + (targetCh ? targetCh.title : "") + " vào lần khởi động lại tiếp theo.";
          paint();
        });

        btnGroup.appendChild(restartNowBtn);
        btnGroup.appendChild(laterBtn);

        restartBanner.appendChild(msgWrap);
        restartBanner.appendChild(btnGroup);
        main.appendChild(restartBanner);
      }

      const channelCard = el("section", "stg-card ins-card");
      channelCard.appendChild(el("div", "ins-card-title", "Chọn trải nghiệm của bạn"));

      channels.forEach((ch) => {
        const row = el("label", "ins-radio-row");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "win-insider-channel";
        radio.className = "ins-radio";
        radio.checked = activeChoice === ch.id;
        radio.addEventListener("change", () => {
          if (ch.id === insider.channel) {
            insider.pendingChannel = null;
          } else {
            insider.pendingChannel = ch.id;
          }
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
            "Kênh đang hoạt động: " +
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

