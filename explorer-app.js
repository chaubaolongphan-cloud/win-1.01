(function () {
  const FS_KEY = "win11_26h2_explorer_fs_v1";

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
        { name: "Windows (C:)", date: "20/12/2026 09:00", type: "Ổ đĩa cục bộ", size: "224 GB", group: "Hôm nay", targetFolder: "driveC" },
        { name: "Đĩa Cục bộ (D:)", date: "20/12/2026 09:00", type: "Ổ đĩa cục bộ", size: "512 GB", group: "Hôm nay", targetFolder: "driveD" },
      ],
    },
    driveC: {
      label: "Windows (C:)",
      items: [
        { name: "Windows", date: "20/12/2026 08:00", type: "Thư mục tệp", size: "", group: "Hôm nay" },
        { name: "Program Files", date: "19/12/2026 12:00", type: "Thư mục tệp", size: "", group: "Hôm qua" },
        { name: "Users", date: "19/12/2026 12:00", type: "Thư mục tệp", size: "", group: "Hôm qua", targetFolder: "documents" },
      ],
    },
    driveD: {
      label: "Đĩa Cục bộ (D:)",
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
    const sortBtn = el("button", "fe-cmd-btn", "Sắp xếp: Tên");
    sortBtn.type = "button";
    const viewBtn = el("button", "fe-cmd-btn", "Chế độ xem: Chi tiết");
    viewBtn.type = "button";
    const detailBtn = el("button", "fe-cmd-btn fe-cmd-right", "Chi tiết");
    detailBtn.type = "button";
    cmdbar.appendChild(newBtn);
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
    }

    function activateItem(item) {
      if (item.targetFolder && folders[item.targetFolder]) {
        openFolder(activeTab, item.targetFolder);
      } else if (item.openApp && typeof openApp === "function") {
        openApp(item.openApp);
      }
    }

    function renderMain() {
      const folder = folders[activeTab.folderId];
      crumb.textContent = ">  " + folder.label + "  >";
      searchInput.placeholder = "Tìm kiếm trong " + folder.label;
      main.textContent = "";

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
card.addEventListener("click", () => {
selectedItem = item;
renderMain();
renderInspector();
});
card.addEventListener("dblclick", () => activateItem(item));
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
nameCell.appendChild(el("span", "fe-name-text", item.name));
row.appendChild(nameCell);
row.appendChild(el("span", "fe-muted", item.date));
row.appendChild(el("span", "fe-muted", item.type));
row.appendChild(el("span", "fe-muted fe-col-size", item.size || ""));
row.addEventListener("click", () => {
selectedItem = item;
renderMain();
renderInspector();
});
row.addEventListener("dblclick", () => activateItem(item));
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
renderAll();
}
});
fwdBtn.addEventListener("click", () => {
if (activeTab && activeTab.pos < activeTab.history.length - 1) {
activeTab.pos += 1;
activeTab.folderId = activeTab.history[activeTab.pos];
activeTab.titleEl.textContent = folders[activeTab.folderId].label;
renderAll();
}
});
upBtn.addEventListener("click", () => {
if (activeTab && activeTab.folderId !== "home") {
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

