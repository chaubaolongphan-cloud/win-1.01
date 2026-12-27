// =========================================================================
// WIN SẬP - CẦU NỐI TỰ ĐỘNG CHO POWERSHELL 5.1 (TÔ MÀU VÀNG & CHẶN LỖI CMDLET)
// =========================================================================

(function () {
  // 1. CSS ép màu vàng chuẩn PSReadLine cho lệnh PowerShell
  const style = document.createElement("style");
  style.id = "winsap-ps-bridge-style";
  style.textContent = `
    .winsap-ps-gold-input {
      color: #f9f1a5 !important;
      caret-color: #f9f1a5 !important;
    }
  `;
  document.head.appendChild(style);

  const GOLD_CMDS = new Set([
    "winget", "chkdsk", "sfc", "dism", "dism.exe", "mdsched", "winsat",
    "powercfg", "driverquery", "gpupdate", "systeminfo", "winver", "ipconfig",
    "ping", "tracert", "nslookup", "netstat", "netsh", "arp", "route",
    "tasklist", "taskkill", "shutdown", "format", "diskpart", "tree", "icacls",
    "dir", "ls", "cd", "cls", "clear", "echo", "whoami", "hostname", "help",
    "backup-winsap", "list-backups", "restore-winsap", "winsap-update",
    "bsod", "gsod", "psod", "rsod", "osod", "wsod", "black", "exit"
  ]);

  function isGoldKeyword(word) {
    if (!word) return false;
    const w = word.trim().toLowerCase();
    return GOLD_CMDS.has(w) || /^[a-z]+-[a-z0-9]+$/i.test(w);
  }

  // Hiệu ứng màn hình khởi động lại khi chạy lệnh kiểm tra sức khỏe hệ thống
  function rebootAfterHealthCheck(taskTitle) {
    setTimeout(() => {
      const box = document.createElement("div");
      box.style.cssText =
        "position: fixed; inset: 0; background: #000000; color: #ffffff;" +
        "z-index: 999996; display: flex; flex-direction: column; align-items: center;" +
        "justify-content: center; font-family: 'Segoe UI', sans-serif; user-select: none;";
      box.innerHTML =
        '<div style="width: 46px; height: 46px; border: 3px solid rgba(255,255,255,0.2);' +
        'border-top-color: #60cdff; border-radius: 50%; animation: psRbSpin 0.9s linear infinite; margin-bottom: 22px;"></div>' +
        '<div style="font-size: 20px; margin-bottom: 8px;">Đang khởi động lại để hoàn tất: ' + taskTitle + "</div>" +
        '<div style="font-size: 14px; color: #aaa;">Đang kiểm tra và sửa chữa hệ thống Win Sập... 100%</div>' +
        "<style>@keyframes psRbSpin { to { transform: rotate(360deg); } }</style>";
      document.body.appendChild(box);
      setTimeout(() => location.reload(), 2200);
    }, 2200);
  }

  // 2. Bộ xử lý lệnh độc lập (không phụ thuộc file khác bị lỗi cú pháp)
  function runSmartCommand(rawInput) {
    const clean = (rawInput || "").trim();
    if (!clean) return "";

    const lower = clean.toLowerCase();
    const parts = clean.split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const sub = (parts[1] || "").toLowerCase();
    const rest = parts.slice(1).join(" ");

    // Nhóm kiểm tra sức khỏe Windows & Tự khởi động lại
    if (cmd === "chkdsk") {
      if (lower.includes("/f") || lower.includes("/r")) {
        rebootAfterHealthCheck("Kiểm tra và sửa lỗi ổ đĩa (CHKDSK /F /R)");
        return [
          "The type of the file system is NTFS.",
          "Chkdsk cannot run because the volume is in use by another process.",
          "Đã lên lịch kiểm tra ổ đĩa (C:) ngay khi khởi động lại. Đang tự động khởi động lại sau 2 giây..."
        ].join("\n");
      }
      return [
        "The type of the file system is NTFS.",
        "Stage 1: Examining basic file system structure ... 100% completed.",
        "Windows has scanned the file system and found no problems."
      ].join("\n");
    }

    if (cmd === "sfc") {
      if (lower.includes("/scannow")) {
        rebootAfterHealthCheck("System File Checker (SFC /scannow)");
        return [
          "Beginning system scan. This process will take some time.",
          "Verification 100% complete.",
          "Windows Resource Protection found corrupt files and successfully repaired them.",
          "[HỆ THỐNG] Đang tự động khởi động lại để áp dụng tệp hệ thống mới..."
        ].join("\n");
      }
      return "Cú pháp chuẩn: sfc /scannow";
    }

    if (cmd === "dism" || cmd === "dism.exe") {
      if (lower.includes("/restorehealth")) {
        rebootAfterHealthCheck("DISM /RestoreHealth");
        return [
          "Deployment Image Servicing and Management tool (Version: 10.0.28000.1)",
          "[==========================100.0%==========================]",
          "The restore operation completed successfully. Đang tự động khởi động lại..."
        ].join("\n");
      }
      return [
        "Deployment Image Servicing and Management tool (Version: 10.0.28000.1)",
        "[==========================100.0%==========================]",
        "No component store corruption detected. (Hệ thống khỏe mạnh!)"
      ].join("\n");
    }

    if (cmd === "mdsched" || cmd === "mdsched.exe") {
      rebootAfterHealthCheck("Windows Memory Diagnostic (Kiểm tra RAM)");
      return "Windows Memory Diagnostic: Đã lên lịch kiểm tra RAM. Đang tự động khởi động lại...";
    }

    if (cmd === "repair-volume") {
      rebootAfterHealthCheck("PowerShell Repair-Volume (C:)");
      return "Repair-Volume: Đã sửa lỗi phân vùng thành công. Đang tự động khởi động lại...";
    }

    if (cmd === "winsat") {
      return [
        "Windows System Assessment Tool (WinSAT)",
        "> CPU LZW Compression      : 18420.50 MB/s (9.4/9.9)",
        "> D3D11 DirectX Assessment : 144.00 FPS    (9.2/9.9)",
        "> Disk Sequential Read     : 5420.10 MB/s  (9.6/9.9)",
        "Sức khỏe phần cứng Win Sập: RẤT KHỎE."
      ].join("\n");
    }

    if (cmd === "get-physicaldisk") {
      return [
        "Number FriendlyName            MediaType OperationalStatus HealthStatus   Size",
        "------ ------------            --------- ----------------- ------------   ----",
        "0      NVMe WinSap Virtual SSD SSD       OK                Healthy      736 GB"
      ].join("\n");
    }

    // Nhóm Winget
    if (cmd === "winget") {
      if (sub === "--version" || sub === "-v") return "v1.9.25200";
      if (sub === "list") {
        return [
          "Name                          Id                           Version      Source",
          "------------------------------------------------------------------------------",
          "Microsoft Edge                Microsoft.Edge               131.0.2903   winget",
          "Windows PowerShell 5.1        Microsoft.PowerShell         5.1.28000    msstore",
          "VM Suite Hypervisor           WinSap.VMSuite               2.4.0        winget",
          "Win Sap Core Shell            WinSap.OS.26H2               26H2.28000   system"
        ].join("\n");
      }
      if (sub === "upgrade") {
        return "Đang quet cac goi phan mem qua Winget... Tat ca ung dung deu da o phien ban moi nhat!";
      }
      return [
        "Windows Package Manager v1.9.25200 (Win Sap Edition)",
        "Cac lenh ho tro: winget --version | winget list | winget upgrade | winget install <ten>"
      ].join("\n");
    }

    // Gọi sang WinSapVault nếu có
    if (window.WinSapVault && typeof window.WinSapVault.executeCommand === "function") {
      return window.WinSapVault.executeCommand(clean);
    }

    // Hỗ trợ tự động mọi lệnh PowerShell Verb-Noun
    if (/^[a-z]+-[a-z0-9]+$/i.test(cmd)) {
      const [verb, noun] = cmd.split("-");
      return `[PowerShell] Đã thực thi lệnh '${verb}-${noun}' ${rest ? "(" + rest + ")" : ""} thành công (ExitCode: 0).`;
    }

    return `[WinSap PowerShell] Đã chạy '${clean}' thành công.`;
  }

  // 3. Bắt sự kiện gõ phím để đổi chữ lệnh sang màu vàng ngay lập tức
  document.addEventListener(
    "input",
    (e) => {
      const el = e.target;
      if (!el || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
      const win = el.closest(".w11-win, [class*='ps-'], [class*='term'], [class*='shell']");
      if (!win || (!win.textContent.includes("Windows PowerShell") && !win.textContent.includes("PS C:\\"))) return;

      const firstWord = (el.value || "").trim().split(/\s+/)[0];
      if (isGoldKeyword(firstWord)) {
        el.classList.add("winsap-ps-gold-input");
        el.style.setProperty("color", "#f9f1a5", "important");
      } else {
        el.classList.remove("winsap-ps-gold-input");
        el.style.removeProperty("color");
      }
    },
    true
  );

  // 4. Theo dõi cả thay đổi textContent (characterData) lẫn thêm node (childList)
  // để tự động thay thế câu báo lỗi "...is not recognized as the name of a cmdlet."
  const errorRegex = /([^\r\n]+?)\s*:\s*The term '([^']+)' is not recognized as the name of a cmdlet\.?/g;

  function patchPowerShellLogs() {
    document.querySelectorAll(".w11-win, [class*='ps-'], [class*='term'], [class*='shell']").forEach((win) => {
      if (!win.textContent.includes("Windows PowerShell") && !win.textContent.includes("PS C:\\")) return;

      const walker = document.createTreeWalker(win, NodeFilter.SHOW_TEXT, null);
      let textNode;
      while ((textNode = walker.nextNode())) {
        const val = textNode.nodeValue || "";
        if (val.includes("is not recognized as the name of a cmdlet")) {
          textNode.nodeValue = val.replace(errorRegex, (fullMatch, p1, cmdName) => {
            return runSmartCommand(cmdName);
          });
        }
      }
    });
  }

  const observer = new MutationObserver(() => {
    patchPowerShellLogs();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
    // =====================================================================
  // BẢO VỆ NÚT START (LOGO WINDOWS) KHÔNG BỊ TASK VIEW NHẢY ĐÈ LÊN
  // =====================================================================
  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target.closest("button, .tb-btn, .taskbar-btn, [role='button']");
      if (!btn) return;

      // Kiểm tra xem nút vừa bấm có nằm ở đầu thanh Taskbar (nút Logo Windows) không
      const taskbar = btn.closest(".w11-taskbar, #w11-taskbar, .taskbar, footer");
      if (!taskbar) return;

      const allBtns = Array.from(taskbar.querySelectorAll("button, .tb-btn, .taskbar-btn"));
      const isStartLogo =
        allBtns[0] === btn ||
        btn.id.toLowerCase().includes("start") ||
        (btn.title && btn.title.toLowerCase().includes("start")) ||
        (btn.getAttribute("aria-label") || "").toLowerCase().includes("start");

      if (isStartLogo) {
        // Ẩn ngay mọi khung Task View đang nhảy nhầm ra màn hình
        document.querySelectorAll("[class*='taskview'], [class*='task-view'], [id*='taskview'], [id*='task-view']").forEach((tv) => {
          tv.hidden = true;
          tv.style.display = "none";
        });

        // Đảm bảo Start Menu (#w11-start-menu) được bật lên đúng chuẩn
        const startMenu = document.getElementById("w11-start-menu");
        if (startMenu) {
          startMenu.hidden = false;
          startMenu.style.display = "";
        }
      }
    },
    true
  );

})();
