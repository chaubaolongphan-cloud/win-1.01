const BM_KEY = "lite_browser_bookmarks_v1";
const HIST_KEY = "lite_browser_history_v1";
const MAX_TABS = 6;

const tabStrip = document.getElementById("tab-strip");
const addTabBtn = document.getElementById("btn-new-tab");
const addrInput = document.getElementById("addr-input");
const bookmarkBar = document.getElementById("bookmark-bar");
const viewport = document.getElementById("viewport");
const statusText = document.getElementById("status-text");
const ramInfo = document.getElementById("ram-info");
const bmBtn = document.getElementById("btn-bookmark");

const defaultBookmarks = [
  { title: "Trang chủ", url: "lite://home" },
  { title: "Wikipedia VI", url: "https://wikipedia.org" },
  { title: "Example", url: "https://example.com" },
  { title: "OpenStreetMap", url: "https://openstreetmap.org" },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

let bookmarks = readJson(BM_KEY, defaultBookmarks);
let visitLog = readJson(HIST_KEY, []);
const tabs = [];
let activeTab = null;

function resolveAddress(raw) {
  const text = (raw || "").trim();
  if (!text || text.toLowerCase() === "lite://home") {
    return "lite://home";
  }
  if (/^https?:\/\//i.test(text)) {
    return text;
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(text)) {
    return "https://" + text;
  }
   return "https://" + "vi.wikipedia.org" + "/w/index.php" + "?search=" + encodeURIComponent(text);
}

function shortLabel(url) {
  if (url === "lite://home") return "Tab mới";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.slice(0, 18);
  }
}

function syncBookmarkStar() {
  if (!activeTab) return;
  const saved = bookmarks.some((b) => b.url === activeTab.url);
  bmBtn.textContent = saved ? "★" : "☆";
}

function renderBookmarks() {
  bookmarkBar.textContent = "";
  bookmarks.forEach((bm) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "bm-chip";
    chip.textContent = bm.title;
    chip.title = bm.url;
    chip.addEventListener("click", () => {
      if (activeTab) navigate(activeTab, bm.url);
    });
    bookmarkBar.appendChild(chip);
  });
}

function pushVisit(url) {
  if (url === "lite://home") return;
  visitLog = [url, ...visitLog.filter((item) => item !== url)].slice(0, 12);
  localStorage.setItem(HIST_KEY, JSON.stringify(visitLog));
}

function renderViewport() {
  viewport.textContent = "";
  if (!activeTab) return;

  addrInput.value = activeTab.url === "lite://home" ? "" : activeTab.url;
  syncBookmarkStar();
  ramInfo.textContent = "Đang mở " + tabs.length + "/" + MAX_TABS + " tab";

  if (activeTab.url === "lite://home") {
    statusText.textContent = "Trang tab mới";
    const box = document.createElement("div");
    box.className = "home-view";

    const title = document.createElement("h1");
    title.className = "home-title";
    title.textContent = "Lite Browser";
    box.appendChild(title);

    const search = document.createElement("input");
    search.type = "text";
    search.className = "home-search";
    search.placeholder = "Nhập địa chỉ web hoặc từ khóa Wikipedia rồi nhấn Enter";
    search.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && search.value.trim()) {
        navigate(activeTab, search.value);
      }
    });
    box.appendChild(search);

    const grid = document.createElement("div");
    grid.className = "shortcut-grid";
    bookmarks.slice(1).forEach((bm) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "shortcut-card";
      card.textContent = bm.title;
      card.addEventListener("click", () => navigate(activeTab, bm.url));
      grid.appendChild(card);
    });
    box.appendChild(grid);

    if (visitLog.length > 0) {
      const histBox = document.createElement("div");
      histBox.className = "history-box";
      const head = document.createElement("strong");
      head.textContent = "Gần đây";
      histBox.appendChild(head);
      visitLog.slice(0, 5).forEach((url) => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "history-row";
        row.textContent = url;
        row.addEventListener("click", () => navigate(activeTab, url));
        histBox.appendChild(row);
      });
      box.appendChild(histBox);
    }

    viewport.appendChild(box);
    return;
  }

  statusText.textContent = "Đang tải: " + activeTab.url;
  const frame = document.createElement("iframe");
  frame.className = "web-frame";
  frame.src = activeTab.url;
  frame.referrerPolicy = "no-referrer";
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups");
  frame.addEventListener("load", () => {
    if (activeTab) statusText.textContent = "Đã tải xong: " + activeTab.url;
  });
  viewport.appendChild(frame);
}

