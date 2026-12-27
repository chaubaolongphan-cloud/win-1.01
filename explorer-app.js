(function () {
  const FS_KEY = "win11_26h2_explorer_fs_v2";

  const defaultFolders = {
    home: {
      label: "Nhà",
      items: [
        { name: "Tài liệu", date: "20/12/2026 09:30", type: "Thư mục tệp", size: "", group: "Hôm nay", targetFolder: "documents" },
        { name: "Tải xuống", date: "20/12/2026 09:43", type: "Thư mục tệp", size: "", group: "Hôm nay", targetFolder: "downloads" },
        { name: "Hình ảnh", date: "19/12/2026 14:10", type: "Thư mục tệp", size: "", group: "Hôm qua", targetFolder: "pictures" },
      ],
    },
    gallery: {
      label: "Bộ sưu tập",
      items: [
        { name: "bloom-wallpaper.png", date: "19/12/2026 19:29", type: "Tệp hình ảnh PNG", size: "1,18 MB", group: "Hôm qua", openApp: "settings" },
      ],
    },
    desktop: {
      label: "Bàn làm việc",
      items: [
        { name: "This PC", date: "20/12/2026 09:00", type: "Lối tắt hệ thống", size: "", group: "Hôm nay", targetFolder: "thispc" },
        { name: "PowerShell", date: "20/12/2026 09:00", type: "Ứng dụng", size: "448 KB", group: "Hôm nay", openApp: "terminal" },
        { name: "Notepad", date: "20/12/2026 09:00", type: "Ứng dụng", size: "360 KB", group: "Hôm nay", openApp: "notepad" },
        { name: "Settings", date: "20/12/2026 09:00", type: "Ứng dụng", size: "520 KB", group: "Hôm nay", openApp: "settings" },
      ],
    },
    downloads: {
      label: "Tải xuống",
      items: [
        { name: "win11-pro-26h2.zip", date: "20/12/2026 09:32", type: "Cặp Nén (zipped)", size: "177 KB", group: "Hôm nay" },
        { name: "linux-web", date: "20/12/2026 09:43", type: "Thư mục tệp", size: "", group: "Hôm nay" },
        { name: "python-3.15.3-amd64.exe", date: "13/12/2026 11:29", type: "Ứng dụng", size: "34,1 MB", group: "Tuần trước" },
        { name: "demo-audio.mp3", date: "07/12/2026 16:51", type: "Tệp MP3", size: "8,12 MB", group: "Tuần trước" },
        { name: "slides.pptx", date: "06/12/2026 21:10", type: "Bản trình bày PPTX", size: "235 KB", group: "Tuần trước" },
      ],
    },
    documents: {
      label: "Tài liệu",
      items: [
        { name: "notes.txt", date: "20/12/2026 09:15", type: "Tài liệu văn bản", size: "2 KB", group: "Hôm nay", openApp: "notepad" },
        { name: "winver-info.txt", date: "19/12/2026 11:05", type: "Tài liệu văn bản", size: "1 KB", group: "Hôm qua", openApp: "notepad" },
      ],
    },
    pictures: {
      label: "Hình ảnh",
      items: [
        { name: "anh-nen.png", date: "19/12/2026 19:17", type: "Tệp hình ảnh PNG", size: "183 KB", group: "Hôm qua" },
      ],
    },
    music: {
      label: "Nhạc",
      items: [
        { name: "track-01.mp3", date: "07/12/2026 16:49", type: "Tệp MP3", size: "7,13 MB", group: "Tuần trước" },
      ],
    },
    videos: {
      label: "Video",
      items: [],
    },
    thispc: {
      label: "PC này",
      items: [
        { name: "Windows (C:)", date: "20/12/2026 09:00", type: "Ổ đĩa cục bộ", size: "224 GB", group: "Hôm nay", targetFolder: "driveC", owner: "System", critical: true },
        { name: "Đĩa Cục bộ (D:)", date: "20/12/2026 09:00", type: "Ổ đĩa cục bộ", size: "512 GB", group: "Hôm nay", targetFolder: "driveD", owner: "Administrator" },
      ],
    },
    driveC: {
      label: "Windows (C:)",
      parent: "thispc",
      items: [
        { name: "Windows", date: "20/12/2026 08:00", type: "Thư mục tệp", size: "", group: "Hôm nay", targetFolder: "winFolder", owner: "TrustedInstaller", critical: true },
        { name: "Program Files", date: "19/12/2026 12:00", type: "Thư mục tệp", size: "", group: "Hôm qua", targetFolder: "programFiles", owner: "TrustedInstaller" },
        { name: "Program Files (x86)", date: "19/12/2026 12:00", type: "Thư mục tệp", size: "", group: "Hôm qua", owner: "TrustedInstaller" },
        { name: "Users", date: "19/12/2026 12:00", type: "Thư mục tệp", size: "", group: "Hôm qua", targetFolder: "documents", owner: "System" },
      ],
    },
    winFolder: {
      label: "Windows",
      parent: "driveC",
      items: [
        { name: "System32", date: "20/12/2026 08:00", type: "Thư mục tệp", size: "", group: "Hôm nay", targetFolder: "system32", owner: "TrustedInstaller", critical: true },
        { name: "SysWOW64", date: "20/12/2026 08:00", type: "Thư mục tệp", size: "", group: "Hôm nay", owner: "TrustedInstaller", critical: true },
        { name: "explorer.exe", date: "20/12/2026 08:00", type: "Ứng dụng", size: "4,62 MB", group: "Hôm nay", owner: "TrustedInstaller", critical: true },
        { name: "win.ini", date: "19/12/2026 10:00", type: "Thiết lập cấu hình", size: "1 KB", group: "Hôm qua", owner: "TrustedInstaller" },
      ],
    },
    system32: {
      label: "System32",
      parent: "winFolder",
      items: [
        { name: "drivers", date: "20/12/2026 08:00", type: "Thư mục tệp", size: "", group: "Hôm nay", owner: "TrustedInstaller", critical: true },
        { name: "ntoskrnl.exe", date: "20/12/2026 08:00", type: "Ứng dụng hệ thống", size: "10,4 MB", group: "Hôm nay", owner: "TrustedInstaller", critical: true },
        { name: "hal.dll", date: "20/12/2026 08:00", type: "Phần mở rộng ứng dụng", size: "96 KB", group: "Hôm nay", owner: "TrustedInstaller", critical: true },
        { name: "cmd.exe", date: "20/12/2026 08:00", type: "Ứng dụng", size: "289 KB", group: "Hôm nay", openApp: "terminal", owner: "TrustedInstaller", critical: true },
        { name: "winload.efi", date: "20/12/2026 08:00", type: "Tệp khởi động EFI", size: "1,85 MB", group: "Hôm nay", owner: "TrustedInstaller", critical: true },
      ],
    },
    programFiles: {
      label: "Program Files",
      parent: "driveC",
      items: [
        { name: "Microsoft Edge", date: "20/12/2026 08:30", type: "Thư mục tệp", size: "", group: "Hôm nay", owner: "TrustedInstaller" },
        { name: "Windows Defender", date: "20/12/2026 08:30", type: "Thư mục tệp", size: "", group: "Hôm nay", owner: "TrustedInstaller", critical: true },
      ],
    },
    driveD: {
      label: "Đĩa Cục bộ (D:)",
      parent: "thispc",
      items: [
        { name: "Projects", date: "20/12/2026 09:10", type: "Thư mục tệp", size: "", group: "Hôm nay" },
        { name: "Backup", date: "13/12/2026 18:00", type: "Thư mục tệp", size: "", group: "Tuần trước" },
      ],
    },
  };

  function loadFolders() {
    try {
      const raw = localStorage.getItem(FS_KEY);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(defaultFolders));
    } catch {
      return JSON.parse(JSON.stringify(defaultFolders));
    }
  }

  let folders = loadFolders();

  function saveFolders() {
    localStorage.setItem(FS_KEY, JSON.stringify(folders));
  }

  /* =========================================================
     HỆ THỐNG CẤP QUYỀN TRUSTEDINSTALLER & BSOD WIN SẬP
     ========================================================= */
  window.triggerWinSapBSOD = function (stopCode, reason) {
    if (document.getElementById("winsap-bsod-screen")) return;

    const bsod = document.createElement("div");
    bsod.id = "winsap-bsod-screen";
    bsod.style.cssText =
      "position: fixed; inset: 0; background: #0078d7; color: #ffffff;" +
      "z-index: 999999; font-family: 'Segoe UI', sans-serif;" +
      "padding: 8% 12%; display: flex; flex-direction: column; justify-content: center;" +
      "user-select: none; cursor: none;";

    bsod.innerHTML =
      '<div style="font-size: 110px; font-weight: 300; line-height: 1; margin-bottom: 24px;">:(</div>' +
      '<div style="font-size: 24px; font-weight: 300; max-width: 780px; line-height: 1.45; margin-bottom: 28px;">' +
      'Thiết bị của bạn đã gặp sự cố và chính thức "Sập" theo đúng tên gọi của nó.<br>' +
      '<span style="font-size: 18px; opacity: 0.92;">Lý do: ' + reason + "</span>" +
      "</div>" +
      '<div style="font-size: 22px; font-weight: 300; margin-bottom: 36px;">' +
      'Đang thu thập thông tin lỗi: <span id="bsod-percent">0</span>% hoàn tất' +
      "</div>" +
      '<div style="display: flex; align-items: center; gap: 20px;">' +
      '<div style="width: 96px; height: 96px; background: #fff; padding: 6px; flex-shrink: 0;">' +
      '<div style="width: 100%; height: 100%; background: repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50% / 16px 16px;"></div>' +
      "</div>" +
      '<div style="font-size: 13.5px; line-height: 1.6; opacity: 0.95;">' +
      "Để biết thêm thông tin về sự cố này, đừng tìm kiếm trên mạng vì đây là Win Sập.<br><br>" +
      "Nếu bạn gọi hỗ trợ kỹ thuật, hãy cung cấp thông tin này cho họ:<br>" +
      "<b>Stop code: " + stopCode + "</b>" +
      "</div>" +
      "</div>";

    document.body.appendChild(bsod);

    let percent = 0;
    const timer = setInterval(() => {
      percent += Math.floor(Math.random() * 15) + 6;
      const pctEl = document.getElementById("bsod-percent");
      if (percent >= 99) {
        if (pctEl) pctEl.textContent = "99";
        clearInterval(timer);
        setTimeout(() => {
          if (pctEl) pctEl.textContent = "100";
          setTimeout(() => location.reload(), 800);
        }, 1800);
      } else if (pctEl) {
        pctEl.textContent = String(percent);
      }
    }, 320);
  };

    function requestPermissionAndDelete(item, onConfirmDelete) {
    if (!item.owner) {
      onConfirmDelete();
      return;
    }

    const oldModal = document.getElementById("winsap-uac-modal");
    if (oldModal) oldModal.remove();

    const modal = document.createElement("div");
    modal.id = "winsap-uac-modal";
    modal.style.cssText =
      "position: fixed; inset: 0; background: rgba(0, 0, 0, 0.68);" +
      "backdrop-filter: blur(6px); z-index: 99998;" +
      "display: flex; align-items: center; justify-content: center;" +
      "font-family: 'Segoe UI', sans-serif; color: #fff;";

    const box = document.createElement("div");
    box.style.cssText =
      "background: #1f1f1f; border: 1px solid #454545; border-radius: 10px;" +
      "width: 460px; max-width: 92vw; box-shadow: 0 24px 60px rgba(0,0,0,0.85); overflow: hidden;";

    // Thanh tiêu đề
    const header = document.createElement("div");
    header.style.cssText =
      "background: #2b2b2b; padding: 12px 18px; display: flex;" +
      "justify-content: space-between; align-items: center; border-bottom: 1px solid #383838;";

    const title = document.createElement("span");
    title.style.cssText = "font-size: 13.5px; font-weight: 600; color: #f3f3f3;";
    title.textContent = "Quyền truy cập thư mục bị từ chối - Win Sập";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText =
      "background: transparent; border: none; color: #aaa; font-size: 16px; cursor: pointer; padding: 2px 6px;";

    header.appendChild(title);
    header.appendChild(closeBtn);

    // Phần nội dung cảnh báo
    const body = document.createElement("div");
    body.style.cssText = "padding: 22px 20px; display: flex; gap: 16px; align-items: flex-start;";

    const icon = document.createElement("div");
    icon.style.cssText = "font-size: 36px; line-height: 1; flex-shrink: 0;";
    icon.textContent = "🛡️";

    const textWrap = document.createElement("div");
    textWrap.style.cssText = "font-size: 14px; line-height: 1.55; color: #e5e5e5;";

    const p1 = document.createElement("p");
    p1.style.cssText = "margin: 0 0 10px 0;";
    p1.innerHTML =
      'Bạn cần quyền từ <b style="color:#60cdff;">' +
      item.owner +
      '</b> để thực hiện thay đổi đối với <b style="color:#fff;">"' +
      item.name +
      '"</b>.';

    const p2 = document.createElement("p");
    p2.style.cssText =
      "margin: 0; padding: 10px 12px; background: rgba(220, 38, 38, 0.14);" +
      "border-left: 3px solid #ef4444; border-radius: 4px; color: #fca5a5; font-size: 13px;";
    p2.textContent =
      "⚠️ Cảnh báo: Đây là thành phần cốt lõi của hệ thống. Cấp quyền và xóa sẽ khiến Win Sập ngay lập tức!";

    textWrap.appendChild(p1);
    textWrap.appendChild(p2);
    body.appendChild(icon);
    body.appendChild(textWrap);

    // Thanh nút bấm dưới cùng
    const footer = document.createElement("div");
    footer.style.cssText =
      "background: #171717; padding: 14px 20px; display: flex;" +
      "justify-content: flex-end; gap: 12px; border-top: 1px solid #2e2e2e;";

    const grantBtn = document.createElement("button");
    grantBtn.type = "button";
    grantBtn.textContent = "🔥 Cấp quyền " + item.owner + " & Xóa";
    grantBtn.style.cssText =
      "background: linear-gradient(135deg, #ef4444, #b91c1c); color: #ffffff;" +
      "border: 1px solid #f87171; padding: 9px 16px; border-radius: 6px;" +
      "cursor: pointer; font-weight: 700; font-size: 13.5px;" +
      "box-shadow: 0 0 18px rgba(239, 68, 68, 0.55); transition: transform 0.12s, box-shadow 0.12s;";
    grantBtn.onmouseenter = () => {
      grantBtn.style.boxShadow = "0 0 26px rgba(239, 68, 68, 0.9)";
      grantBtn.style.transform = "scale(1.02)";
    };
    grantBtn.onmouseleave = () => {
      grantBtn.style.boxShadow = "0 0 18px rgba(239, 68, 68, 0.55)";
      grantBtn.style.transform = "scale(1)";
    };

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.textContent = "Hủy (Cancel)";
    cancelBtn.style.cssText =
      "background: #2f2f2f; color: #e5e5e5; border: 1px solid #4a4a4a;" +
      "padding: 9px 16px; border-radius: 6px; cursor: pointer; font-size: 13.5px;";
    cancelBtn.onmouseenter = () => (cancelBtn.style.background = "#3a3a3a");
    cancelBtn.onmouseleave = () => (cancelBtn.style.background = "#2f2f2f");

    footer.appendChild(grantBtn);
    footer.appendChild(cancelBtn);

    box.appendChild(header);
    box.appendChild(body);
    box.appendChild(footer);
    modal.appendChild(box);
    document.body.appendChild(modal);

    const close = () => modal.remove();
    closeBtn.onclick = close;
    cancelBtn.onclick = close;

    grantBtn.onclick = () => {
      close();
      if (item.critical) {
        window.triggerWinSapBSOD(
          "CRITICAL_PROCESS_DIED",
          'Bạn vừa tự tay cấp quyền ' + item.owner + ' và xóa "' + item.name + '".'
        );
      } else {
        onConfirmDelete();
      }
    };
  }

/* =========================================================
MENU CHUỘT PHẢI RIÊNG CHO FILE EXPLORER
========================================================= */
function closeExplorerContextMenu() {
const oldMenu = document.getElementById("fe-custom-ctx-menu");
if (oldMenu) oldMenu.remove();
}
document.addEventListener("click", closeExplorerContextMenu);
function showExplorerContextMenu(e, item, onOpen, onDelete) {
e.preventDefault();
e.stopPropagation(); // Chặn menu chuột phải của Desktop đè lên
closeExplorerContextMenu();
const menu = document.createElement("div");
menu.id = "fe-custom-ctx-menu";
menu.style.cssText =
"position: fixed; left: " + e.clientX + "px; top: " + e.clientY + "px;" +
"background: #252526; border: 1px solid #3f3f46; border-radius: 8px;" +
"padding: 6px; min-width: 190px; z-index: 99990;" +
"box-shadow: 0 12px 32px rgba(0,0,0,0.65); font-family: 'Segoe UI', sans-serif; color: #fff; font-size: 13px;";
const makeMenuBtn = (icon, label, color, handler) => {
const btn = document.createElement("div");
btn.style.cssText =
"padding: 8px 12px; border-radius: 5px; cursor: pointer; display: flex; align-items: center; gap: 10px; color: " + (color || "#f3f3f3") + ";";
btn.innerHTML = "" + icon + "" + label + "";
btn.onmouseenter = () => (btn.style.background = "rgba(255,255,255,0.09)");
btn.onmouseleave = () => (btn.style.background = "transparent");
btn.onclick = (ev) => {
ev.stopPropagation();
closeExplorerContextMenu();
handler();
};
return btn;
};
menu.appendChild(makeMenuBtn("📂", "Mở (Open)", "#fff", onOpen));
const sep = document.createElement("div");
sep.style.cssText = "height: 1px; background: #383838; margin: 4px 0;";
menu.appendChild(sep);
const deleteLabel = item.owner ? "Xóa (" + item.owner + ")" : "Xóa (Delete)";
menu.appendChild(makeMenuBtn("🗑️", deleteLabel, "#ff6b6b", onDelete));
document.body.appendChild(menu);
}
/* =========================================================
GIAO DIỆN FILE EXPLORER
========================================================= */
function el(tag, cls, text) {
const node = document.createElement(tag);
if (cls) node.className = cls;
if (text !== undefined && text !== null) node.textContent = text;
return node;
}
const sidebarGroups = [
[
{ id: "home", badge: "NH" },
{ id: "gallery", badge: "BS" },
],
[
{ id: "desktop", badge: "BL" },
{ id: "downloads", badge: "TX" },
{ id: "documents", badge: "TL" },
{ id: "pictures", badge: "HA" },
{ id: "music", badge: "NH" },
{ id: "videos", badge: "VD" },
],
[
{ id: "thispc", badge: "PC" },
{ id: "driveC", badge: "C:" },
{ id: "driveD", badge: "D:" },
],
];
window.buildExplorer = function () {
const shell = el("div", "fe-shell");
shell.tabIndex = 0;
/* Thanh tab trên cùng */
const tabbar = el("div", "fe-tabbar");
const addTabBtn = el("button", "fe-tab-add", "+");
addTabBtn.type = "button";
addTabBtn.title = "Tab mới";
/* Thanh điều hướng */
const navbar = el("div", "fe-navbar");
const backBtn = el("button", "fe-nav-btn", "←");
backBtn.type = "button";
const fwdBtn = el("button", "fe-nav-btn", "→");
fwdBtn.type = "button";
const upBtn = el("button", "fe-nav-btn", "↑");
upBtn.type = "button";
const reloadBtn = el("button", "fe-nav-btn", "↻");
reloadBtn.type = "button";
const crumb = el("div", "fe-crumb");
const searchInput = el("input", "fe-search");
searchInput.type = "text";
searchInput.placeholder = "Tìm kiếm trong Tải xuống";
navbar.appendChild(backBtn);
navbar.appendChild(fwdBtn);
navbar.appendChild(upBtn);
navbar.appendChild(reloadBtn);
navbar.appendChild(crumb);
navbar.appendChild(searchInput);
/* Thanh lệnh */
const cmdbar = el("div", "fe-cmdbar");
const newBtn = el("button", "fe-cmd-btn", "+ Mới");
newBtn.type = "button";
const delBtn = el("button", "fe-cmd-btn", "🗑️ Xóa");
delBtn.type = "button";
delBtn.disabled = true;
const sortBtn = el("button", "fe-cmd-btn", "Sắp xếp: Tên");
sortBtn.type = "button";
const viewBtn = el("button", "fe-cmd-btn", "Chế độ xem: Chi tiết");
viewBtn.type = "button";
const detailBtn = el("button", "fe-cmd-btn fe-cmd-right", "Chi tiết");
detailBtn.type = "button";
cmdbar.appendChild(newBtn);
cmdbar.appendChild(delBtn);
cmdbar.appendChild(sortBtn);
cmdbar.appendChild(viewBtn);
cmdbar.appendChild(detailBtn);
/* Thân 2 cột + khung chi tiết tùy chọn */
const body = el("div", "fe-body");
const sidebar = el("aside", "fe-sidebar");
const main = el("div", "fe-main");
const inspector = el("aside", "fe-inspector");
inspector.hidden = true;
body.appendChild(sidebar);
body.appendChild(main);
body.appendChild(inspector);
/* Thanh trạng thái đáy */
const footer = el("div", "fe-footer");
const countLabel = el("span", null, "0 mục");
footer.appendChild(countLabel);
const tabs = [];
let activeTab = null;
let sortAsc = true;
let compactGrid = false;
let selectedItem = null;
function updateToolbarState() {
delBtn.disabled = !selectedItem;
}
function deleteSpecificItem(target) {
if (!target || !activeTab) return;
const currentList = folders[activeTab.folderId].items;
requestPermissionAndDelete(target, () => {
const idx = currentList.indexOf(target);
if (idx !== -1) {
currentList.splice(idx, 1);
saveFolders();
}
if (selectedItem === target) selectedItem = null;
renderAll();
});
}
function openFolder(tab, folderId) {
if (!folders[folderId]) return;
if (tab.history[tab.pos] !== folderId) {
tab.history = tab.history.slice(0, tab.pos + 1);
tab.history.push(folderId);
tab.pos = tab.history.length - 1;
}
tab.folderId = folderId;
tab.titleEl.textContent = folders[folderId].label;
selectedItem = null;
if (tab === activeTab) renderAll();
}
function renderSidebar() {
sidebar.textContent = "";
sidebarGroups.forEach((grp, idx) => {
if (idx > 0) sidebar.appendChild(el("div", "fe-side-sep"));
grp.forEach((entry) => {
const f = folders[entry.id];
if (!f) return;
const btn = el("button", "fe-side-item" + (activeTab.folderId === entry.id ? " active" : ""));
btn.type = "button";
btn.appendChild(el("span", "fe-side-badge", entry.badge));
btn.appendChild(el("span", null, f.label));
btn.addEventListener("click", () => openFolder(activeTab, entry.id));
sidebar.appendChild(btn);
});
});
}
function renderInspector() {
inspector.textContent = "";
if (inspector.hidden) return;
inspector.appendChild(el("div", "fe-insp-title", "Chi tiết"));
if (!selectedItem) {
inspector.appendChild(el("div", "fe-muted", "Chọn một mục để xem thông tin."));
return;
}
inspector.appendChild(el("div", "fe-insp-name", selectedItem.name));
inspector.appendChild(el("div", "fe-muted", "Loại: " + selectedItem.type));
inspector.appendChild(el("div", "fe-muted", "Ngày sửa đổi: " + selectedItem.date));
if (selectedItem.size) {
inspector.appendChild(el("div", "fe-muted", "Kích cỡ: " + selectedItem.size));
}
if (selectedItem.owner) {
inspector.appendChild(el("div", "fe-muted", "Chủ sở hữu: " + selectedItem.owner));
}
}
function activateItem(item) {
if (item.targetFolder && folders[item.targetFolder]) {
openFolder(activeTab, item.targetFolder);
} else if (item.openApp && typeof openApp === "function") {
openApp(item.openApp);
}
}
function bindItemInteractions(domNode, item) {
domNode.addEventListener("click", () => {
selectedItem = item;
renderMain();
renderInspector();
});
domNode.addEventListener("dblclick", () => activateItem(item));
domNode.addEventListener("contextmenu", (e) => {
selectedItem = item;
renderMain();
renderInspector();
showExplorerContextMenu(
e,
item,
() => activateItem(item),
() => deleteSpecificItem(item)
);
});
}
function renderMain() {
const folder = folders[activeTab.folderId];
crumb.textContent = ">  " + folder.label + "  >";
searchInput.placeholder = "Tìm kiếm trong " + folder.label;
main.textContent = "";
updateToolbarState();
const q = searchInput.value.trim().toLowerCase();
const filtered = folder.items
.filter((it) => !q || it.name.toLowerCase().includes(q))
.slice()
.sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
countLabel.textContent = filtered.length + " mục";
if (compactGrid) {
const grid = el("div", "fe-icons-view");
filtered.forEach((item) => {
const card = el("button", "fe-icon-tile" + (selectedItem === item ? " selected" : ""));
card.type = "button";
card.appendChild(el("span", "fe-type-box", item.type.includes("Thư mục") || item.type.includes("Ổ đĩa") ? "DIR" : "FILE"));
card.appendChild(el("span", "fe-icon-name", item.name));
bindItemInteractions(card, item);
grid.appendChild(card);
});
main.appendChild(grid);
return;
}
const header = el("div", "fe-list-row fe-list-head");
header.appendChild(el("span", null, "Tên"));
header.appendChild(el("span", null, "Ngày sửa đổi"));
header.appendChild(el("span", null, "Loại"));
header.appendChild(el("span", "fe-col-size", "Kích cỡ"));
main.appendChild(header);
const groupOrder = ["Hôm nay", "Hôm qua", "Tuần trước"];
groupOrder.forEach((grpName) => {
const rows = filtered.filter((it) => (it.group || "Hôm nay") === grpName);
if (rows.length === 0) return;
main.appendChild(el("div", "fe-group-head", "v  " + grpName));
rows.forEach((item) => {
const row = el("div", "fe-list-row" + (selectedItem === item ? " selected" : ""));
const nameCell = el("span", "fe-name-cell");
const isDir = item.type.includes("Thư mục") || item.type.includes("Ổ đĩa");
nameCell.appendChild(el("span", "fe-mini-ico" + (isDir ? " dir" : ""), isDir ? "D" : "F"));
nameCell.appendChild(el("span", "fe-name-text", item.owner ? item.name + " 🛡️" : item.name));
row.appendChild(nameCell);
row.appendChild(el("span", "fe-muted", item.date));
row.appendChild(el("span", "fe-muted", item.type));
row.appendChild(el("span", "fe-muted fe-col-size", item.size || ""));
bindItemInteractions(row, item);
main.appendChild(row);
});
});
if (filtered.length === 0) {
main.appendChild(el("div", "fe-empty", "Thư mục này trống."));
}
}
function renderAll() {
if (!activeTab) return;
renderSidebar();
renderMain();
renderInspector();
}
function selectTab(tab) {
activeTab = tab;
selectedItem = null;
tabs.forEach((t) => t.tabEl.classList.toggle("active", t === tab));
renderAll();
}
function addTab(startFolder) {
const folderId = folders[startFolder] ? startFolder : "downloads";
const tabEl = el("div", "fe-tab");
const titleEl = el("span", "fe-tab-title", folders[folderId].label);
const closeEl = el("button", "fe-tab-close", "×");
closeEl.type = "button";
tabEl.appendChild(titleEl);
tabEl.appendChild(closeEl);
const tab = {
folderId,
history: [folderId],
pos: 0,
tabEl,
titleEl,
};
tabs.push(tab);
tabEl.addEventListener("click", () => selectTab(tab));
closeEl.addEventListener("click", (e) => {
e.stopPropagation();
if (tabs.length <= 1) return;
const idx = tabs.indexOf(tab);
if (idx !== -1) tabs.splice(idx, 1);
tabEl.remove();
if (activeTab === tab) selectTab(tabs[Math.max(0, idx - 1)]);
});
tabbar.insertBefore(tabEl, addTabBtn);
selectTab(tab);
}
addTabBtn.addEventListener("click", () => addTab("downloads"));
tabbar.appendChild(addTabBtn);
backBtn.addEventListener("click", () => {
if (activeTab && activeTab.pos > 0) {
activeTab.pos -= 1;
activeTab.folderId = activeTab.history[activeTab.pos];
activeTab.titleEl.textContent = folders[activeTab.folderId].label;
selectedItem = null;
renderAll();
}
});
fwdBtn.addEventListener("click", () => {
if (activeTab && activeTab.pos < activeTab.history.length - 1) {
activeTab.pos += 1;
activeTab.folderId = activeTab.history[activeTab.pos];
activeTab.titleEl.textContent = folders[activeTab.folderId].label;
selectedItem = null;
renderAll();
}
});
upBtn.addEventListener("click", () => {
if (!activeTab) return;
const cur = folders[activeTab.folderId];
if (cur && cur.parent) {
openFolder(activeTab, cur.parent);
} else if (activeTab.folderId !== "home") {
openFolder(activeTab, "home");
}
});
reloadBtn.addEventListener("click", renderAll);
searchInput.addEventListener("input", renderMain);
newBtn.addEventListener("click", () => {
const name = prompt("Tên thư mục mới:");
if (!name || !name.trim()) return;
const now = new Date();
const stamp =
now.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) +
" " +
now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
folders[activeTab.folderId].items.unshift({
name: name.trim(),
date: stamp,
type: "Thư mục tệp",
size: "",
group: "Hôm nay",
});
saveFolders();
renderMain();
});
delBtn.addEventListener("click", () => deleteSpecificItem(selectedItem));
shell.addEventListener("keydown", (e) => {
if (e.key === "Delete" && selectedItem) {
e.preventDefault();
deleteSpecificItem(selectedItem);
}
});
sortBtn.addEventListener("click", () => {
sortAsc = !sortAsc;
sortBtn.textContent = sortAsc ? "Sắp xếp: Tên ▲" : "Sắp xếp: Tên ▼";
renderMain();
});
viewBtn.addEventListener("click", () => {
compactGrid = !compactGrid;
viewBtn.textContent = compactGrid ? "Chế độ xem: Biểu tượng" : "Chế độ xem: Chi tiết";
renderMain();
});
detailBtn.addEventListener("click", () => {
inspector.hidden = !inspector.hidden;
renderInspector();
});
shell.appendChild(tabbar);
shell.appendChild(navbar);
shell.appendChild(cmdbar);
shell.appendChild(body);
shell.appendChild(footer);
addTab("downloads");
return shell;
};
})();

