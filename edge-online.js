// =========================================================================
// WIN SẬP - MICROSOFT EDGE ONLINE (XEM YOUTUBE TRỰC TIẾP & TRA CỨU WEB)
// =========================================================================

(function () {
  // Các trang cho phép nhúng trực tiếp vào iframe
  const IFRAME_FRIENDLY_DOMAINS = [
    "bing.com",
    "wikipedia.org",
    "openstreetmap.org",
    "archive.org",
    "w3schools.com",
    "codepen.io"
  ];

  // Danh sách các cổng API tìm kiếm YouTube công cộng (tự động đổi dự phòng nếu 1 cổng bận)
  const YT_SEARCH_INSTANCES = [
    "https://kavin.rocks",
    "https://tokhmi.xyz",
    "https://puffyan.us",
    "https://nadeko.net"
  ];

  function extractYouTubeVideoId(urlOrText) {
    const m = urlOrText.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return m ? m[1] : null;
  }

  function isIframeFriendly(url) {
    try {
      const host = new URL(url).hostname.toLowerCase();
      return IFRAME_FRIENDLY_DOMAINS.some((d) => host === d || host.endsWith("." + d));
    } catch {
      return false;
    }
  }

  // Tìm kiếm danh sách video YouTube thật từ Internet
  async function searchYouTubeVideos(query) {
    const q = encodeURIComponent(query || "nhạc chill việt nam");

    for (const base of YT_SEARCH_INSTANCES) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(`${base}/api/v1/search?q=${q}&type=video`, {
          signal: controller.signal
        });
        clearTimeout(timer);

        if (!res.ok) continue;
        const data = await res.json();
        const rawItems = Array.isArray(data) ? data : [];
        const videos = rawItems
          .map((it) => {
            if (!it.videoId || it.videoId.length !== 11) return null;
            return {
              id: it.videoId,
              title: it.title || "Video YouTube",
              author: it.uploaderName || it.author || "YouTube Channel",
              thumb: `https://i.ytimg.com/vi/${it.videoId}/mqdefault.jpg`
            };
          })
          .filter(Boolean);

        if (videos.length > 0) return videos.slice(0, 12);
      } catch {
        // Thử cổng dự phòng tiếp theo.
      }
    }

    return [
      {
        id: "jfKfPfyJRdk",
        title: "lofi hip hop radio 📚 beats to relax/study to",
        author: "Lofi Girl",
        thumb: "https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg"
      },
      {
        id: "5qap5aO4i9A",
        title: "Chill Beats & Synthwave Mix - Win Sập Radio",
        author: "ChilledCow",
        thumb: "https://i.ytimg.com/vi/5qap5aO4i9A/mqdefault.jpg"
      },
      {
        id: "aqz-KE-bpKQ",
        title: "Big Buck Bunny 60fps 4K - Official Blender Open Movie",
        author: "Blender",
        thumb: "https://i.ytimg.com/vi/aqz-KE-bpKQ/mqdefault.jpg"
      }
    ];
  }

  function createYouTubeView(initialQuery = "", initialVideoId = null) {
    const container = document.createElement("div");
    container.className = "winsap-edge-online-view";
    container.style.cssText =
      "position:absolute;inset:0;background:#0f0f0f;color:#fff;" +
      "overflow-y:auto;font-family:'Segoe UI',sans-serif;z-index:25;display:flex;flex-direction:column;";

    container.innerHTML = `
      <div style="background:#181818;padding:10px 20px;border-bottom:1px solid #2a2a2a;display:flex;align-items:center;gap:14px;flex-wrap:wrap">
        <div id="yt-logo-home" style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;cursor:pointer">
          <span style="background:#ff0000;color:#fff;padding:2px 8px;border-radius:5px;font-size:13px">▶</span>
          <span>YouTube <span style="font-size:11px;color:#aaa">VN</span></span>
        </div>
        <div style="flex:1;max-width:520px;display:flex">
          <input id="yt-inner-search" type="text" placeholder="Tìm kiếm video trên YouTube..." value="${initialQuery.replace(/"/g, "&quot;")}"
            style="flex:1;background:#121212;border:1px solid #333;color:#fff;padding:7px 14px;border-radius:18px 0 0 18px;outline:none;font-size:13.5px">
          <button id="yt-inner-btn" type="button" style="background:#272727;border:1px solid #333;border-left:none;color:#fff;padding:7px 16px;border-radius:0 18px 18px 0;cursor:pointer">🔍</button>
        </div>
      </div>
      <div id="yt-player-zone" style="display:none;background:#000;width:100%;border-bottom:1px solid #272727">
        <div style="max-width:900px;margin:0 auto;aspect-ratio:16/9;max-height:440px">
          <iframe id="yt-embed-frame" width="100%" height="100%" frameborder="0"
            allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen></iframe>
        </div>
        <div id="yt-now-playing" style="max-width:900px;margin:0 auto;padding:12px 16px;font-size:15px;font-weight:600"></div>
      </div>
      <div style="padding:18px 24px;max-width:1100px;width:100%;margin:0 auto">
        <div id="yt-status-bar" style="font-size:13px;color:#aaa;margin-bottom:14px">⏳ Đang tải danh sách video YouTube...</div>
        <div id="yt-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px"></div>
      </div>
    `;

    const playerZone = container.querySelector("#yt-player-zone");
    const embedFrame = container.querySelector("#yt-embed-frame");
    const nowPlaying = container.querySelector("#yt-now-playing");
    const statusEl = container.querySelector("#yt-status-bar");
    const gridEl = container.querySelector("#yt-grid");
    const searchInp = container.querySelector("#yt-inner-search");
    const searchBtn = container.querySelector("#yt-inner-btn");

    const playVideo = (videoId, titleText = "Đang phát video YouTube") => {
      playerZone.style.display = "block";
      embedFrame.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      nowPlaying.textContent = titleText;
      container.scrollTo({ top: 0, behavior: "smooth" });
    };

    const loadVideos = async (queryText) => {
      statusEl.textContent = queryText
        ? `⏳ Đang tìm kiếm video cho "${queryText}"...`
        : "⏳ Đang tải video thịnh hành trên YouTube...";
      gridEl.innerHTML = "";

      const list = await searchYouTubeVideos(queryText || "nhạc việt nam mới nhất");
      statusEl.textContent = queryText
        ? `Kết quả YouTube cho "${queryText}":`
        : "Đề xuất video trực tuyến:";

      list.forEach((v) => {
        const card = document.createElement("div");
        card.style.cssText =
          "background:#181818;border-radius:10px;overflow:hidden;cursor:pointer;border:1px solid #262626;";
        card.innerHTML = `
          <div style="position:relative;aspect-ratio:16/9;background:#000">
            <img src="${v.thumb}" alt="" style="width:100%;height:100%;object-fit:cover">
            <span style="position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,.8);color:#fff;font-size:11px;padding:2px 6px;border-radius:4px">▶ Phát</span>
          </div>
          <div style="padding:10px 12px">
            <div style="font-size:13.5px;font-weight:600;color:#f1f1f1;line-height:1.35;margin-bottom:4px">${v.title}</div>
            <div style="font-size:12px;color:#aaa">${v.author}</div>
          </div>
        `;
        card.onclick = () => playVideo(v.id, v.title);
        gridEl.appendChild(card);
      });
    };

    searchBtn.onclick = () => loadVideos(searchInp.value.trim());
    searchInp.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.stopPropagation();
        loadVideos(searchInp.value.trim());
      }
    };
    container.querySelector("#yt-logo-home").onclick = () => {
      searchInp.value = "";
      loadVideos("");
    };

    if (initialVideoId) playVideo(initialVideoId, "Đang phát video từ liên kết YouTube");
    loadVideos(initialQuery);
    return container;
  }

  function createSmartFallbackView(targetUrl, onOpenYouTube) {
    const container = document.createElement("div");
    container.className = "winsap-edge-online-view";
    container.style.cssText =
      "position:absolute;inset:0;background:#18181b;color:#e4e4e7;overflow-y:auto;padding:24px 36px;font-family:'Segoe UI',sans-serif;z-index:20";

    container.innerHTML = `
      <div style="max-width:820px;margin:0 auto">
        <div style="font-size:18px;font-weight:700;margin-bottom:16px">🌐 Edge Online Proxy</div>
        <div style="margin-bottom:12px">Đang tải nội dung từ <b>${targetUrl}</b></div>
        <button id="edge-go-yt-btn" type="button" style="background:#dc2626;color:#fff;border:0;border-radius:6px;padding:8px 12px;margin-right:8px;cursor:pointer">▶ Mở YouTube</button>
        <button id="edge-open-tab-btn" type="button" style="background:#27272a;color:#fff;border:1px solid #3f3f46;border-radius:6px;padding:8px 12px;cursor:pointer">Tab ngoài ↗</button>
        <div id="edge-reader-body" style="margin-top:18px;line-height:1.6;white-space:pre-wrap">⏳ Đang kết nối tới máy chủ...</div>
      </div>
    `;

    container.querySelector("#edge-go-yt-btn").onclick = onOpenYouTube;
    container.querySelector("#edge-open-tab-btn").onclick = () =>
      window.open(targetUrl, "_blank", "noopener,noreferrer");

    const bodyEl = container.querySelector("#edge-reader-body");
    fetch(`https://r.jina.ai/${targetUrl}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then((text) => {
        bodyEl.textContent = text.slice(0, 14000) || "Đã kết nối thành công.";
      })
      .catch(() => {
        bodyEl.innerHTML =
          `Trang web <b>${targetUrl}</b> chặn nhúng trực tiếp trong khung nhỏ.<br>` +
          `Bạn có thể bấm <b>"Tab ngoài ↗"</b> để mở toàn màn hình hoặc bấm <b>"▶ Mở YouTube"</b> để xem video trực tiếp ngay tại đây.`;
      });

    return container;
  }

  function hookEdgeBrowser() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;

      const input = e.target;
      if (!input || input.tagName !== "INPUT" || input.id === "yt-inner-search") return;

      const edgeWin = input.closest(".w11-win, [class*='browser'], [class*='edge']");
      if (!edgeWin) return;

      const isBrowserInput =
        input.className.toLowerCase().includes("url") ||
        input.className.toLowerCase().includes("addr") ||
        input.className.toLowerCase().includes("search") ||
        (input.placeholder &&
          (input.placeholder.toLowerCase().includes("tìm") ||
            input.placeholder.toLowerCase().includes("địa chỉ") ||
            input.placeholder.toLowerCase().includes("url") ||
            input.placeholder.toLowerCase().includes("search") ||
            input.placeholder.toLowerCase().includes("web")));
      if (!isBrowserInput) return;

      const rawVal = (input.value || "").trim();
      if (!rawVal) return;

      const iframe = edgeWin.querySelector("iframe");
      const viewport =
        (iframe && iframe.parentElement) ||
        edgeWin.querySelector("[class*='view'], [class*='content'], [class*='body'], .w11-body");
      if (!viewport) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      if (getComputedStyle(viewport).position === "static") {
        viewport.style.position = "relative";
      }

      viewport.querySelectorAll(".winsap-edge-online-view").forEach((n) => n.remove());

      const lower = rawVal.toLowerCase();
      const videoId = extractYouTubeVideoId(rawVal);

      if (
        videoId ||
        lower === "youtube" ||
        lower === "yt" ||
        lower.includes("youtube.com") ||
        lower.includes("youtu.be") ||
        lower.startsWith("youtube ") ||
        lower.startsWith("yt ")
      ) {
        if (iframe) iframe.style.display = "none";
        const ytQuery = videoId
          ? ""
          : rawVal.replace(/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|youtube|yt)\/?/i, "").trim();

        input.value = videoId
          ? `https://www.youtube.com/watch?v=${videoId}`
          : `https://www.youtube.com/${ytQuery ? "results?search_query=" + encodeURIComponent(ytQuery) : ""}`;

        viewport.appendChild(createYouTubeView(ytQuery, videoId));
        return;
      }

      const looksLikeUrl =
        /^https?:\/\//i.test(rawVal) ||
        (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#].*)?$/.test(rawVal) && !rawVal.includes(" "));

      if (looksLikeUrl) {
        const fullUrl = /^https?:\/\//i.test(rawVal) ? rawVal : "https://" + rawVal;
        input.value = fullUrl;

        if (isIframeFriendly(fullUrl) && iframe) {
          iframe.style.display = "block";
          iframe.src = fullUrl;
        } else {
          if (iframe) iframe.style.display = "none";
          viewport.appendChild(
            createSmartFallbackView(fullUrl, () => {
              viewport.querySelectorAll(".winsap-edge-online-view").forEach((n) => n.remove());
              input.value = "youtube.com";
              viewport.appendChild(createYouTubeView("", null));
            })
          );
        }
        return;
      }

      const bingSearchUrl = "https://www.bing.com/search?q=" + encodeURIComponent(rawVal);
      input.value = bingSearchUrl;
      if (iframe) {
        iframe.style.display = "block";
        iframe.src = bingSearchUrl;
      }
    }, true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hookEdgeBrowser);
  } else {
    hookEdgeBrowser();
  }
})();