function navigate(tab, rawUrl) {
  const nextUrl = resolveAddress(rawUrl);
  if (tab.history[tab.pos] !== nextUrl) {
    tab.history = tab.history.slice(0, tab.pos + 1);
    tab.history.push(nextUrl);
    tab.pos = tab.history.length - 1;
  }
  tab.url = nextUrl;
  tab.titleEl.textContent = shortLabel(nextUrl);
  pushVisit(nextUrl);
  if (tab === activeTab) renderViewport();
}

function selectTab(tab) {
  activeTab = tab;
  tabs.forEach((t) => t.el.classList.toggle("active", t === tab));
  renderViewport();
}

function createTab(initialUrl = "lite://home") {
  if (tabs.length >= MAX_TABS) {
    statusText.textContent = "Đã đạt giới hạn " + MAX_TABS + " tab để tiết kiệm RAM";
    selectTab(tabs[tabs.length - 1]);
    return;
  }

  const el = document.createElement("div");
  el.className = "tab-item";
  const titleEl = document.createElement("span");
  titleEl.className = "tab-title";
  titleEl.textContent = shortLabel(initialUrl);
  const closeEl = document.createElement("button");
  closeEl.type = "button";
  closeEl.className = "tab-close";
  closeEl.textContent = "×";
  el.appendChild(titleEl);
  el.appendChild(closeEl);

  const tab = {
    url: initialUrl,
    history: [initialUrl],
    pos: 0,
    el,
    titleEl,
  };
  tabs.push(tab);

  el.addEventListener("click", () => selectTab(tab));
  closeEl.addEventListener("click", (e) => {
    e.stopPropagation();
    if (tabs.length <= 1) {
      navigate(tab, "lite://home");
      return;
    }
    const idx = tabs.indexOf(tab);
    if (idx !== -1) tabs.splice(idx, 1);
    el.remove();
    if (activeTab === tab) {
      selectTab(tabs[Math.max(0, idx - 1)]);
    } else {
      ramInfo.textContent = "Đang mở " + tabs.length + "/" + MAX_TABS + " tab";
    }
  });

  tabStrip.insertBefore(el, addTabBtn);
  selectTab(tab);
}

addTabBtn.addEventListener("click", () => createTab("lite://home"));

addrInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && activeTab) {
    navigate(activeTab, addrInput.value);
  }
});

document.getElementById("btn-back").addEventListener("click", () => {
  if (activeTab && activeTab.pos > 0) {
    activeTab.pos -= 1;
    activeTab.url = activeTab.history[activeTab.pos];
    activeTab.titleEl.textContent = shortLabel(activeTab.url);
    renderViewport();
  }
});

document.getElementById("btn-fwd").addEventListener("click", () => {
  if (activeTab && activeTab.pos < activeTab.history.length - 1) {
    activeTab.pos += 1;
    activeTab.url = activeTab.history[activeTab.pos];
    activeTab.titleEl.textContent = shortLabel(activeTab.url);
    renderViewport();
  }
});

document.getElementById("btn-reload").addEventListener("click", renderViewport);
document.getElementById("btn-home").addEventListener("click", () => {
  if (activeTab) navigate(activeTab, "lite://home");
});

bmBtn.addEventListener("click", () => {
  if (!activeTab || activeTab.url === "lite://home") return;
  const exists = bookmarks.some((b) => b.url === activeTab.url);
  if (exists) {
    bookmarks = bookmarks.filter((b) => b.url !== activeTab.url);
  } else {
    bookmarks.push({ title: shortLabel(activeTab.url), url: activeTab.url });
  }
  localStorage.setItem(BM_KEY, JSON.stringify(bookmarks));
  renderBookmarks();
  syncBookmarkStar();
});

document.getElementById("btn-external").addEventListener("click", () => {
  if (activeTab && activeTab.url !== "lite://home") {
    window.open(activeTab.url, "_blank", "noopener,noreferrer");
  }
});

renderBookmarks();
createTab("lite://home");
