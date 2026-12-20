(function () {
  const WU_KEY = "win11_26h2_wu_state_v1";

  const defaultState = {
    lastChecked: "Hôm nay, 17:09",
    getLatest: true,
    pausedUntil: "",
    history: [
      { title: "Bản cập nhật tích lũy cho Windows 11 26H2 (KB5049001)", date: "20/12/2026", status: "Đã cài đặt thành công" },
      { title: "Bản cập nhật bảo mật nền tảng Defender (1.421.180.0)", date: "19/12/2026", status: "Đã cài đặt thành công" },
    ],
    drivers: [
      { id: "gpu", name: "Display Adapter Driver", vendor: "Intel / NVIDIA", ver: "32.0.101.6129", nextVer: "32.0.101.6250", selected: true, installed: false },
      { id: "wifi", name: "Wi-Fi 6 AX Wireless Driver", vendor: "Intel Corporation", ver: "23.80.0.7", nextVer: "23.90.1.2", selected: true, installed: false },
      { id: "audio", name: "High Definition Audio Driver", vendor: "Realtek Semiconductor", ver: "6.0.9689.1", nextVer: "6.0.9715.1", selected: false, installed: false },
      { id: "chipset", name: "Management Engine & Chipset Driver", vendor: "Platform Trust", ver: "2407.6.1.0", nextVer: "2418.6.4.0", selected: false, installed: false },
    ],
  };

  function loadWu() {
    try {
      const raw = localStorage.getItem(WU_KEY);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(defaultState));
    } catch {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  let wu = loadWu();

  function saveWu() {
    try {
      localStorage.setItem(WU_KEY, JSON.stringify(wu));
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

  function nowTimeStamp() {
    const now = new Date();
    return (
      "Hôm nay, " +
      now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }

  function renderWindowsUpdate(main) {
    let checking = false;
    let installingDrivers = false;
    let openPanel = "drivers";

    function paint() {
      main.textContent = "";
      main.appendChild(el("h2", "stg-heading", "Windows Update"));

      const pendingDrivers = wu.drivers.filter((d) => !d.installed);
      const selectedPending = pendingDrivers.filter((d) => d.selected);

      /* Hàng trạng thái trên cùng giống ảnh */
      const hero = el("div", "wu-hero");
      const heroLeft = el("div", "wu-hero-left");
      const iconCircle = el("div", "wu-status-ico" + (checking || installingDrivers ? " busy" : " ok"), "↻");
      const statusText = el("div");
      const headline = checking
        ? "Đang kiểm tra bản cập nhật..."
        : installingDrivers
          ? "Đang cài đặt trình điều khiển (Driver)..."
          : wu.pausedUntil
            ? "Đã tạm dừng cập nhật đến " + wu.pausedUntil
            : "Bạn đã cập nhật";
      statusText.appendChild(el("div", "wu-headline", headline));
      statusText.appendChild(el("div", "stg-card-sub", "Kiểm tra lần cuối: " + wu.lastChecked));
      heroLeft.appendChild(iconCircle);
      heroLeft.appendChild(statusText);

      const checkBtn = el("button", "qp-action-btn primary wu-check-btn", checking ? "Đang kiểm tra..." : "Kiểm tra bản cập nhật");
      checkBtn.type = "button";
      checkBtn.disabled = checking || installingDrivers;
      checkBtn.addEventListener("click", () => {
        checking = true;
        paint();
        setTimeout(() => {
          checking = false;
          wu.lastChecked = nowTimeStamp();
          saveWu();
          paint();
        }, 900);
      });

      hero.appendChild(heroLeft);
      hero.appendChild(checkBtn);
      main.appendChild(hero);

      /* Tùy chọn khác */
      main.appendChild(el("div", "wu-sec-title", "Tùy chọn khác"));
      const list = el("div", "stgp-list");

      /* 1. Công tắc nhận bản cập nhật mới nhất */
      const latestRow = el("div", "stgp-row");
      const latestLeft = el("div", "stgp-row-left");
      latestLeft.appendChild(el("span", "stgp-badge", "MN"));
      const latestTxt = el("div", "stgp-row-text");
      latestTxt.appendChild(el("div", "stgp-row-title", "Nhận các bản cập nhật mới nhất ngay khi có sẵn"));
      latestTxt.appendChild(
        el(
          "div",
          "stgp-row-desc",
          "Nhận sớm các bản sửa lỗi và cải tiến mới nhất ngay khi phát hành."
        )
      );
      latestLeft.appendChild(latestTxt);

      const latestRight = el("div", "stg-switch-wrap");
      latestRight.appendChild(el("span", null, wu.getLatest ? "Bật" : "Tắt"));
      const sw = el("button", "qp-switch" + (wu.getLatest ? " on" : ""));
      sw.type = "button";
      sw.addEventListener("click", () => {
        wu.getLatest = !wu.getLatest;
        saveWu();
        paint();
      });
      latestRight.appendChild(sw);
      latestRow.appendChild(latestLeft);
      latestRow.appendChild(latestRight);
      list.appendChild(latestRow);

      /* 2. Tạm dừng cập nhật */
      const pauseRow = el("div", "stgp-row");
      const pauseLeft = el("div", "stgp-row-left");
      pauseLeft.appendChild(el("span", "stgp-badge", "TD"));
      const pauseTxt = el("div", "stgp-row-text");
      pauseTxt.appendChild(el("div", "stgp-row-title", "Tạm dừng cập nhật"));
      pauseTxt.appendChild(
        el(
          "div",
          "stgp-row-desc",
          wu.pausedUntil ? "Đang tạm dừng đến ngày " + wu.pausedUntil : "Chọn ngày bạn muốn tạm dừng cập nhật đến."
        )
      );
      pauseLeft.appendChild(pauseTxt);

      const pauseRight = el("div", "stgp-row-right");
      const dateInput = document.createElement("input");
      dateInput.type = "date";
      dateInput.className = "stg-select";
      dateInput.value = wu.pausedUntil;
      dateInput.addEventListener("change", () => {
        wu.pausedUntil = dateInput.value;
        saveWu();
        paint();
      });
      pauseRight.appendChild(dateInput);
      pauseRow.appendChild(pauseLeft);
      pauseRow.appendChild(pauseRight);
      list.appendChild(pauseRow);

      /* 3. Lịch sử cập nhật */
      const histRow = el("button", "stgp-row wu-click-row");
      histRow.type = "button";
      const histLeft = el("div", "stgp-row-left");
      histLeft.appendChild(el("span", "stgp-badge", "LS"));
      const histTxt = el("div", "stgp-row-text");
      histTxt.appendChild(el("div", "stgp-row-title", "Lịch sử cập nhật"));
      histTxt.appendChild(el("div", "stgp-row-desc", wu.history.length + " bản cập nhật và trình điều khiển đã cài"));
      histLeft.appendChild(histTxt);
      histRow.appendChild(histLeft);
      histRow.appendChild(el("span", "stg-chevron", openPanel === "history" ? "v" : ">"));
      histRow.addEventListener("click", () => {
        openPanel = openPanel === "history" ? "" : "history";
        paint();
      });
      list.appendChild(histRow);

      if (openPanel === "history") {
        const histBox = el("div", "wu-drawer");
        wu.history.forEach((h) => {
          const line = el("div", "wu-drawer-row");
          const left = el("div");
          left.appendChild(el("div", "stgp-row-title", h.title));
          left.appendChild(el("div", "stgp-row-desc", h.status));
          line.appendChild(left);
          line.appendChild(el("span", "stg-card-sub", h.date));
          histBox.appendChild(line);
        });
        list.appendChild(histBox);
      }

      /* 4. Tùy chọn nâng cao -> Cập nhật trình điều khiển (Driver) */
      const drvRow = el("button", "stgp-row wu-click-row");
      drvRow.type = "button";
      const drvLeft = el("div", "stgp-row-left");
      drvLeft.appendChild(el("span", "stgp-badge", "DR"));
      const drvTxt = el("div", "stgp-row-text");
      drvTxt.appendChild(el("div", "stgp-row-title", "Tùy chọn nâng cao · Cập nhật trình điều khiển (Driver)"));
      drvTxt.appendChild(
        el(
          "div",
          "stgp-row-desc",
          pendingDrivers.length > 0
            ? pendingDrivers.length + " bản cập nhật trình điều khiển tùy chọn sẵn sàng"
            : "Tất cả trình điều khiển đều ở phiên bản mới nhất"
        )
      );
      drvLeft.appendChild(drvTxt);
      drvRow.appendChild(drvLeft);
      drvRow.appendChild(el("span", "stg-chevron", openPanel === "drivers" ? "v" : ">"));
      drvRow.addEventListener("click", () => {
        openPanel = openPanel === "drivers" ? "" : "drivers";
        paint();
      });
      list.appendChild(drvRow);

      if (openPanel === "drivers") {
        const drvBox = el("div", "wu-drawer");
        wu.drivers.forEach((d) => {
          const row = el("label", "wu-drawer-row wu-driver-item");
          const left = el("div", "wu-driver-left");
          const chk = document.createElement("input");
          chk.type = "checkbox";
          chk.disabled = d.installed || installingDrivers;
          chk.checked = !d.installed && d.selected;
          chk.addEventListener("change", () => {
            d.selected = chk.checked;
            saveWu();
            paint();
          });
          const meta = el("div");
          meta.appendChild(el("div", "stgp-row-title", d.name));
          meta.appendChild(
            el(
              "div",
              "stgp-row-desc",
              d.vendor + " · " + (d.installed ? "Phiên bản hiện tại: " + d.nextVer : d.ver + " -> " + d.nextVer)
            )
          );
          left.appendChild(chk);
          left.appendChild(meta);
          row.appendChild(left);
          row.appendChild(
            el("span", "wu-drv-badge" + (d.installed ? " done" : ""), d.installed ? "Đã cập nhật" : "Tùy chọn")
          );
          drvBox.appendChild(row);
        });

        const drvFoot = el("div", "wu-drv-foot");
        const installBtn = el(
          "button",
          "qp-action-btn primary",
          installingDrivers ? "Đang cài driver..." : "Tải xuống và cài đặt (" + selectedPending.length + ")"
);
installBtn.type = "button";
installBtn.disabled = installingDrivers || selectedPending.length === 0;
installBtn.addEventListener("click", () => {
installingDrivers = true;
paint();
setTimeout(() => {
const stamp = new Date().toLocaleDateString("vi-VN", {
day: "2-digit",
month: "2-digit",
year: "numeric",
});
wu.drivers.forEach((d) => {
if (!d.installed && d.selected) {
d.installed = true;
d.selected = false;
wu.history.unshift({
title: d.vendor + " - " + d.name + " (" + d.nextVer + ")",
date: stamp,
status: "Đã cài đặt driver thành công",
});
}
});
installingDrivers = false;
wu.lastChecked = nowTimeStamp();
saveWu();
paint();
}, 950);
});
drvFoot.appendChild(installBtn);
drvBox.appendChild(drvFoot);
list.appendChild(drvBox);
}
main.appendChild(list);
/* Hỗ trợ liên quan */
main.appendChild(el("div", "wu-sec-title", "Hỗ trợ liên quan"));
const helpCard = el("div", "wu-help-links");
[
"Gỡ cài đặt các Bản cập nhật Windows có vấn đề",
"Cập nhật thủ công Trình điều khiển thiết bị (Driver)",
].forEach((txt) => {
const link = el("button", "stg-link-btn wu-help-link", txt);
link.type = "button";
link.addEventListener("click", () => {
openPanel = txt.includes("Driver") ? "drivers" : "history";
paint();
});
helpCard.appendChild(link);
});
main.appendChild(helpCard);
}
paint();
}
if (typeof window.buildSettings !== "function") return;
const origBuildSettings = window.buildSettings;
window.buildSettings = function () {
const shell = origBuildSettings();
const main = shell.querySelector(".stg-main");
if (!main) return shell;
shell.addEventListener("click", (e) => {
const navBtn = e.target.closest(".stg-nav-item");
if (!navBtn) return;
if (navBtn.textContent.trim() === "Windows Update") {
setTimeout(() => renderWindowsUpdate(main), 0);
}
});
return shell;
};
})();

