(function () {
  function normalizeTarget(raw) {
    const text = (raw || "").trim();
    if (!text) return { kind: "internal", value: "edge://newtab" };
    if (text.toLowerCase().startsWith("edge://")) {
      return { kind: "internal", value: text.toLowerCase() };
    }
    if (/^https?:\/\//i.test(text)) {
      return { kind: "web", value: text };
    }
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(text)) {
      return { kind: "web", value: "https://" + text };
    }
    return {
      kind: "web",
      value: "https://wikipedia.org" + encodeURIComponent(text),
    };
  }

  function makeEl(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  if (typeof window.buildEdge !== "function") return;
  const origBuildEdge = window.buildEdge;

  window.buildEdge = function () {
    const shell = origBuildEdge();
    const navbar = shell.querySelector(".edge-navbar");
    const addr = shell.querySelector(".edge-addr");
    const viewport = shell.querySelector(".edge-view");
    if (!navbar || !addr || !viewport) return shell;

    addr.placeholder = "Nhập URL thật (vd: wikipedia.org) hoặc từ khóa tìm kiếm";

    const popoutBtn = makeEl("button", "edge-lite-btn", "Tab thật");
    popoutBtn.type = "button";
    popoutBtn.title = "Mở URL hiện tại bằng trình duyệt thật nếu trang chặn iframe";
    let currentWebUrl = "";

    popoutBtn.addEventListener("click", () => {
      if (currentWebUrl) {
        window.open(currentWebUrl, "_blank", "noopener,noreferrer");
      }
    });
    navbar.appendChild(popoutBtn);

    function loadWebIntoViewport(url) {
      currentWebUrl = url;
      viewport.textContent = "";

      const bar = makeEl("div", "edge-web-note");
      bar.appendChild(
        makeEl(
          "span",
          null,
          "Đang tải trực tiếp: " + url + " (nếu trắng trang do web chặn nhúng, bấm Tab thật)"
        )
      );
      const openExt = makeEl("button", "edge-lite-btn on", "Mở ngoài");
      openExt.type = "button";
      openExt.addEventListener("click", () => {
        window.open(url, "_blank", "noopener,noreferrer");
      });
      bar.appendChild(openExt);

      const frame = document.createElement("iframe");
      frame.className = "edge-iframe";
      frame.src = url;
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer";
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups");

      viewport.appendChild(bar);
      viewport.appendChild(frame);
    }

    function interceptInput(raw) {
      const parsed = normalizeTarget(raw);
      if (parsed.kind !== "web") {
        currentWebUrl = "";
        return false;
      }
      addr.value = parsed.value;
      setTimeout(() => loadWebIntoViewport(parsed.value), 0);
      return true;
    }

    addr.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        interceptInput(addr.value);
      }
    });

    viewport.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.classList.contains("edge-home-search")) {
        interceptInput(e.target.value);
      }
    });

    return shell;
  };
})();
