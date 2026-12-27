// =========================================================================
// WIN SẬP - HỆ THỐNG THỜI GIAN THỰC, TỰ CẬP NHẬT QUA GITHUB API & WEATHER API
// =========================================================================

(function () {
  // 1. Điền tên tài khoản GitHub và tên Repo dự án của bạn vào đây:
  const GITHUB_OWNER = "YOUR_GITHUB_USERNAME";
  const GITHUB_REPO = "win-11-pro";
  const GITHUB_BRANCH = "main";

  const COMMIT_SHA_KEY = "winsap_last_commit_sha_v1";
  const PATCH_CACHE_KEY = "winsap_github_patches_v1";

  window.WinSapRealtime = {
    currentSha: localStorage.getItem(COMMIT_SHA_KEY) || "local-dev",
    weatherData: null,

    // Lấy chuỗi ngày giờ hiện tại chuẩn Việt Nam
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
      return dateStr + " " + timeStr;
    },

    // =====================================================================
    // PHẦN 1: ĐỒNG BỘ ĐỒNG HỒ, LỊCH & NGÀY THÁNG EXPLORER THEO THỜI GIAN THỰC
    // =====================================================================
    startRealtimeSync() {
      const tick = () => {
        const now = new Date();
        const shortTime = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
        const fullTime = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        const dateText = now.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

        document.querySelectorAll("[data-realtime-time], .taskbar-time, #clock-time").forEach((el) => {
          el.textContent = shortTime;
        });
        document.querySelectorAll("[data-realtime-date], .taskbar-date, #clock-date").forEach((el) => {
          el.textContent = dateText;
        });
        document.querySelectorAll("[data-realtime-full]").forEach((el) => {
          el.textContent = fullTime + " | " + dateText;
        });
      };

      tick();
      setInterval(tick, 1000);

      // Đồng bộ ngày "Hôm nay" trong File Explorer sang đúng ngày hiện tại
      try {
        const fsKey = "win11_26h2_explorer_fs_v2";
        const raw = localStorage.getItem(fsKey);
        if (raw) {
          const folders = JSON.parse(raw);
          const todayStamp = this.getNowStamp();
          const todayDateOnly = todayStamp.split(" ")[0];
          let updated = false;

          Object.keys(folders).forEach((id) => {
            if (Array.isArray(folders[id].items)) {
              folders[id].items.forEach((item) => {
                if (item.group === "Hôm nay" && item.date && !item.date.startsWith(todayDateOnly)) {
                  item.date = todayStamp;
                  updated = true;
                }
              });
            }
          });

          if (updated) {
            localStorage.setItem(fsKey, JSON.stringify(folders));
          }
        }
      } catch (e) {
        console.warn("[WinSapRealtime] Bỏ qua đồng bộ ngày Explorer:", e);
      }
    },

    // =====================================================================
    // PHẦN 2: XÀI KÉ API THỜI TIẾT MIỄN PHÍ (OPEN-METEO) CHO WIDGETS / TASKBAR
    // =====================================================================
    async fetchLiveWeather(lat = 10.9804, lon = 106.6519) {
      // Tọa độ mặc định: Thủ Dầu Một / TP.HCM
      try {
        const url =
          "https://open-meteo.com" +
          lat +
          "&longitude=" +
          lon +
          "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FHo_Chi_Minh";

        const res = await fetch(url);
        if (!res.ok) throw new Error("Weather API HTTP " + res.status);
        const data = await res.json();
        const cur = data.current;

        const codeMap = {
          0: { icon: "☀️", text: "Trời quang đãng" },
          1: { icon: "🌤️", text: "Ít mây" },
          2: { icon: "⛅", text: "Có mây rải rác" },
          3: { icon: "☁️", text: "Nhiều mây" },
          45: { icon: "🌫️", text: "Sương mù" },
          51: { icon: "🌦️", text: "Mưa phùn nhẹ" },
          61: { icon: "🌧️", text: "Có mưa" },
          63: { icon: "🌧️", text: "Mưa vừa" },
          80: { icon: "🌦️", text: "Mưa rào" },
          95: { icon: "⛈️", text: "Dông sét" }
        };

        const info = codeMap[cur.weather_code] || { icon: "🌤️", text: "Thời tiết ổn định" };

        this.weatherData = {
          temp: Math.round(cur.temperature_2m) + "°C",
          humidity: cur.relative_humidity_2m + "%",
          wind: cur.wind_speed_10m + " km/h",
          icon: info.icon,
          condition: info.text,
          updatedAt: this.getNowStamp()
        };

        // Tự động đổ dữ liệu ra các thẻ HTML có gắn thuộc tính thời tiết
        document.querySelectorAll("[data-weather-temp]").forEach((el) => (el.textContent = this.weatherData.temp));
        document.querySelectorAll("[data-weather-icon]").forEach((el) => (el.textContent = this.weatherData.icon));
        document.querySelectorAll("[data-weather-text]").forEach((el) => (el.textContent = this.weatherData.condition));

        return this.weatherData;
      } catch (err) {
        console.warn("[WinSapRealtime] Không lấy được thời tiết:", err);
        return null;
      }
    },

    // =====================================================================
    // PHẦN 3: TỰ QUÉT MÃ NGUỒN & KÉO BẢN CẬP NHẬT TỰ ĐỘNG TỪ GITHUB API
    // =====================================================================
    scanInstalledModules() {
      const jsFiles = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
      const cssFiles = Array.from(document.querySelectorAll("link[rel='stylesheet'][href]")).map((l) => l.getAttribute("href"));
      return {
        commit: this.currentSha,
        scannedAt: this.getNowStamp(),
        count: jsFiles.length + cssFiles.length,
        modules: [...jsFiles, ...cssFiles]
      };
    },

    async autoUpdateFromGitHub(silent = true) {
      if (GITHUB_OWNER === "YOUR_GITHUB_USERNAME") {
        return {
          status: "unconfigured",
          message: "Chưa điền tên tài khoản GitHub trong realtime-updater.js."
        };
      }

      if (!navigator.onLine) {
        return { status: "offline", message: "Mất kết nối Internet." };
      }

      try {
        // B1: Hỏi GitHub API xem commit mới nhất trên nhánh main là gì
        const commitApi =
          "https://github.com" +
          GITHUB_OWNER +
          "/" +
          GITHUB_REPO +
          "/commits/" +
          GITHUB_BRANCH +
          "?t=" +
          Date.now();

        const res = await fetch(commitApi);
        if (!res.ok) throw new Error("GitHub API lỗi HTTP " + res.status);

        const commitData = await res.json();
        const latestSha = commitData.sha;
        const commitMessage = (commitData.commit && commitData.commit.message) || "";

        // Nếu phát hiện commit mới trên mạng khác với bản đang lưu trong máy
        if (latestSha && latestSha !== this.currentSha) {
          console.log("[WinSapUpdater] Phát hiện bản mới trên GitHub:", latestSha.slice(0, 7), commitMessage);

          // B2: Lấy danh sách các file vừa được chỉnh sửa trong commit đó
          const changedFiles = Array.isArray(commitData.files) ? commitData.files : [];
          const patches = [];

          for (const f of changedFiles) {
            // Chỉ tự động tải các file .js và .css (bỏ qua index.html để tránh xung đột khung)
            if (f.status !== "removed" && (f.filename.endsWith(".js") || f.filename.endsWith(".css"))) {
              const rawUrl =
                "https://githubusercontent.com" +
                GITHUB_OWNER +
                "/" +
                GITHUB_REPO +
                "/" +
                latestSha +
                "/" +
                f.filename;

              const fileRes = await fetch(rawUrl);
              if (fileRes.ok) {
                const content = await fileRes.text();
                patches.push({
                  filename: f.filename,
                  type: f.filename.endsWith(".css") ? "css" : "js",
                  code: content
                });
              }
            }
          }

          // B3: Lưu bản cập nhật vào Win Sập và kích hoạt ngay
          if (patches.length > 0) {
            localStorage.setItem(PATCH_CACHE_KEY, JSON.stringify(patches));
          }
          localStorage.setItem(COMMIT_SHA_KEY, latestSha);
          this.currentSha = latestSha;

          this.injectCachedPatches();

          // Nếu tên commit trên GitHub có chứa từ khóa "[GSOD]" -> Sập màn hình xanh lá Insider luôn!
          if (commitMessage.includes("[GSOD]") && window.WinSapSOD) {
            window.WinSapSOD.trigger({
              type: "GSOD",
              stopCode: "GITHUB_INSIDER_BUILD_CRASH",
              reason: "Bản cập nhật từ GitHub (" + latestSha.slice(0, 7) + ") gây lỗi Insider Preview!"
            });
          }

          return {
            status: "updated",
            sha: latestSha.slice(0, 7),
            updatedCount: patches.length,
            message: "Đã tự động tải và cài đặt " + patches.length + " tệp mới từ GitHub (" + latestSha.slice(0, 7) + ")!"
          };
        }

        return {
          status: "up-to-date",
          sha: this.currentSha.slice(0, 7),
          message: "Win Sập đang chạy bản mới nhất (" + this.currentSha.slice(0, 7) + ")."
        };
      } catch (err) {
        if (!silent) console.warn("[WinSapUpdater] Lỗi kiểm tra GitHub:", err);
        return {
          status: "error",
          message: "Không thể kết nối GitHub API (kiểm tra lại tên repo hoặc trạng thái Public)."
};
}
},
injectCachedPatches() {
try {
const raw = localStorage.getItem(PATCH_CACHE_KEY);
if (!raw) return;
const patches = JSON.parse(raw);
patches.forEach((p) => {
const domId = "winsap-live-patch-" + p.filename.replace(/[^a-zA-Z0-9]/g, "_");
const old = document.getElementById(domId);
if (old) old.remove();
if (p.type === "css") {
const style = document.createElement("style");
style.id = domId;
style.textContent = p.code;
document.head.appendChild(style);
} else {
const script = document.createElement("script");
script.id = domId;
script.textContent = p.code;
document.body.appendChild(script);
}
});
} catch (e) {
console.error("[WinSapUpdater] Lỗi nạp bản vá:", e);
}
}
};
window.addEventListener("DOMContentLoaded", () => {
window.WinSapRealtime.injectCachedPatches();
window.WinSapRealtime.startRealtimeSync();
window.WinSapRealtime.fetchLiveWeather();
// Cập nhật thời tiết mỗi 15 phút và tự quét GitHub sau 3 giây khởi động
setInterval(() => window.WinSapRealtime.fetchLiveWeather(), 15 * 60 * 1000);
setTimeout(() => window.WinSapRealtime.autoUpdateFromGitHub(true), 3000);
});
})();

