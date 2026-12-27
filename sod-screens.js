// =========================================================================
// WIN SẬP - BỘ SƯU TẬP TOÀN BỘ DÒNG HỌ SCREEN OF DEATH (BSOD, GSOD, RSOD...)
// =========================================================================

(function () {
  const SOD_PROFILES = {
    BSOD: {
      name: "Blue Screen of Death",
      bg: "#0078d7",
      fg: "#ffffff",
      face: ":(",
      headline: 'Thiết bị của bạn đã gặp sự cố và chính thức "Sập" theo đúng tên gọi của nó.',
      defaultCode: "CRITICAL_PROCESS_DIED",
      subText: "Để biết thêm thông tin về sự cố này, đừng tìm kiếm trên mạng vì đây là Win Sập."
    },
    GSOD: {
      name: "Green Screen of Death (Windows Insider)",
      bg: "#107c10",
      fg: "#ffffff",
      face: ":(",
      headline: "Bản dựng Windows Insider Preview của bạn đã gặp sự cố nghiêm trọng và cần khởi động lại.",
      defaultCode: "VIDEO_TDR_FAILURE_INSIDER_BUILD",
      subText: "Cảm ơn bạn đã làm chuột bạch thử nghiệm tính năng mới cho Win Sập Insider!"
    },
    BLACK: {
      name: "Black Screen of Death (Windows 11 Early Build)",
      bg: "#000000",
      fg: "#ffffff",
      face: ":(",
      headline: "Hệ thống Windows 11 Pro đã sập nguồn trong bóng tối.",
      defaultCode: "WIN11_BLACK_SCREEN_OF_DEATH",
      subText: "Màn hình đen huyền bí này xuất hiện khi bạn vọc quá sâu vào nhân hệ điều hành."
    },
    RSOD: {
      name: "Red Screen of Death (Boot / Graphics Critical)",
      bg: "#9e0b0f",
      fg: "#ffffff",
      face: ":(",
      headline: "LỖI NGHIÊM TRỌNG Ở TẦNG KHỞI ĐỘNG (BOOTLOADER / HAL).",
      defaultCode: "FATAL_BOOT_EXECUTION_ERROR",
      subText: "Hệ thống phát hiện tệp khởi động bị phá hủy. Không thể nạp nhân Win Sập."
    },
    PSOD: {
      name: "Purple Screen of Death (Hypervisor / VM Crash)",
      bg: "#3b145e",
      fg: "#ffffff",
      face: ":(",
      headline: "Trình ảo hóa (VM Suite Hypervisor) đã gặp ngoại lệ không thể phục hồi.",
      defaultCode: "HYPERVISOR_ERROR_VM_PANIC",
      subText: "Máy ảo bên trong Win Sập vừa kéo sập luôn cả máy thật!"
    },
    OSOD: {
      name: "Orange Screen of Death (Thermal / GPU Overload)",
      bg: "#c93b00",
      fg: "#ffffff",
      face: ":(",
      headline: "Cảnh báo quá tải phần cứng! Nhiệt độ CPU/GPU ảo đã vượt ngưỡng chịu đựng.",
      defaultCode: "THERMAL_OVERLOAD_SYSTEM_HALT",
      subText: "Máy đang bốc khói nghi ngút, Win Sập buộc phải ngắt nguồn khẩn cấp."
    },
    WSOD: {
      name: "White Screen of Death (Shell / UI Freeze)",
      bg: "#f3f3f3",
      fg: "#1a1a1a",
      face: ":(",
      headline: "Giao diện người dùng (Windows Shell) đã trắng xóa và ngừng phản hồi.",
      defaultCode: "EXPLORER_SHELL_WHITE_CRASH",
      subText: "Mọi cửa sổ đã bay màu. Đang dọn dẹp đống đổ nát để khởi động lại..."
    }
  };

  window.WinSapSOD = {
    profiles: SOD_PROFILES,

    // Hàm chính để gọi bất kỳ loại SOD nào
    trigger(options = {}) {
      if (document.getElementById("winsap-sod-overlay")) return;

      const typeKey = (options.type || "BSOD").toUpperCase();
      const profile = SOD_PROFILES[typeKey] || SOD_PROFILES.BSOD;
      const stopCode = options.stopCode || profile.defaultCode;
      const reason = options.reason || "Lỗi hệ thống không xác định trên Win Sập.";
      const autoReload = options.autoReload !== false;

      const overlay = document.createElement("div");
      overlay.id = "winsap-sod-overlay";
      overlay.style.cssText =
        "position: fixed; inset: 0; background: " + profile.bg + "; color: " + profile.fg + ";" +
        "z-index: 999999; font-family: 'Segoe UI', sans-serif;" +
        "padding: 7% 11%; display: flex; flex-direction: column; justify-content: center;" +
        "user-select: none; cursor: none; transition: opacity 0.15s ease;";

      const qrBg = typeKey === "WSOD" ? "#1a1a1a" : "#ffffff";
      const qrFg = typeKey === "WSOD" ? "#ffffff" : "#000000";

      overlay.innerHTML =
        '<div style="font-size: 108px; font-weight: 300; line-height: 1; margin-bottom: 22px;">' + profile.face + "</div>" +
        '<div style="font-size: 23px; font-weight: 300; max-width: 820px; line-height: 1.45; margin-bottom: 24px;">' +
        profile.headline + "<br>" +
        '<span style="font-size: 18px; opacity: 0.9;">Lý do: ' + reason + "</span>" +
        "</div>" +
        '<div style="font-size: 21px; font-weight: 300; margin-bottom: 34px;">' +
        'Đang thu thập thông tin lỗi: <span id="sod-percent">0</span>% hoàn tất' +
        "</div>" +
        '<div style="display: flex; align-items: center; gap: 20px;">' +
        '<div style="width: 94px; height: 94px; background: ' + qrBg + '; padding: 6px; flex-shrink: 0;">' +
        '<div style="width: 100%; height: 100%; background: repeating-conic-gradient(' + qrFg + " 0% 25%, " + qrBg + ' 0% 50%) 50% / 16px 16px;"></div>' +
        "</div>" +
        '<div style="font-size: 13.5px; line-height: 1.6; opacity: 0.95;">' +
        profile.subText + "<br><br>" +
        "Loại sự cố: <b>" + profile.name + "</b><br>" +
        "Stop code: <b>" + stopCode + "</b>" +
        "</div>" +
        "</div>";

      document.body.appendChild(overlay);

      // Đếm % hoàn tất rồi tự khởi động lại
      let percent = 0;
      const timer = setInterval(() => {
        percent += Math.floor(Math.random() * 16) + 5;
        const pctEl = document.getElementById("sod-percent");
        if (percent >= 99) {
          if (pctEl) pctEl.textContent = "99";
          clearInterval(timer);
          setTimeout(() => {
            if (pctEl) pctEl.textContent = "100";
            if (autoReload) {
              setTimeout(() => location.reload(), 800);
            }
          }, 1600);
        } else if (pctEl) {
          pctEl.textContent = String(percent);
        }
      }, 300);
    },

    // Gọi ngẫu nhiên 1 trong 7 loại SOD cho bất ngờ
    triggerRandom(reason) {
      const keys = Object.keys(SOD_PROFILES);
      const randomType = keys[Math.floor(Math.random() * keys.length)];
      this.trigger({
        type: randomType,
        reason: reason || "Bạn vừa kích hoạt bẫy sập nguồn ngẫu nhiên!"
      });
    }
  };

  // Giữ tương thích ngược với hàm cũ trong explorer-app.js
  window.triggerWinSapBSOD = function (stopCode, reason, type = "BSOD") {
    window.WinSapSOD.trigger({ type, stopCode, reason });
  };
})();
