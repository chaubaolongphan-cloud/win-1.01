(function () {
  const workspace = document.getElementById("w11-workspace");
  if (!workspace) return;

  const SVG_NS = "http://" + "www.w3.org" + "/2000/svg";

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    return node;
  }

  function iconKindFor(rawName) {
    const t = (rawName || "").toLowerCase();
    if (t.includes("explorer")) return "fe";
    if (t.includes("edge") || t.includes("msedge")) return "edge";
    if (t.includes("powershell") || t.includes("đầu cuối") || t.includes("cmd")) return "ps";
    if (t.includes("notepad")) return "np";
    if (t.includes("cài đặt") || t.includes("settings")) return "cfg";
    if (t.includes("trình quản lý") || t.includes("task")) return "tm";
    if (t.includes("bảo mật") || t.includes("security")) return "sec";
    if (t.includes("bắt đầu")) return "win";
    return "svc";
  }

  function makeMiniIcon(name) {
    const kind = iconKindFor(name);
    const svg = svgEl("svg", {
      viewBox: "0 0 24 24",
      width: 15,
      height: 15,
      class: "tml-ico",
      "aria-hidden": "true",
    });

    if (kind === "fe") {
      svg.appendChild(svgEl("path", { d: "M2.5 6.5h6.5l2 2h10.5v10H2.5z", fill: "#f59e0b" }));
      svg.appendChild(svgEl("rect", { x: 2.5, y: 10, width: 19, height: 9.5, rx: 1.5, fill: "#fcd34d" }));
      svg.appendChild(svgEl("rect", { x: 8.5, y: 13.5, width: 7, height: 6, fill: "#2563eb" }));
    } else if (kind === "edge") {
      svg.appendChild(svgEl("circle", { cx: 12, cy: 12, r: 9, fill: "#0c64b8" }));
      svg.appendChild(svgEl("path", { d: "M6 12.2a6.2 6.2 0 0 1 12.2-1.8c-.7 2.5-3 4-5.5 4-1.9 0-3.4-.9-3.4-2.3 0-1.1.9-1.9 2.1-1.9 1 0 1.8.5 2 1.3 1.7-.3 2.9-1.5 2.9-3.1A6.5 6.5 0 0 0 6 12.2Z", fill: "#2dd4bf" }));
    } else if (kind === "ps") {
      svg.appendChild(svgEl("rect", { x: 2.5, y: 4, width: 19, height: 16, rx: 2, fill: "#012456", stroke: "#60a5fa", "stroke-width": 1.4 }));
      svg.appendChild(svgEl("path", { d: "M7 9l4 3-4 3", fill: "none", stroke: "#ffffff", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      svg.appendChild(svgEl("line", { x1: 12.5, y1: 15, x2: 17, y2: 15, stroke: "#ffffff", "stroke-width": 1.8, "stroke-linecap": "round" }));
    } else if (kind === "np") {
      svg.appendChild(svgEl("rect", { x: 4.5, y: 3, width: 15, height: 18, rx: 2, fill: "#f8fafc" }));
      svg.appendChild(svgEl("rect", { x: 4.5, y: 3, width: 15, height: 4, fill: "#38bdf8" }));
      svg.appendChild(svgEl("line", { x1: 7.5, y1: 11, x2: 16.5, y2: 11, stroke: "#64748b", "stroke-width": 1.5 }));
      svg.appendChild(svgEl("line", { x1: 7.5, y1: 15, x2: 14.5, y2: 15, stroke: "#64748b", "stroke-width": 1.5 }));
    } else if (kind === "cfg") {
      svg.appendChild(svgEl("circle", { cx: 12, cy: 12, r: 7, fill: "none", stroke: "#60a5fa", "stroke-width": 3, "stroke-dasharray": "3 2.5" }));
      svg.appendChild(svgEl("circle", { cx: 12, cy: 12, r: 3.5, fill: "#1d4ed8" }));
    } else if (kind === "tm") {
      svg.appendChild(svgEl("rect", { x: 2.5, y: 4, width: 19, height: 16, rx: 2, fill: "#0f172a", stroke: "#38bdf8", "stroke-width": 1.4 }));
      svg.appendChild(svgEl("polyline", { points: "5,15 9,10 12,13 16,8 19,12", fill: "none", stroke: "#4cc2ff", "stroke-width": 1.8, "stroke-linejoin": "round" }));
    } else if (kind === "sec") {
      svg.appendChild(svgEl("path", { d: "M12 3l7.5 2.8v5.8c0 4.6-3.2 8.2-7.5 9.6-4.3-1.4-7.5-5-7.5-9.6V5.8L12 3Z", fill: "#2563eb" }));
    } else if (kind === "win") {
      svg.appendChild(svgEl("rect", { x: 3.5, y: 3.5, width: 7.6, height: 7.6, rx: 0.8, fill: "#38bdf8" }));
      svg.appendChild(svgEl("rect", { x: 12.9, y: 3.5, width: 7.6, height: 7.6, rx: 0.8, fill: "#0ea5e9" }));
      svg.appendChild(svgEl("rect", { x: 3.5, y: 12.9, width: 7.6, height: 7.6, rx: 0.8, fill: "#0284c7" }));
      svg.appendChild(svgEl("rect", { x: 12.9, y: 12.9, width: 7.6, height: 7.6, rx: 0.8, fill: "#0369a1" }));
    } else {
      svg.appendChild(svgEl("rect", { x: 4, y: 4, width: 16, height: 16, rx: 3, fill: "#334155", stroke: "#64748b", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("circle", { cx: 12, cy: 12, r: 3, fill: "#94a3b8" }));
    }
    return svg;
  }

  function makeNameCell(label, prefix) {
    const cell = el("span", "tm2-ellipsis tml-name-flex");
    if (prefix) cell.appendChild(el("span", null, prefix));
    cell.appendChild(makeMiniIcon(label));
    cell.appendChild(el("span", "tm2-ellipsis", label));
    return cell;
  }

  function heatClass(pct) {
    if (pct >= 50) return "heat-hi";
    if (pct >= 12) return "heat-mid";
    if (pct > 0) return "heat-lo";
    return "heat-zero";
  }

  function makeSeries(base) {
    const arr = [];
    for (let i = 0; i < 20; i += 1) arr.push(base + (i % 3));
    return arr;
  }

  function randStep(prev, min, max, spread) {
    const delta = Math.round((Math.random() * 2 - 1) * spread);
    return Math.max(min, Math.min(max, prev + delta));
  }

  const metrics = {
    cpu: makeSeries(12),
    ram: makeSeries(68),
    disk: makeSeries(2),
    wifi: makeSeries(10),
    gpu0: makeSeries(6),
    gpu1: makeSeries(2),
  };

  function stepMetrics() {
    metrics.cpu.shift();
    metrics.cpu.push(randStep(metrics.cpu[metrics.cpu.length - 1], 4, 88, 7));
    metrics.ram.shift();
    metrics.ram.push(randStep(metrics.ram[metrics.ram.length - 1], 52, 92, 2));
    metrics.disk.shift();
    metrics.disk.push(randStep(metrics.disk[metrics.disk.length - 1], 0, 45, 3));
    metrics.wifi.shift();
    metrics.wifi.push(randStep(metrics.wifi[metrics.wifi.length - 1], 1, 80, 9));
    metrics.gpu0.shift();
    metrics.gpu0.push(randStep(metrics.gpu0[metrics.gpu0.length - 1], 2, 55, 4));
    metrics.gpu1.shift();
    metrics.gpu1.push(randStep(metrics.gpu1[metrics.gpu1.length - 1], 0, 35, 3));
  }

  function lastOf(key) {
    const arr = metrics[key];
    return arr[arr.length - 1];
  }

  function drawChart(canvas, pts, color, withGrid) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#14181f";
    ctx.fillRect(0, 0, w, h);

    if (withGrid) {
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      for (let x = 28; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 24; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = withGrid ? 1.6 : 1.5;
    ctx.beginPath();
    pts.forEach((v, idx) => {
      const x = (idx / (pts.length - 1)) * w;
      const y = h - (Math.min(100, Math.max(0, v)) / 100) * (h - 6) - 3;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  const bgProcesses = [
    { name: "Application Frame Host", pid: 10504, mem: 9.2, user: "SYSTEM", arch: "x64", desc: "Application Frame Host" },
    { name: "Bắt đầu", pid: 4120, mem: 19.5, user: "ADMIN", arch: "x64", desc: "Windows Start Experience Host" },
    { name: "Collector Service", pid: 2940, mem: 4.3, user: "SYSTEM", arch: "x64", desc: "Diagnostics Collector Service" },
    { name: "CTF Loader", pid: 5312, mem: 5.0, user: "ADMIN", arch: "x64", desc: "CTF Loader" },
    { name: "Device Association Framework", pid: 2116, mem: 0.9, user: "LOCAL SERVICE", arch: "x64", desc: "Device Association Provider" },
    { name: "Host Process for Windows Tasks", pid: 6188, mem: 5.8, user: "ADMIN", arch: "x64", desc: "Host Process for Windows Tasks" },
  ];

  let historyRows = [
    { name: "File Explorer", cpu: "0:03:20", net: "0 MB", noti: "0 MB" },
    { name: "Windows PowerShell", cpu: "0:01:45", net: "0 MB", noti: "0 MB" },
    { name: "Microsoft Edge", cpu: "0:10:47", net: "10,5 MB", noti: "0 MB" },
    { name: "Cài đặt", cpu: "0:10:01", net: "5,9 MB", noti: "0 MB" },
    { name: "Bảo mật Windows", cpu: "0:00:03", net: "0 MB", noti: "0 MB" },
    { name: "Notepad", cpu: "0:00:21", net: "0 MB", noti: "0 MB" },
  ];

  const startupRows = [
    { name: "Đầu cuối", pub: "Microsoft Corporation", enabled: false, impact: "Không có" },
    { name: "Liên kết điện thoại", pub: "Microsoft Corporation", enabled: false, impact: "Không có" },
    { name: "msedge.exe", pub: "Microsoft Corporation", enabled: false, impact: "Không được đo" },
    { name: "SecurityHealthSystray.exe", pub: "Microsoft Corporation", enabled: true, impact: "Không được đo" },
    { name: "Thiết bị di động", pub: "Microsoft Windows", enabled: false, impact: "Không có" },
  ];

  const serviceRows = [
    { name: "Appinfo", pid: "10196", desc: "Application Information", status: "Đang chạy", group: "netsvcs" },
    { name: "AppReadiness", pid: "", desc: "App Readiness", status: "Đã dừng", group: "AppReadiness" },
    { name: "AppXSvc", pid: "6672", desc: "AppX Deployment Service (AppXSVC)", status: "Đang chạy", group: "wsappx" },
    { name: "AudioEndpointBuilder", pid: "3952", desc: "Windows Audio Endpoint Builder", status: "Đang chạy", group: "LocalSystemNetworkRestricted" },
    { name: "Audiosrv", pid: "4064", desc: "Windows Audio", status: "Đang chạy", group: "LocalServiceNetworkRestricted" },
    { name: "BFE", pid: "4532", desc: "Base Filtering Engine", status: "Đang chạy", group: "LocalServiceNoNetworkFirewall" },
    { name: "BITS", pid: "", desc: "Background Intelligent Transfer Service", status: "Đã dừng", group: "netsvcs" },
    { name: "BrokerInfrastructure", pid: "1688", desc: "Background Tasks Infrastructure Service", status: "Đang chạy", group: "DcomLaunch" },
    { name: "bthserv", pid: "2064", desc: "Bluetooth Support Service", status: "Đang chạy", group: "LocalService" },
{ name: "cbdhsvc_be14a", pid: "12640", desc: "Dịch vụ Người dùng Bảng tạm_be14a", status: "Đang chạy", group: "ClipboardSvcGroup" },
{ name: "DPS", pid: "3124", desc: "Diagnostic Policy Service", status: "Đang chạy", group: "LocalServiceNoNetwork" },
];
let tmWin = null;
let tmTimer = null;
function openTaskManager() {
if (tmWin && document.body.contains(tmWin)) {
tmWin.style.display = "flex";
tmWin.style.zIndex = "9400";
return;
}
const win = el("section", "w11-win tm2-window");
win.style.left = "90px";
win.style.top = "30px";
win.style.width = "880px";
win.style.height = "520px";
win.style.zIndex = "9400";
tmWin = win;
const titlebar = el("div", "w11-titlebar tm2-titlebar");
titlebar.appendChild(el("span", "tm2-app-title", "Trình quản lý Tác vụ"));
const searchInput = el("input", "tm2-search");
searchInput.type = "text";
searchInput.placeholder = "Nhập tên, nhà xuất bản hoặc PID để tìm kiếm";
titlebar.appendChild(searchInput);
const ctrls = el("div", "w11-controls");
const maxBtn = el("button", "w11-ctrl", "[]");
maxBtn.type = "button";
let prevRect = null;
maxBtn.addEventListener("click", (e) => {
e.stopPropagation();
if (!prevRect) {
prevRect = { left: win.style.left, top: win.style.top, width: win.style.width, height: win.style.height };
win.style.left = "0px";
win.style.top = "0px";
win.style.width = "100%";
win.style.height = "100%";
} else {
win.style.left = prevRect.left;
win.style.top = prevRect.top;
win.style.width = prevRect.width;
win.style.height = prevRect.height;
prevRect = null;
}
});
const closeBtn = el("button", "w11-ctrl close", "X");
closeBtn.type = "button";
closeBtn.addEventListener("click", (e) => {
e.stopPropagation();
if (tmTimer) {
clearInterval(tmTimer);
tmTimer = null;
}
win.remove();
tmWin = null;
});
ctrls.appendChild(maxBtn);
ctrls.appendChild(closeBtn);
titlebar.appendChild(ctrls);
let drag = null;
titlebar.addEventListener("pointerdown", (e) => {
if (e.target.closest("button") || e.target.closest("input") || prevRect) return;
drag = { sx: e.clientX, sy: e.clientY, ox: win.offsetLeft, oy: win.offsetTop };
titlebar.setPointerCapture(e.pointerId);
win.style.zIndex = "9450";
});
titlebar.addEventListener("pointermove", (e) => {
if (!drag) return;
win.style.left = Math.max(0, drag.ox + (e.clientX - drag.sx)) + "px";
win.style.top = Math.max(0, drag.oy + (e.clientY - drag.sy)) + "px";
});
titlebar.addEventListener("pointerup", () => {
drag = null;
});
const body = el("div", "w11-body tm2-body-host");
const shell = el("div", "tm2-shell");
const sidebar = el("aside", "tm2-sidebar");
const navWrap = el("div", "tm2-nav-wrap");
const settingsBtn = el("button", "tm2-nav-btn tm2-bottom-btn", "Cài đặt");
settingsBtn.type = "button";
settingsBtn.addEventListener("click", () => {
const st = document.querySelector('[data-open="settings"]');
if (st) st.click();
});
sidebar.appendChild(navWrap);
sidebar.appendChild(settingsBtn);
const content = el("div", "tm2-content");
const cmdHead = el("div", "tm2-cmd-head");
const pageTitle = el("h2", "tm2-page-title", "Quy trình");
const actionBar = el("div", "tm2-action-bar");
cmdHead.appendChild(pageTitle);
cmdHead.appendChild(actionBar);
const viewArea = el("div", "tm2-view");
content.appendChild(cmdHead);
content.appendChild(viewArea);
shell.appendChild(sidebar);
shell.appendChild(content);
body.appendChild(shell);
win.appendChild(titlebar);
win.appendChild(body);
workspace.appendChild(win);
const navDefs = [
{ id: "processes", label: "Quy trình" },
{ id: "performance", label: "Hiệu năng" },
{ id: "history", label: "Lịch sử ứng dụng" },
{ id: "startup", label: "Khởi động ứng dụng" },
{ id: "users", label: "Người dùng" },
{ id: "details", label: "Chi tiết" },
{ id: "services", label: "Dịch vụ" },
];
const perfDevices = [
{ id: "cpu", title: "CPU", heading: "CPU", detailTitle: "Bộ xử lý đa nhân", color: "#4cc2ff" },
{ id: "ram", title: "Bộ nhớ", heading: "Bộ nhớ", detailTitle: "15,6 GB DDR5", color: "#a78bfa" },
{ id: "disk", title: "Đĩa 0 (C: D:)", heading: "Đĩa 0 (C: D:)", detailTitle: "SSD (NVMe)", color: "#34d399" },
{ id: "wifi", title: "Wi-Fi", heading: "Wi-Fi", detailTitle: "MindX Space (5 GHz)", color: "#fbbf24" },
{ id: "gpu0", title: "GPU 0", heading: "GPU 0", detailTitle: "Intel(R) UHD Graphics", color: "#38bdf8" },
{ id: "gpu1", title: "GPU 1", heading: "GPU", detailTitle: "NVIDIA GeForce RTX 4050 Laptop GPU", color: "#60a5fa" },
];
let activeTab = "processes";
let perfDevice = "gpu1";
let selectedWin = null;
let selectedStartup = null;
let selectedService = null;
const efficientSet = new Set();
/* Tham chiếu DOM cố định để cập nhật số & canvas tại chỗ, không xóa DOM */
let livePerfRefs = null;
let liveProcRefs = null;
function deviceSubText(id) {
if (id === "cpu") {
const c = lastOf("cpu");
return c + "%  " + (1.6 + (c / 100) * 2.4).toFixed(2).replace(".", ",") + " GHz";
}
if (id === "ram") {
const r = lastOf("ram");
return ((r / 100) * 15.6).toFixed(1).replace(".", ",") + "/15,6 GB (" + r + "%)";
}
if (id === "disk") return "SSD (NVMe) · " + lastOf("disk") + "%";
if (id === "wifi") {
const w = lastOf("wifi");
return "S: " + w + ",0 R: " + Math.max(2, w - 3) + ",0 Kbps";
}
if (id === "gpu0") return "Intel(R) UHD Graphics · " + lastOf("gpu0") + "%";
const g1 = lastOf("gpu1");
return "NVIDIA GeForce RTX 4050 · " + g1 + "% (" + (45 + Math.round(g1 / 3)) + " °C)";
}
function updateLiveInPlace() {
if (activeTab === "processes" && liveProcRefs) {
const c = lastOf("cpu");
const r = lastOf("ram");
const d = lastOf("disk");
const w = lastOf("wifi");
liveProcRefs.heads[0].textContent = c + "%";
liveProcRefs.heads[1].textContent = r + "%";
liveProcRefs.heads[2].textContent = Math.min(99, d) + "%";
liveProcRefs.heads[3].textContent = Math.min(99, Math.round(w / 8)) + "%";
liveProcRefs.rows.forEach((cells, idx) => {
const cpuVal = idx === 0 ? (c / 6).toFixed(1) : (((c + idx * 3) % 9) / 4).toFixed(1);
const memVal = (48 + ((idx * 37) % 140) + (r - 68) * 1.4).toFixed(1);
const diskVal = idx < 3 ? (d * 0.1).toFixed(1) : "0.0";
const netVal = idx === 1 ? (w * 0.1).toFixed(1) : "0.0";
cells[0].textContent = cpuVal.replace(".", ",") + "%";
cells[1].textContent = memVal.replace(".", ",") + " MB";
cells[2].textContent = diskVal.replace(".", ",") + " MB/s";
cells[3].textContent = netVal.replace(".", ",") + " Mbps";
});
}
if (activeTab === "performance" && livePerfRefs) {
perfDevices.forEach((dev) => {
const ref = livePerfRefs.sparks[dev.id];
if (!ref) return;
drawChart(ref.canvas, metrics[dev.id], dev.color, false);
ref.subEl.textContent = deviceSubText(dev.id);
});
const curDev = perfDevices.find((d) => d.id === perfDevice) || perfDevices[5];
livePerfRefs.bigCanvases.forEach((cv) => {
drawChart(cv, metrics[curDev.id], curDev.color, true);
});
livePerfRefs.usageVal.textContent = lastOf(curDev.id) + "%";
livePerfRefs.tempVal.textContent = (45 + Math.round(lastOf("gpu1") / 3)) + " °C";
}
}
function collectOpenApps() {
const list = [
{ name: "Trình quản lý Tác vụ", pid: 8420, winEl: null, eff: false },
];
workspace.querySelectorAll(".w11-win").forEach((node, idx) => {
if (node === tmWin) return;
const t = node.querySelector(".w11-titlebar span");
const nm = (t && t.textContent.trim()) || "Ứng dụng";
list.push({
name: nm,
pid: 9100 + idx * 37,
winEl: node,
eff: efficientSet.has(nm),
});
});
return list;
}
function openRunShortcut() {
window.dispatchEvent(new KeyboardEvent("keydown", { key: "r", code: "KeyR", altKey: true }));
}
function makeCmdBtn(text, disabled, onClick) {
const b = el("button", "tm2-cmd-btn", text);
b.type = "button";
b.disabled = Boolean(disabled);
if (onClick) b.addEventListener("click", onClick);
return b;
}
function renderSidebar() {
navWrap.textContent = "";
navDefs.forEach((n) => {
const b = el("button", "tm2-nav-btn" + (activeTab === n.id ? " active" : ""), n.label);
b.type = "button";
b.addEventListener("click", () => {
activeTab = n.id;
renderSidebar();
renderPage();
});
navWrap.appendChild(b);
});
}
function renderPage() {
livePerfRefs = null;
liveProcRefs = null;
const def = navDefs.find((d) => d.id === activeTab) || navDefs[0];
pageTitle.textContent = def.label;
actionBar.textContent = "";
viewArea.textContent = "";
const q = searchInput.value.trim().toLowerCase();
if (activeTab === "processes") {
actionBar.appendChild(makeCmdBtn("Thi hành tác vụ mới", false, openRunShortcut));
actionBar.appendChild(
makeCmdBtn("Kết thúc tác vụ", !selectedWin, () => {
if (selectedWin && document.body.contains(selectedWin)) {
const xBtn = selectedWin.querySelector(".w11-ctrl.close");
if (xBtn) xBtn.click();
else selectedWin.remove();
selectedWin = null;
renderPage();
}
})
);
actionBar.appendChild(
makeCmdBtn("Chế độ hiệu quả", !selectedWin, () => {
if (!selectedWin) return;
const t = selectedWin.querySelector(".w11-titlebar span");
if (t) {
const nm = t.textContent.trim();
if (efficientSet.has(nm)) efficientSet.delete(nm);
else efficientSet.add(nm);
renderPage();
}
})
);
const apps = collectOpenApps().filter((r) => !q || r.name.toLowerCase().includes(q) || String(r.pid).includes(q));
const bgs = bgProcesses.filter((r) => !q || r.name.toLowerCase().includes(q) || String(r.pid).includes(q));
const head = el("div", "tm2-proc-row tm2-col-head");
head.appendChild(el("span", null, "Tên"));
head.appendChild(el("span", null, "Trạng thái"));
const headStrongs = [];
["CPU", "Bộ nhớ", "Đĩa", "Mạng"].forEach((sub) => {
const box = el("span", "tm2-metric-head");
const st = el("strong", null, "0%");
headStrongs.push(st);
box.appendChild(st);
box.appendChild(el("span", "tm2-muted", sub));
head.appendChild(box);
});
viewArea.appendChild(head);
const rowCellsList = [];
viewArea.appendChild(el("div", "tm2-group-label", "Các ứng dụng (" + apps.length + ")"));
apps.forEach((r) => {
const row = el("div", "tm2-proc-row" + (r.winEl && r.winEl === selectedWin ? " selected" : ""));
row.appendChild(makeNameCell(r.name, "> "));
row.appendChild(el("span", "tm2-status-pill", r.eff ? "Hiệu quả" : ""));
const c0 = el("span", "tm2-heat heat-lo", "0,0%");
const c1 = el("span", "tm2-heat heat-lo", "0,0 MB");
const c2 = el("span", "tm2-heat heat-zero", "0,0 MB/s");
const c3 = el("span", "tm2-heat heat-zero", "0,0 Mbps");
rowCellsList.push([c0, c1, c2, c3]);
row.appendChild(c0);
row.appendChild(c1);
row.appendChild(c2);
row.appendChild(c3);
row.addEventListener("click", () => {
selectedWin = r.winEl;
renderPage();
});
viewArea.appendChild(row);
});
viewArea.appendChild(el("div", "tm2-group-label", "Các tiến trình nền (" + bgs.length + ")"));
bgs.forEach((r) => {
const row = el("div", "tm2-proc-row");
row.appendChild(makeNameCell(r.name, ""));
row.appendChild(el("span", null, ""));
const c0 = el("span", "tm2-heat heat-zero", "0,0%");
const c1 = el("span", "tm2-heat " + heatClass(r.mem), r.mem.toFixed(1).replace(".", ",") + " MB");
const c2 = el("span", "tm2-heat heat-zero", "0,0 MB/s");
const c3 = el("span", "tm2-heat heat-zero", "0,0 Mbps");
rowCellsList.push([c0, c1, c2, c3]);
row.appendChild(c0);
row.appendChild(c1);
row.appendChild(c2);
row.appendChild(c3);
viewArea.appendChild(row);
});
liveProcRefs = { heads: headStrongs, rows: rowCellsList };
updateLiveInPlace();
return;
}
if (activeTab === "performance") {
actionBar.appendChild(makeCmdBtn("Thi hành tác vụ mới", false, openRunShortcut));
const split = el("div", "tm2-perf-split");
const devList = el("div", "tm2-perf-list");
const sparks = {};
perfDevices.forEach((d) => {
const item = el("button", "tm2-perf-item tml-perf-btn" + (perfDevice === d.id ? " active" : ""));
item.type = "button";
const cv = document.createElement("canvas");
cv.className = "tml-spark";
cv.width = 58;
cv.height = 34;
const tEl = el("div", "tm2-perf-item-t", d.title);
const sEl = el("div", "tm2-muted", deviceSubText(d.id));
item.appendChild(cv);
item.appendChild(tEl);
item.appendChild(sEl);
item.addEventListener("click", () => {
perfDevice = d.id;
renderPage();
});
sparks[d.id] = { canvas: cv, subEl: sEl };
devList.appendChild(item);
});
const cur = perfDevices.find((d) => d.id === perfDevice) || perfDevices[5];
const detail = el("div", "tm2-perf-detail");
const dHead = el("div", "tm2-perf-head");
dHead.appendChild(el("strong", "tm2-perf-big", cur.heading));
dHead.appendChild(el("span", "tm2-muted", cur.detailTitle));
detail.appendChild(dHead);
const charts = el("div", "tm2-gpu-grid");
const bigCanvases = [];
["3D", "Copy", "Video Encode", "Video Decode"].forEach((lbl) => {
const box = el("div", "tm2-chart-box");
box.appendChild(el("div", "tm2-muted", lbl));
const cv = document.createElement("canvas");
cv.className = "tm2-mini-canvas";
cv.width = 240;
cv.height = 76;
bigCanvases.push(cv);
box.appendChild(cv);
charts.appendChild(box);
});
detail.appendChild(charts);
const meta = el("div", "tm2-gpu-meta");
const usageCell = el("div");
usageCell.appendChild(el("div", "tm2-muted", "Sử dụng"));
const usageVal = el("strong", null, "0%");
usageCell.appendChild(usageVal);
meta.appendChild(usageCell);
const tempCell = el("div");
tempCell.appendChild(el("div", "tm2-muted", "Nhiệt độ"));
const tempVal = el("strong", null, "47 °C");
tempCell.appendChild(tempVal);
meta.appendChild(tempCell);
[
["Bộ nhớ GPU chuyên dụng", "0,0/6,0 GB"],
["Bộ nhớ GPU dùng chung", "0,0/7,8 GB"],
["Phiên bản DirectX", "12 (FL 12.2)"],
["Bộ nhớ dự phòng phần cứng", "224 MB"],
].forEach(([k, v]) => {
const cell = el("div");
cell.appendChild(el("div", "tm2-muted", k));
cell.appendChild(el("strong", null, v));
meta.appendChild(cell);
});
detail.appendChild(meta);
split.appendChild(devList);
split.appendChild(detail);
viewArea.appendChild(split);
livePerfRefs = { sparks, bigCanvases, usageVal, tempVal };
updateLiveInPlace();
return;
}
if (activeTab === "history") {
actionBar.appendChild(makeCmdBtn("Thi hành tác vụ mới", false, openRunShortcut));
const clearLink = el("button", "stg-link-btn", "Xóa lịch sử sử dụng");
clearLink.type = "button";
clearLink.addEventListener("click", () => {
historyRows = [];
renderPage();
});
viewArea.appendChild(clearLink);
const head = el("div", "tm2-hist-row tm2-col-head");
["Tên", "Thời gian CPU", "Mạng", "Thông báo"].forEach((t) => head.appendChild(el("span", null, t)));
viewArea.appendChild(head);
historyRows
.filter((r) => !q || r.name.toLowerCase().includes(q))
.forEach((r) => {
const row = el("div", "tm2-hist-row");
row.appendChild(makeNameCell(r.name, ""));
row.appendChild(el("span", "tm2-heat heat-lo", r.cpu));
row.appendChild(el("span", "tm2-heat heat-lo", r.net));
row.appendChild(el("span", "tm2-heat heat-zero", r.noti));
viewArea.appendChild(row);
});
return;
}
if (activeTab === "startup") {
actionBar.appendChild(makeCmdBtn("Thi hành tác vụ mới", false, openRunShortcut));
actionBar.appendChild(
makeCmdBtn("Bật", !selectedStartup || selectedStartup.enabled, () => {
if (selectedStartup) {
selectedStartup.enabled = true;
renderPage();
}
})
);
actionBar.appendChild(
makeCmdBtn("Vô hiệu hóa", !selectedStartup || !selectedStartup.enabled, () => {
if (selectedStartup) {
selectedStartup.enabled = false;
renderPage();
}
})
);
viewArea.appendChild(el("div", "tm2-bios-note", "Thời gian BIOS cuối: 6.8 giây"));
const head = el("div", "tm2-hist-row tm2-col-head");
["Tên", "Nhà phát hành", "Trạng thái", "Ảnh hưởng khởi động"].forEach((t) => head.appendChild(el("span", null, t)));
viewArea.appendChild(head);
startupRows
.filter((r) => !q || r.name.toLowerCase().includes(q) || r.pub.toLowerCase().includes(q))
.forEach((r) => {
const row = el("div", "tm2-hist-row" + (selectedStartup === r ? " selected" : ""));
row.appendChild(makeNameCell(r.name, ""));
row.appendChild(el("span", "tm2-muted tm2-ellipsis", r.pub));
row.appendChild(el("span", null, r.enabled ? "Đã bật" : "Đã tắt"));
row.appendChild(el("span", "tm2-muted", r.impact));
row.addEventListener("click", () => {
selectedStartup = r;
renderPage();
});
viewArea.appendChild(row);
});
return;
}
if (activeTab === "users") {
actionBar.appendChild(makeCmdBtn("Thi hành tác vụ mới", false, openRunShortcut));
actionBar.appendChild(makeCmdBtn("Ngắt kết nối", true));
actionBar.appendChild(
makeCmdBtn("Quản lý tài khoản người dùng", false, () => {
const st = document.querySelector('[data-open="settings"]');
if (st) st.click();
})
);
const curUser = (typeof state !== "undefined" && state && state.user) || "ADMIN";
const head = el("div", "tm2-proc-row tm2-col-head");
["Người dùng", "Trạng thái", "CPU (9%)", "Bộ nhớ (70%)", "Đĩa (1%)", "Mạng (1%)"].forEach((t) => head.appendChild(el("span", null, t)));
viewArea.appendChild(head);
const row = el("div", "tm2-proc-row");
row.appendChild(makeNameCell(curUser, "> "));
row.appendChild(el("span", null, ""));
row.appendChild(el("span", "tm2-heat heat-lo", "8,7%"));
row.appendChild(el("span", "tm2-heat heat-mid", "3.732,6 MB"));
row.appendChild(el("span", "tm2-heat heat-lo", "0,1 MB/s"));
row.appendChild(el("span", "tm2-heat heat-lo", "0,1 Mbps"));
viewArea.appendChild(row);
return;
}
if (activeTab === "details") {
actionBar.appendChild(makeCmdBtn("Thi hành tác vụ mới", false, openRunShortcut));
actionBar.appendChild(makeCmdBtn("Kết thúc tác vụ", true));
const head = el("div", "tm2-detail-row tm2-col-head");
["Tên", "PID", "Trạng thái", "Người dùng", "CPU", "Bộ nhớ", "Kiến trúc", "Mô tả"].forEach((t) =>
head.appendChild(el("span", null, t))
);
viewArea.appendChild(head);
bgProcesses
.filter((r) => !q || r.name.toLowerCase().includes(q) || String(r.pid).includes(q))
.forEach((r) => {
const row = el("div", "tm2-detail-row");
row.appendChild(makeNameCell(r.name, ""));
row.appendChild(el("span", null, String(r.pid)));
row.appendChild(el("span", null, "Đang chạy"));
row.appendChild(el("span", "tm2-ellipsis", r.user));
row.appendChild(el("span", null, "00"));
row.appendChild(el("span", null, Math.round(r.mem * 1024) + " K"));
row.appendChild(el("span", null, r.arch));
row.appendChild(el("span", "tm2-ellipsis", r.desc));
viewArea.appendChild(row);
});
return;
}
actionBar.appendChild(makeCmdBtn("Thi hành tác vụ mới", false, openRunShortcut));
actionBar.appendChild(
makeCmdBtn("Bắt đầu", !selectedService || selectedService.status === "Đang chạy", () => {
if (selectedService) {
selectedService.status = "Đang chạy";
selectedService.pid = String(4200 + Math.floor(Math.random() * 4000));
renderPage();
}
})
);
actionBar.appendChild(
makeCmdBtn("Dừng", !selectedService || selectedService.status !== "Đang chạy", () => {
if (selectedService) {
selectedService.status = "Đã dừng";
selectedService.pid = "";
renderPage();
}
})
);
actionBar.appendChild(
makeCmdBtn("Bắt đầu lại", !selectedService, () => {
if (selectedService) {
selectedService.status = "Đang chạy";
selectedService.pid = String(4200 + Math.floor(Math.random() * 4000));
renderPage();
}
})
);
const head = el("div", "tm2-svc-row tm2-col-head");
["Tên", "PID", "Mô tả", "Trạng thái", "Nhóm"].forEach((t) => head.appendChild(el("span", null, t)));
viewArea.appendChild(head);
serviceRows
.filter((s) => !q || s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.pid.includes(q))
.forEach((s) => {
const row = el("div", "tm2-svc-row" + (selectedService === s ? " selected" : ""));
row.appendChild(makeNameCell(s.name, ""));
row.appendChild(el("span", null, s.pid));
row.appendChild(el("span", "tm2-ellipsis", s.desc));
row.appendChild(el("span", null, s.status));
row.appendChild(el("span", "tm2-ellipsis tm2-muted", s.group));
row.addEventListener("click", () => {
selectedService = s;
renderPage();
});
viewArea.appendChild(row);
});
}
searchInput.addEventListener("input", renderPage);
renderSidebar();
renderPage();
tmTimer = setInterval(() => {
if (win.style.display === "none") return;
stepMetrics();
updateLiveInPlace();
}, 1500);
}
const ctxMenu = document.querySelector(".w11-ctx-menu");
if (ctxMenu) {
const item = el("button", "ctx-row");
item.type = "button";
item.appendChild(el("span", null, "Mở Trình quản lý Tác vụ"));
item.appendChild(el("span", "ctx-key", "Alt+M"));
item.addEventListener("click", () => {
ctxMenu.hidden = true;
openTaskManager();
});
ctxMenu.appendChild(item);
}
document.addEventListener("keydown", (e) => {
if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "m") {
e.preventDefault();
openTaskManager();
} else if (e.ctrlKey && e.shiftKey && e.key === "Escape") {
e.preventDefault();
openTaskManager();
}
});
window.openTaskManager = openTaskManager;
})();

