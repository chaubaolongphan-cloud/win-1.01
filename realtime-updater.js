// =========================================================================
// WIN SẬP - ĐỒNG BỘ THỜI GIAN THỰC & KÊNH TỰ QUÉT CẬP NHẬT QUA INTERNET
// =========================================================================

(function () {
  // Cấu hình kênh cập nhật trên Internet (Thay bằng link Raw GitHub repo của bạn)
  const UPDATE_CHANNEL_URL = "https://githubusercontent.com";
  const LOCAL_VERSION_KEY = "winsap_installed_build_v1";
  const PATCH_CACHE_KEY = "winsap_remote_patches_v1";

  window.WinSapRealtime = {
    currentBuild: localStorage.getItem(LOCAL_VERSION_KEY) || "26H2.26100.1",

    // 1. Lấy ngày giờ thực tế chuẩn định dạng Việt Nam
    getNowStamp() {
      const now = new Date();
      const dateStr = now.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
      const timeStr = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit"
      });
      return `${dateStr} ${timeStr}`;
    },

    // 2. Đồng bộ thời gian thực cho toàn bộ giao diện & File Explorer
    syncRealtimeClockAndFiles() {
      const updateAllClocks = () => {
        const now = new Date();
        const timeText = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        const shortTime = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
        const dateText = now.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

        // Tự tìm các phần tử đồng hồ trên Taskbar / Lock Screen / Widgets để cập nhật
        document.querySelectorAll("[data-realtime-time], .taskbar-time, #clock-time").forEach((el) => {
          el.textContent = shortTime;
        });
        document.querySelectorAll("[data-realtime-date], .taskbar-date, #clock-date").forEach((el) => {
          el.textContent = dateText;
        });
        document.querySelectorAll("[data-realtime-full]").forEach((el) => {
          el.textContent = `${timeText} - ${dateText}`;
        });
      };

      updateAllClocks();
      setInterval(updateAllClocks, 1000);

      // Cập nhật lại ngày tháng các mục "Hôm nay" trong File Explorer sang ngày thực tế
      const fsKey = "win11_26h2_explorer_fs_v2";
      try {
        const raw = localStorage.getItem(fsKey);
        if (raw) {
          const folders = JSON.parse(raw);
          const todayStamp = this.getNowStamp();
          let changed = false;

          Object.keys(folders).forEach((folderId) => {
            if (Array.isArray(folders[folderId].items)) {
              folders[folderId].items.forEach((item) => {
                if (item.group === "Hôm nay" && item.date && !item.date.startsWith(todayStamp.split(" ")[0])) {
                  item.date = todayStamp;
                  changed = true;
                }
              });
            }
          });

          if (changed) {
            localStorage.setItem(fsKey, JSON.stringify(folders));
          }
        }
      } catch (e) {
        console.warn("[WinSapRealtime] Không thể đồng bộ ngày Explorer:", e);
      }
    },

    // 3. Tự quét toàn bộ các file script đang có trong Win Sập
    scanLocalSystem() {
      const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
      const styles = Array.from(document.querySelectorAll("link[rel='stylesheet'][href]")).map((l) => l.getAttribute("href"));

      return {
        build: this.currentBuild,
        scanTime: this.getNowStamp(),
        totalScripts: scripts.length,
        totalStyles: styles.length,
        files: [...scripts, ...styles]
      };
    },

    // 4. Kết nối qua kênh Internet để kiểm tra, tải và nạp bản cập nhật vào Win
    async checkAndInstallFromInternet(silent = true) {
      const scanReport = this.scanLocalSystem();
      console.log("[WinSapUpdater] Đang tự quét hệ thống:", scanReport);

      if (!navigator.onLine) {
        return { status: "offline", message: "Không có kết nối Internet để kiểm tra bản cập nhật." };
      }

      try {
        // Thêm timestamp để tránh cache trình duyệt khi kiểm tra bản mới
        const response = await fetch(`${UPDATE_CHANNEL_URL}?t=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const manifest = await response.json();

        // So sánh phiên bản trên mạng với bản hiện tại của Win
        if (manifest.latestBuild && manifest.latestBuild !== this.currentBuild) {
          console.log(`[WinSapUpdater] Phát hiện bản mới: ${manifest.latestBuild}! Đang tải và cài đặt...`);

          // Tải và lưu các đoạn mã cập nhật (JS/CSS) từ kênh về bộ nhớ Win
          const downloadedPatches = [];
          if (Array.isArray(manifest.files)) {
            for (const fileInfo of manifest.files) {
              const fileRes = await fetch(`${fileInfo.url}?t=${Date.now()}`);
              if (fileRes.ok) {
                const codeText = await fileRes.text();
                downloadedPatches.push({
                  name: fileInfo.name,
                  type: fileInfo.type || "js",
                  code: codeText
                });
              }
            }
          }

          // Lưu bản cập nhật vào máy & áp dụng ngay vào Win
          localStorage.setItem(PATCH_CACHE_KEY, JSON.stringify(downloadedPatches));
          localStorage.setItem(LOCAL_VERSION_KEY, manifest.latestBuild);
          this.currentBuild = manifest.latestBuild;

          this.applyStoredPatches();

          // Nếu kênh phát hành đánh dấu bản cập nhật này là Insider bị lỗi -> Cho sập GSOD!
          if (manifest.triggerGSOD && window.WinSapSOD) {
            window.WinSapSOD.trigger({
              type: "GSOD",
              stopCode: "INSIDER_AUTO_UPDATE_CRASH",
              reason: `Bản cập nhật tự động ${manifest.latestBuild} vừa tải từ Internet bị xung đột nhân!`
            });
          }

          return {
            status: "updated",
            build: manifest.latestBuild,
            message: `Đã tự động tải và cài đặt bản cập nhật ${manifest.latestBuild} (${downloadedPatches.length} gói)!`
          };
        }

        return {
          status: "up-to-date",
          build: this.currentBuild,
          message: `Win Sập đang ở phiên bản mới nhất (${this.currentBuild}).`
        };
      } catch (err) {
        if (!silent) {
          console.warn("[WinSapUpdater] Lỗi kết nối kênh cập nhật:", err);
        }
        return {
          status: "error",
          message: "Không thể kết nối tới kênh cập nhật trên Internet (chưa cấu hình URL GitHub hoặc lỗi mạng)."
        };
      }
    },

    // 5. Tự động nạp lại các bản vá đã tải từ Internet mỗi khi mở Win
    applyStoredPatches() {
      try {
        const raw = localStorage.getItem(PATCH_CACHE_KEY);
        if (!raw) return;
        const patches = JSON.parse(raw);

        patches.forEach((patch) => {
          const id = `winsap-patch-${patch.name.replace(/[^a-zA-Z0-9]/g, "_")}`;
          const oldEl = document.getElementById(id);
          if (oldEl) oldEl.remove();

          if (patch.type === "css") {
            const style = document.createElement("style");
            style.id = id;
            style.textContent = patch.code;
            document.head.appendChild(style);
          } else {
            const script = document.createElement("script");
            script.id = id;
            script.textContent = patch.code;
            document.body.appendChild(script);
          }
        });
      } catch (e) {
        console.error("[WinSapUpdater] Lỗi khi nạp bản cập nhật:", e);
      }
    }
  };

  // Tự động kích hoạt ngay khi khởi động Win Sập
  window.addEventListener("DOMContentLoaded", () => {
    window.WinSapRealtime.applyStoredPatches();
    window.WinSapRealtime.syncRealtimeClockAndFiles();

    // Tự động quét và kiểm tra cập nhật ngầm sau khi khởi động 3 giây
    setTimeout(() => {
      window.WinSapRealtime.checkAndInstallFromInternet(true);
    }, 3000);
  });
})();
