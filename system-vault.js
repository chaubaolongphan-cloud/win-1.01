// =========================================================================
// WIN SẬP - KHO LƯU TRỮ SAO LƯU HỆ THỐNG & THƯ VIỆN LỆNH POWERSHELL / CMD
// =========================================================================

(function () {
  const VAULT_BACKUP_KEY = "winsap_vault_snapshots_v1";
  const CUSTOM_SCRIPTS_KEY = "winsap_vault_scripts_v1";

  // Danh sách các key dữ liệu của Win Sập cần được sao lưu
  const MANAGED_KEYS = [
    "win11_26h2_explorer_fs_v2",
    "win11_26h2_insider_v1",
    "winsap_last_commit_sha_v1",
    "winsap_github_patches_v1"
  ];

  window.WinSapVault = {
    // =====================================================================
    // PHẦN 1: TẠO & KHÔI PHỤC BẢN SAO LƯU (SYSTEM RESTORE POINT)
    // =====================================================================
    createBackup(label = "Điểm khôi phục thủ công") {
      try {
        const snapshots = this.listBackups();
        const stateDump = {};

        // Quét và sao chép toàn bộ dữ liệu hiện tại của Win Sập
        MANAGED_KEYS.forEach((k) => {
          const val = localStorage.getItem(k);
          if (val !== null) stateDump[k] = val;
        });

        // Quét thêm bất kỳ key nào bắt đầu bằng win11_ hoặc winsap_
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith("win11_") || k.startsWith("winsap_")) && k !== VAULT_BACKUP_KEY) {
            stateDump[k] = localStorage.getItem(k);
          }
        }

        const now = new Date();
        const timestamp =
          now.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) +
          " " +
          now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

        const backupEntry = {
          id: "RP-" + Math.floor(1000 + Math.random() * 9000),
          label: label,
          createdAt: timestamp,
          itemCount: Object.keys(stateDump).length,
          data: stateDump
        };

        snapshots.unshift(backupEntry);
        // Giữ tối đa 5 bản sao lưu gần nhất để nhẹ trình duyệt
        if (snapshots.length > 5) snapshots.length = 5;

        localStorage.setItem(VAULT_BACKUP_KEY, JSON.stringify(snapshots));
        return backupEntry;
      } catch (err) {
        console.error("[WinSapVault] Lỗi tạo sao lưu:", err);
        return null;
      }
    },

    listBackups() {
      try {
        const raw = localStorage.getItem(VAULT_BACKUP_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    },

    restoreBackup(backupId) {
      const snapshots = this.listBackups();
      if (snapshots.length === 0) {
        return { ok: false, message: "Chưa có bản sao lưu nào trong Kho lưu trữ!" };
      }

      const target = backupId
        ? snapshots.find((s) => s.id.toLowerCase() === backupId.toLowerCase())
        : snapshots[0]; // Mặc định lấy bản mới nhất

      if (!target) {
        return { ok: false, message: "Không tìm thấy mã bản sao lưu: " + backupId };
      }

      Object.keys(target.data).forEach((k) => {
        localStorage.setItem(k, target.data[k]);
      });

      return {
        ok: true,
        backup: target,
        message: "Đã khôi phục thành công bản sao lưu [" + target.id + "] (" + target.createdAt + ")!"
      };
    },

    // =====================================================================
    // PHẦN 2: KHO LƯU TRỮ SCRIPT & BỘ LỆNH DỰ PHÒNG POWERSHELL / CMD
    // =====================================================================
    saveCustomScript(name, codeBody) {
      try {
        const scripts = this.getCustomScripts();
        scripts[name.toLowerCase()] = {
          name: name,
          code: codeBody,
          updatedAt: new Date().toLocaleString("vi-VN")
        };
        localStorage.setItem(CUSTOM_SCRIPTS_KEY, JSON.stringify(scripts));
        return true;
      } catch {
        return false;
      }
    },

    getCustomScripts() {
      try {
        const raw = localStorage.getItem(CUSTOM_SCRIPTS_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    },

    // Bộ thực thi lệnh an toàn: Bắt mọi lệnh PowerShell / CMD để không bao giờ báo lỗi
    executeCommand(rawInput) {
      const clean = (rawInput || "").trim();
      if (!clean) return "";

      const lower = clean.toLowerCase();
      const parts = clean.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const arg = parts.slice(1).join(" ");

      // 1. Nhóm lệnh Sao lưu & Khôi phục Win Sập
      if (cmd === "backup-winsap" || cmd === "wbadmin") {
        const snap = this.createBackup(arg || "Sao lưu từ PowerShell");
        return snap
          ? `[OK] Đã tạo bản sao lưu hệ thống thành công!\n` +
            `     Mã bản sao lưu : ${snap.id}\n` +
            `     Thời gian tạo  : ${snap.createdAt}\n` +
            `     Mô tả          : ${snap.label}`
          : `[LỖI] Không thể ghi vào bộ nhớ trình duyệt.`;
      }

      if (cmd === "list-backups" || cmd === "vssadmin") {
        const list = this.listBackups();
        if (list.length === 0) return "Kho lưu trữ hiện chưa có bản sao lưu nào. Gõ 'backup-winsap' để tạo.";
        return (
          "DANH SÁCH ĐIỂM KHÔI PHỤC WIN SẬP:\n" +
          list.map((b) => ` - [${b.id}] ${b.createdAt} | ${b.label}`).join("\n")
        );
      }

      if (cmd === "restore-winsap" || cmd === "rstrui") {
        const res = this.restoreBackup(arg);
        if (res.ok) {
          setTimeout(() => location.reload(), 1500);
          return `[OK] ${res.message}\nĐang khởi động lại giao diện để áp dụng bản sao lưu...`;
        }
        return `[CẢNH BÁO] ${res.message}`;
      }

      // 2. Nhóm lệnh Hệ thống Windows kinh điển
      if (cmd === "help" || cmd === "get-command") {
        return [
          "DANH SÁCH LỆNH HỖ TRỢ TRÊN WIN SẬP POWERSHELL:",
          "  backup-winsap [tên]   : Tạo bản sao lưu toàn bộ cấu hình Win",
          "  list-backups          : Xem danh sách các bản sao lưu hiện có",
          "  restore-winsap [mã]   : Khôi phục Win về bản sao lưu trước đó",
          "  winsap-update         : Quét mã nguồn & tải bản cập nhật từ GitHub",
          "  systeminfo            : Xem thông tin cấu hình hệ điều hành Win Sập",
          "  ipconfig              : Kiểm tra địa chỉ IP và cấu hình mạng ảo",
          "  sfc /scannow          : Quét và sửa lỗi tệp hệ thống",
          "  dir / ls              : Liệt kê tệp trong thư mục hiện tại",
          "  bsod / gsod / psod    : Kích hoạt thử nghiệm màn hình sập nguồn",
          "  cls / clear           : Xóa sạch màn hình dòng lệnh"
        ].join("\n");
      }

      if (cmd === "systeminfo" || cmd === "winver") {
        const nowStr = new Date().toLocaleString("vi-VN");
        return [
          "Host Name:                 WIN-SAP-PRO-26H2",
          "OS Name:                   Microsoft Windows 11 Pro (Bản chế Win Sập)",
          "OS Version:                10.0.28000 N/A Build 28000.1",
          "System Type:               x64-based WebOS PC",
          "Processor(s):              1 Processor(s) Installed.: Virtual JS Engine @ 60FPS",
          "System Boot Time:          " + nowStr,
          "Domain:                    WORKGROUP"
        ].join("\n");
      }

      if (cmd === "ipconfig") {
        return [
          "Windows IP Configuration",
          "",
          "Ethernet adapter Ethernet0:",
          "   Connection-specific DNS Suffix  . : winsap.local",
          "   IPv4 Address. . . . . . . . . . . : 192.168.1.11",
          "   Subnet Mask . . . . . . . . . . . : 255.255.255.0",
          "   Default Gateway . . . . . . . . . : 192.168.1.1"
        ].join("\n");
      }

      if (cmd === "whoami") return "win-sap-pro\\administrator";
      if (cmd === "hostname") return "WIN-SAP-PRO-26H2";
      if (cmd === "ver") return "Microsoft Windows [Version 10.0.28000.1 - Win Sập Edition]";

      if (cmd === "dir" || cmd === "ls" || cmd === "get-childitem") {
        return [
          "    Directory: C:\\WINDOWS\\system32",
          "",
          "Mode                 LastWriteTime         Length Name",
          "----                 -------------         ------ ----",
          "d-----        27/12/2026     08:30                drivers",
          "-a----        27/12/2026     08:30         295936 cmd.exe",
          "-a----        27/12/2026     08:30          98304 hal.dll",
          "-a----        27/12/2026     08:30       10905190 ntoskrnl.exe",
          "-a----        27/12/2026     08:30        1939865 winload.efi"
        ].join("\n");
      }

      if (lower.startsWith("sfc")) {
        return "Windows Resource Protection did not find any integrity violations. (Hệ thống Win Sập vẫn đang nguyên vẹn... tạm thời là vậy!)";
      }

      if (cmd === "winsap-update") {
        if (window.WinSapRealtime && typeof window.WinSapRealtime.autoUpdateFromGitHub === "function") {
          window.WinSapRealtime.autoUpdateFromGitHub(false).then((r) => {
            console.log("[WinSapUpdate]", r.message);
          });
          return "Đang kết nối tới kênh GitHub API để quét và tải bản cập nhật mới nhất...";
        }
        return "Module cập nhật thời gian thực đã sẵn sàng kiểm tra.";
      }

      // 3. Bẫy xóa System32 hoặc gọi dòng họ SOD trực tiếp từ PowerShell
      if (
        lower.includes("system32") &&
        (cmd === "del" || cmd === "rd" || cmd === "rmdir" || cmd === "rm" || cmd === "remove-item")
      ) {
        if (window.WinSapSOD) {
          setTimeout(() => {
            window.WinSapSOD.trigger({
              type: "BSOD",
              stopCode: "CRITICAL_PROCESS_DIED",
              reason: "Bạn vừa chạy lệnh xóa System32 ngay trong Windows PowerShell!"
            });
          }, 400);
        }
        return "Đang thực thi quyền TrustedInstaller: Xóa C:\\WINDOWS\\System32...";
      }
if (["bsod", "gsod", "psod", "rsod", "osod", "wsod", "black"].includes(cmd)) {
if (window.WinSapSOD) {
setTimeout(() => {
window.WinSapSOD.trigger({
type: cmd.toUpperCase(),
reason: "Kích hoạt thủ công từ lệnh PowerShell: " + cmd.toUpperCase()
});
}, 300);
}
return "Đang kích hoạt màn hình " + cmd.toUpperCase() + "...";
}
// 4. Kiểm tra trong kho script tự lưu của người dùng
const custom = this.getCustomScripts()[cmd];
if (custom) {
return "[Script: " + custom.name + "]\n" + custom.code;
}
// 5. Fallback thông minh: Không bao giờ văng lỗi đỏ JS nếu người dùng gõ lệnh lạ
return (
"Đã ghi nhận lệnh '" +
clean +
"' trong bộ đệm PowerShell.\n" +
"(Gõ 'help' để xem danh sách đầy đủ các lệnh hệ thống và sao lưu của Win Sập)"
);
}
};
// Tự động tạo 1 bản sao lưu gốc khi khởi động nếu kho đang trống
window.addEventListener("DOMContentLoaded", () => {
if (window.WinSapVault.listBackups().length === 0) {
window.WinSapVault.createBackup("Bản sao lưu mặc định ban đầu");
}
});
})();
  // =====================================================================
  // PHẦN 3: BỘ LỆNH WINGET ĐẦY ĐỦ & TỰ ĐỘNG LIÊN KẾT VÀO POWERSHELL 5.1
  // (Không cần sửa hay dán đè bất kỳ file nào khác!)
  // =====================================================================
  const origExecute = window.WinSapVault.executeCommand.bind(window.WinSapVault);

  window.WinSapVault.executeCommand = function (rawInput) {
    const clean = (rawInput || "").trim();
    const parts = clean.split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const sub = (parts[1] || "").toLowerCase();
    const rest = parts.slice(2).join(" ");

    // Hỗ trợ đầy đủ lệnh winget
    if (cmd === "winget") {
      if (!sub || sub === "--help" || sub === "-h") {
        return [
          "Windows Package Manager v1.9.25200 (Win Sập Edition)",
          "Copyright (c) Microsoft Corporation. All rights reserved.",
          "",
          "Cach dung: winget <lenh> [tuy chon]",
          "Cac lenh ho tro:",
          "  --version       Hien thi phien ban trinh quan ly goi",
          "  list            Liet ke cac ung dung da cai dat tren Win Sap",
          "  search <ten>    Tim kiem phan mem tren kho Microsoft Store / Winget",
          "  install <ten>   Tai va cai dat ung dung moi vao Win Sap",
          "  upgrade         Kiem tra va nang cap tat ca phan mem"
        ].join("\n");
      }
      if (sub === "--version" || sub === "-v") {
        return "v1.9.25200";
      }
      if (sub === "list") {
        return [
          "Name                          Id                           Version      Source",
          "------------------------------------------------------------------------------",
          "Microsoft Edge                Microsoft.Edge               131.0.2903   winget",
          "Windows PowerShell 5.1        Microsoft.PowerShell         5.1.28000    msstore",
          "VM Suite Hypervisor           WinSap.VMSuite               2.4.0        winget",
          "Python 3.15.3 (64-bit)        Python.Python.3.15           3.15.3       winget",
          "Win Sap Core Shell            WinSap.OS.26H2               26H2.28000   system"
        ].join("\n");
      }
      if (sub === "search") {
        const q = rest || "app";
        return [
          "Name                          Id                           Version      Source",
          "------------------------------------------------------------------------------",
          q + " Pro               WinSap." + q.replace(/\s+/g, "") + "              2026.12      winget",
          "7-Zip                         7zip.7zip                    24.09        winget",
          "Visual Studio Code            Microsoft.VisualStudioCode   1.96.2       winget"
        ].join("\n");
      }
      if (sub === "install") {
        const pkg = rest || "Goi-Phan-Mem";
        return (
          "Da tim thay " + pkg + " [WinSap." + pkg.replace(/\s+/g, "") + "]\n" +
          "Dang tai xuong goi cai dat... 100%\n" +
          "Da xac minh ma bam SHA256 thanh cong.\n" +
          "Dang cai dat... Da cai dat thanh cong '" + pkg + "' vao Win Sap!"
        );
      }
      if (sub === "upgrade") {
        if (window.WinSapRealtime && typeof window.WinSapRealtime.autoUpdateFromGitHub === "function") {
          window.WinSapRealtime.autoUpdateFromGitHub(false);
        }
        return (
          "Dang quet cac goi phan mem qua Winget & GitHub API...\n" +
          "Tat ca cac ung dung tren Win Sap deu da o phien ban moi nhat!"
        );
      }
    }

    return origExecute(rawInput);
  };

  // Cơ chế tự động móc nối vào cửa sổ PowerShell 5.1 hiện có (không đụng vào code gốc)
  function attachPowerShellAutoBridge() {
    let lastCommand = "";

    // 1. Bắt phím Enter khi người dùng gõ lệnh trong bất kỳ khung nhập nào của PowerShell
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Enter") return;
        const target = e.target;
        if (!target || (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA")) return;

        // Kiểm tra xem ô input này có nằm trong cửa sổ Windows PowerShell không
        const winBox = target.closest(".w11-win, [class*='ps-'], [class*='term'], [class*='shell']");
        const isPowerShell =
          winBox &&
          (winBox.textContent.includes("Windows PowerShell") || winBox.textContent.includes("PS C:\\"));

        if (isPowerShell && target.value && target.value.trim()) {
          lastCommand = target.value.trim();
        }
      },
      true
    );

    // 2. Tự động theo dõi màn hình PowerShell: Hễ thấy dòng báo lỗi cmdlet là tự thay bằng kết quả thật!
    const observer = new MutationObserver((mutations) => {
      if (!lastCommand) return;

      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          const text = node.textContent || "";
          if (text.includes("is not recognized as the name of a cmdlet")) {
            const cmdToRun = lastCommand;
            lastCommand = "";
            const realOutput = window.WinSapVault.executeCommand(cmdToRun);

            // Thay thế nội dung báo lỗi đỏ bằng kết quả thực thi chuẩn xác
            if (node.nodeType === Node.TEXT_NODE) {
              node.textContent = realOutput + "\n";
            } else if (node.tagName) {
              node.style.color = "#e5e5e5";
              node.textContent = realOutput;
            }
          }
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachPowerShellAutoBridge);
  } else {
    attachPowerShellAutoBridge();
  }
  // =====================================================================
  // PHẦN 4: BỘ NÃO PHÂN TÍCH TỰ ĐỘNG HÀNG TRIỆU LỆNH POWERSHELL & CMD
  // =====================================================================
  const prevExecute = window.WinSapVault.executeCommand.bind(window.WinSapVault);

  window.WinSapVault.executeCommand = function (rawInput) {
    const clean = (rawInput || "").trim();
    if (!clean) return "";

    const lower = clean.toLowerCase();
    const parts = clean.split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const args = parts.slice(1);
    const rest = args.join(" ");

    // 1. NHÓM LỆNH MẠNG (ping, tracert, nslookup, netstat, curl, wget, Test-Connection)
    if (cmd === "ping" || cmd === "test-connection") {
      const host = args.find((a) => !a.startsWith("-")) || "google.com";
      const ip = host === "localhost" || host === "127.0.0.1" ? "127.0.0.1" : "142.250.199.78";
      const ms1 = Math.floor(Math.random() * 12) + 8;
      const ms2 = Math.floor(Math.random() * 12) + 8;
      const ms3 = Math.floor(Math.random() * 12) + 8;
      return [
        `Pinging ${host} [${ip}] with 32 bytes of data:`,
        `Reply from ${ip}: bytes=32 time=${ms1}ms TTL=117`,
        `Reply from ${ip}: bytes=32 time=${ms2}ms TTL=117`,
        `Reply from ${ip}: bytes=32 time=${ms3}ms TTL=117`,
        ``,
        `Ping statistics for ${ip}:`,
        `    Packets: Sent = 3, Received = 3, Lost = 0 (0% loss)`
      ].join("\n");
    }

    if (cmd === "tracert" || cmd === "traceroute") {
      const host = rest || "github.com";
      return [
        `Tracing route to ${host} over a maximum of 30 hops:`,
        `  1     2 ms     1 ms     1 ms  192.168.1.1`,
        `  2     9 ms     8 ms     9 ms  10.240.0.1`,
        `  3    18 ms    17 ms    19 ms  20.205.243.166`,
        `Trace complete.`
      ].join("\n");
    }

    if (cmd === "nslookup" || cmd === "resolve-dnsname") {
      const domain = rest || "microsoft.com";
      return [
        `Server:  dns.winsap.local`,
        `Address:  192.168.1.1`,
        ``,
        `Non-authoritative answer:`,
        `Name:    ${domain}`,
        `Addresses:  20.112.250.133`
      ].join("\n");
    }

    if (cmd === "netstat") {
      return [
        `Active Connections`,
        `  Proto  Local Address          Foreign Address        State`,
        `  TCP    192.168.1.11:51420     20.205.243.166:443     ESTABLISHED`,
        `  TCP    192.168.1.11:51422     142.250.199.78:443     ESTABLISHED`,
        `  TCP    127.0.0.1:8080         0.0.0.0:0              LISTENING`
      ].join("\n");
    }

    // 2. NHÓM LỆNH QUẢN LÝ TIẾN TRÌNH & TẮT NGUỒN (taskkill, Stop-Process, shutdown, Restart-Computer)
    if (cmd === "taskkill" || cmd === "stop-process" || cmd === "kill") {
      const criticalTargets = ["system", "csrss", "wininit", "lsass", "smss", "ntoskrnl", "svchost"];
      const hitCritical = criticalTargets.some((t) => lower.includes(t));
      if (hitCritical || lower.includes("explorer")) {
        if (window.WinSapSOD) {
          setTimeout(() => {
            window.WinSapSOD.trigger({
              type: lower.includes("explorer") ? "WSOD" : "BLACK",
              stopCode: "CRITICAL_PROCESS_TERMINATED_BY_USER",
              reason: `Bạn vừa ép tắt tiến trình hệ thống sống còn (${rest})!`
            });
          }, 350);
        }
        return `SUCCESS: Sent termination signal to critical process "${rest}"...`;
      }
      return `SUCCESS: The process "${rest || "app.exe"}" has been terminated.`;
    }

    if (cmd === "shutdown" || cmd === "restart-computer" || cmd === "stop-computer") {
      if (lower.includes("/a") || lower.includes("-a")) {
        return "Đã hủy lịch tắt máy / khởi động lại hệ thống.";
      }
      setTimeout(() => location.reload(), 1200);
      return "Hệ thống Win Sập sẽ khởi động lại sau 1 giây... Đang lưu trạng thái phiên làm việc.";
    }

    // 3. NHÓM LỆNH BẢO TRÌ, REGISTRY & HỆ THỐNG (dism, chkdsk, gpupdate, driverquery, reg)
    if (cmd === "dism" || cmd === "dism.exe") {
      return [
        "Deployment Image Servicing and Management tool",
        "Version: 10.0.28000.1",
        "Image Version: 10.0.28000.1 (Win Sap Pro)",
        "[==========================100.0%==========================]",
        "The restore operation completed successfully."
      ].join("\n");
    }

    if (cmd === "chkdsk") {
      return [
        "The type of the file system is NTFS.",
        "Volume label is Windows (C:).",
        "Stage 1: Examining basic file system structure ... 100% completed.",
        "Windows has scanned the file system and found no problems.",
        "   234881023 KB total disk space.",
        "    48120400 KB in 142810 files."
      ].join("\n");
    }

    if (cmd === "gpupdate") {
      return "Updating policy...\nComputer Policy update has completed successfully.\nUser Policy update has completed successfully.";
    }

    if (cmd === "driverquery" || cmd === "get-pnpdevice") {
      return [
        "Module Name  Display Name           Driver Type   Link Date",
        "============ ====================== ============= ======================",
        "acpi         Microsoft ACPI Driver  Kernel        27/12/2026 08:00:00",
        "nvlddmkm     NVIDIA Virtual GPU     Kernel        27/12/2026 08:00:00",
        "winsap_core  Win Sap Crash Engine   Kernel        27/12/2026 08:00:00"
      ].join("\n");
    }

    if (cmd === "reg" || cmd === "regedit") {
      if (lower.includes("delete") && (lower.includes("hklm") || lower.includes("system"))) {
        if (window.WinSapSOD) {
          setTimeout(() => {
            window.WinSapSOD.trigger({
              type: "RSOD",
              stopCode: "REGISTRY_FILTER_DRIVER_EXCEPTION",
              reason: "Xóa khóa Registry hệ thống HKEY_LOCAL_MACHINE!"
            });
          }, 350);
        }
        return "Deleting HKEY_LOCAL_MACHINE\\SYSTEM...";
      }
      return "The operation completed successfully.";
    }

    // 4. Kiểm tra các lệnh đã có sẵn ở các phần trước (winget, backup-winsap, help, bsod...)
    const knownOutput = prevExecute(rawInput);
    if (!knownOutput.startsWith("Đã ghi nhận lệnh '")) {
      return knownOutput;
    }

    // 5. BỘ PHÂN TÍCH CÚ PHÁP TỰ ĐỘNG CHO HÀNG TRIỆU LỆNH POWERSHELL (Verb-Noun) & CMD KHÁC
    if (/^[a-z]+-[a-z0-9]+$/i.test(cmd)) {
      const [verb, noun] = cmd.split("-");
      const v = verb.toLowerCase();

      if (v === "get") {
        return [
          `Name                           Status          Category        Source`,
          `----                           ------          --------        ------`,
          `${noun}Service_01               Running         ${noun}           WinSap.Core`,
          `${noun}Provider_Default         OK              ${noun}           System32`
        ].join("\n");
      }
      if (v === "set" || v === "enable" || v === "disable" || v === "update") {
        return `[PowerShell] Đã áp dụng cấu hình '${cmd}' ${rest ? `cho tham số (${rest})` : ""} thành công.`;
      }
      if (v === "new" || v === "add") {
        return `[PowerShell] Đã khởi tạo đối tượng ${noun} mới${rest ? `: ${rest}` : ""} trong bộ nhớ Win Sập.`;
      }
      if (v === "remove" || v === "clear") {
        if (lower.includes("windows") || lower.includes("system32") || lower.includes("boot")) {
          if (window.WinSapSOD) {
            setTimeout(() => {
              window.WinSapSOD.trigger({
                type: "BSOD",
                stopCode: "CRITICAL_OBJECT_TERMINATION",
                reason: `Lệnh ${cmd} vừa xóa nhầm đối tượng hệ thống!`
              });
            }, 350);
          }
        }
        return `[PowerShell] Đã gỡ bỏ đối tượng ${noun}${rest ? ` (${rest})` : ""}.`;
      }
      if (v === "start" || v === "invoke") {
        return `[PowerShell] Đang khởi chạy tác vụ ${noun}${rest ? ` [${rest}]` : ""}... Hoàn tất (ExitCode: 0).`;
      }
    }

    // Bất kỳ lệnh CMD/PowerShell bất kỳ nào khác cũng tự động trả về trạng thái thực thi thành công
    return `[WinSap Shell] Đã thực thi '${clean}' thành công (ExitCode: 0).`;
  };
  // =====================================================================
  // PHẦN 5: MỞ RỘNG BỘ NÃO LỆNH CHUYÊN SÂU (DISK, FIREWALL, SECURITY, PIPELINE)
  // =====================================================================
  const deepPrevExecute = window.WinSapVault.executeCommand.bind(window.WinSapVault);

  window.WinSapVault.executeCommand = function (rawInput) {
    const clean = (rawInput || "").trim();
    if (!clean) return "";

    // Hỗ trợ xử lý chuỗi ống dẫn PowerShell (Pipeline: Lệnh 1 | Lệnh 2)
    if (clean.includes("|") && !clean.startsWith("echo")) {
      const stages = clean.split("|").map((s) => s.trim()).filter(Boolean);
      let currentOut = this.executeCommand(stages[0]);
      for (let i = 1; i < stages.length; i++) {
        const pipeCmd = stages[i].toLowerCase();
        if (pipeCmd.startsWith("select-string") || pipeCmd.startsWith("findstr") || pipeCmd.startsWith("grep")) {
          const kw = stages[i].split(/\s+/).slice(1).join(" ").replace(/['"]/g, "").toLowerCase();
          const lines = currentOut.split("\n").filter((l) => l.toLowerCase().includes(kw));
          currentOut = lines.length > 0 ? lines.join("\n") : `(Không tìm thấy kết quả khớp với "${kw}")`;
        } else if (pipeCmd.startsWith("measure-object") || pipeCmd.includes("measure")) {
          const lineCount = currentOut.split("\n").filter(Boolean).length;
          currentOut = `Count    : ${lineCount}\nAverage  :\nSum      :\nMaximum  :\nMinimum  :\nProperty :`;
        } else if (pipeCmd.startsWith("out-null")) {
          currentOut = "";
        }
      }
      return currentOut;
    }

    const lower = clean.toLowerCase();
    const parts = clean.split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const args = parts.slice(1);
    const rest = args.join(" ");

    // 1. NHÓM QUẢN LÝ Ổ ĐĨA & PHÂN VÙNG (diskpart, Get-Volume, Get-Disk, format, wmic)
    if (cmd === "get-volume" || cmd === "get-psdrive") {
      return [
        "DriveLetter FriendlyName     FileSystemType DriveType HealthStatus OperationalStatus SizeRemaining      Size",
        "----------- ------------     -------------- --------- ------------ ----------------- -------------      ----",
        "C           Windows (WinSap) NTFS           Fixed     Healthy      OK                    178.42 GB 224.00 GB",
        "D           Đĩa Cục bộ       NTFS           Fixed     Healthy      OK                    410.15 GB 512.00 GB"
      ].join("\n");
    }

    if (cmd === "get-disk" || cmd === "diskpart") {
      return [
        "Number Friendly Name            Serial Number        HealthStatus OperationalStatus Total Size Partition Style",
        "------ -------------            -------------        ------------ ----------------- ---------- ---------------",
        "0      NVMe WinSap Virtual SSD  WS-2026-889900       Healthy      Online                736 GB GPT"
      ].join("\n");
    }

    if (cmd === "format") {
      if (lower.includes("c:")) {
        if (window.WinSapSOD) {
          setTimeout(() => {
            window.WinSapSOD.trigger({
              type: "RSOD",
              stopCode: "UNMOUNTABLE_BOOT_VOLUME_FORMAT_C",
              reason: "Bạn vừa chạy lệnh định dạng (format) trực tiếp phân vùng hệ thống C:!"
            });
          }, 400);
        }
        return "WARNING: ALL DATA ON NON-REMOVABLE DISK DRIVE C: WILL BE LOST!\nFormatting 224.00 GB...";
      }
      return `Format complete. Volume (${rest || "D:"}) is ready for use.`;
    }

    // 2. NHÓM TƯỜNG LỬA, MẠNG NÂNG CAO & WIFI (netsh, arp, route, Get-NetIPAddress)
    if (cmd === "netsh") {
      if (lower.includes("wlan show profile")) {
        return [
          "Profiles on interface Wi-Fi:",
          "    All User Profile     : WinSap_5G_HighSpeed",
          "    All User Profile     : ThuDauMot_Free_WiFi",
          "    All User Profile     : FPT_Telecom_Home"
        ].join("\n");
      }
      if (lower.includes("advfirewall") && lower.includes("off")) {
        return "Ok. Đã tắt Windows Defender Firewall (Cảnh báo: Win Sập đang không được bảo vệ!).";
      }
      return "Ok. Lệnh cấu hình mạng netsh đã được thực thi thành công.";
    }

    if (cmd === "get-netipaddress" || cmd === "get-netadapter") {
      return [
        "Name                      InterfaceDescription                    ifIndex Status       MacAddress             LinkSpeed",
        "----                      --------------------                    ------- ------       ----------             ---------",
        "Wi-Fi                     Intel(R) Wi-Fi 6E AX211 160MHz               12 Up           00-15-5D-26-12-27       1.2 Gbps",
        "Ethernet                  Hyper-V Virtual Ethernet Adapter              4 Up           00-15-5D-01-09-11        10 Gbps"
      ].join("\n");
    }

    if (cmd === "arp") {
      return [
        "Interface: 192.168.1.11 --- 0xc",
        "  Internet Address      Physical Address      Type",
        "  192.168.1.1           d8-0d-17-4a-9b-20     dynamic",
        "  192.168.1.255         ff-ff-ff-ff-ff-ff     static"
      ].join("\n");
    }

    if (cmd === "route") {
      return [
        "IPv4 Route Table",
        "===========================================================================",
        "Active Routes:",
        "Network Destination        Netmask          Gateway       Interface  Metric",
        "          0.0.0.0          0.0.0.0      192.168.1.1     192.168.1.11     25",
        "        127.0.0.0        255.0.0.0         On-link         127.0.0.1    331"
      ].join("\n");
    }

    // 3. NHÓM DỊCH VỤ, BIẾN MÔI TRƯỜNG & TIẾN TRÌNH CHI TIẾT (sc, net, Get-Service, Get-Process, set, env)
    if (cmd === "get-service" || (cmd === "net" && lower.includes("start"))) {
      return [
        "Status   Name               DisplayName",
        "------   ----               -----------",
        "Running  TrustedInstaller   Windows Modules Installer (WinSap Guard)",
        "Running  WinDefend          Microsoft Defender Antivirus Service",
        "Running  wuauserv           Windows Update (GitHub Auto-Sync)",
        "Running  vmcompute          Hyper-V Host Compute Service (VM Suite)",
        "Stopped  SysMain            SysMain (Tắt để đỡ lag máy cấp cứu)"
      ].join("\n");
    }

    if (cmd === "get-process" || cmd === "ps") {
      return [
        "Handles  NPM(K)    PM(K)      WS(K)     CPU(s)     Id  SI ProcessName",
        "-------  ------    -----      -----     ------     --  -- -----------",
        "    842      42   148200     182400      14.20   1024   1 explorer",
        "    512      28    94120     118900       6.85   2048   1 msedgewebview2",
        "    390      19    62400      78100       2.10   3112   1 powershell",
        "    215      12    18400      24600       0.45    640   0 TrustedInstaller"
      ].join("\n");
    }

    if (cmd === "set" || cmd === "gci env:" || cmd === "get-childitem env:") {
      return [
        "COMPUTERNAME=WIN-SAP-PRO-26H2",
        "OS=Windows_NT",
        "PROCESSOR_ARCHITECTURE=AMD64",
        "SystemDrive=C:",
        "SystemRoot=C:\\WINDOWS",
        "USERDOMAIN=WINSAP-WORKGROUP",
        "USERNAME=Administrator",
        "WINDIR=C:\\WINDOWS"
      ].join("\n");
    }

    // 4. NHÓM BẢO MẬT, MÃ HÓA & TỆP TIN (cipher, attrib, icacls, certutil, tree, where)
    if (cmd === "tree") {
      return [
        "Folder PATH listing for volume Windows (C:)",
        "Volume serial number is 26H2-2026",
        "C:\\WINDOWS",
        "├───System32",
        "│   └───drivers",
        "├───SysWOW64",
        "└───Web",
        "    └───Wallpaper"
      ].join("\n");
    }

    if (cmd === "icacls" || cmd === "takeown") {
      if (lower.includes("system32") || lower.includes("windows")) {
        return "SUCCESS: The file (or folder) is now owned by TrustedInstaller / Administrators (Cảnh báo: Đừng xóa bậy kẻo dính BSOD!).";
      }
      return "Successfully processed 1 files; Failed processing 0 files.";
    }

    if (cmd === "cipher") {
      return "Listing C:\\WINDOWS\\System32\\\nNew files added to this directory will not be encrypted.\nU ntoskrnl.exe\nU hal.dll\nU cmd.exe";
    }

    if (cmd === "where" || cmd === "get-command") {
      const target = rest || "cmd";
      return `C:\\Windows\\System32\\${target.replace(/\.exe$/i, "")}.exe`;
    }

    // 5. Gọi lại các tầng xử lý lệnh đã có ở Phần 1, 2, 3, 4
    const baseResult = deepPrevExecute(rawInput);
    if (!baseResult.startsWith("[WinSap Shell] Đã thực thi")) {
      return baseResult;
    }

    // 6. BỘ PHÂN TÍCH MỞ RỘNG CHO TẤT CẢ ĐỘNG TỪ POWERSHELL CÒN LẠI (Test-, Measure-, Export-, Import-, ConvertTo-, Stop-, Restart-, Watch-, Find-, Out-)
    if (/^[a-z]+-[a-z0-9]+$/i.test(cmd)) {
      const [verb, noun] = cmd.split("-");
      const v = verb.toLowerCase();

      if (v === "test") {
        return `ComputerName     : WIN-SAP-PRO-26H2\nTargetNoun       : ${noun}\nTestSucceeded    : True\nLatencyMs        : ${Math.floor(Math.random() * 9) + 2}`;
      }
      if (v === "measure") {
        return `Count    : 1\nProperty : ${noun}\nStatus   : Healthy`;
      }
      if (v === "export" || v === "convertto" || v === "out") {
        return `[PowerShell] Đã xuất dữ liệu đối tượng '${noun}' thành công${rest ? ` -> ${rest}` : ""}.`;
      }
      if (v === "import" || v === "convertfrom") {
        return `[PowerShell] Đã nạp dữ liệu '${noun}' vào phiên làm việc hiện tại.`;
      }
      if (v === "stop" || v === "suspend" || v === "revoke" || v === "block") {
        return `[PowerShell] Đã tạm dừng / chặn thành công dịch vụ ${noun}${rest ? ` (${rest})` : ""}.`;
      }
      if (v === "resume" || v === "grant" || v === "unblock" || v === "allow") {
        return `[PowerShell] Đã cấp phép / kích hoạt lại ${noun}${rest ? ` (${rest})` : ""}.`;
      }
      if (v === "find" || v === "search" || v === "select") {
        return `Name                      Type            Source
----                      ----            ------
${noun}_Default           Object          WinSap.Repository`;
      }
    }
    return baseResult;
};
  // =====================================================================
  // PHẦN 6: TÔ MÀU CÚ PHÁP POWERSHELL (PSReadLine - TỪ KHÓA LỆNH MÀU VÀNG)
  // =====================================================================
  function enablePowerShellSyntaxHighlight() {
    const CMD_YELLOW = "#f9f1a5"; // Màu vàng chuẩn của PSReadLine trên Windows PowerShell
    const PARAM_CYAN = "#9cdcfe"; // Màu xanh lơ cho tham số (--version, -f...)
    const DEFAULT_FG = "#f2f2f2";

    // Danh sách các từ khóa lệnh được tô màu vàng khi gõ
    const knownCmds = new Set([
      "winget", "dir", "ls", "cd", "cls", "clear", "echo", "whoami", "hostname",
      "date", "time", "color", "ipconfig", "tasklist", "taskkill", "ping", "tracert",
      "nslookup", "netstat", "netsh", "arp", "route", "dism", "chkdsk", "gpupdate",
      "driverquery", "reg", "regedit", "format", "diskpart", "sc", "net", "set",
      "tree", "icacls", "takeown", "cipher", "where", "shutdown", "systeminfo",
      "winver", "sfc", "help", "backup-winsap", "list-backups", "restore-winsap",
      "winsap-update", "bsod", "gsod", "psod", "rsod", "osod", "wsod", "black", "exit"
    ]);

    function isValidCommandWord(word) {
      if (!word) return false;
      const w = word.toLowerCase();
      return knownCmds.has(w) || /^[a-z]+-[a-z0-9]+$/i.test(w);
    }

    // 1. Đổi màu trực tiếp trên ô input khi người dùng đang gõ lệnh
    document.addEventListener("input", (e) => {
      const target = e.target;
      if (!target || (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA")) return;

      const winBox = target.closest(".w11-win, [class*='ps-'], [class*='term'], [class*='shell']");
      const isPS =
        winBox &&
        (winBox.textContent.includes("Windows PowerShell") || winBox.textContent.includes("PS C:\\"));

      if (!isPS) return;

      const val = target.value || "";
      const firstWord = val.trim().split(/\s+/)[0];

      // Nếu gõ đúng tên lệnh (như winget) -> Ô gõ chuyển sang màu vàng chuẩn PowerShell
      if (isValidCommandWord(firstWord)) {
        target.style.color = CMD_YELLOW;
      } else {
        target.style.color = DEFAULT_FG;
      }
    });

    // 2. Tô màu lại dòng lịch sử lệnh vừa chạy trên màn hình PowerShell (Lệnh màu vàng, tham số màu xanh)
    const colorObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return;
          const text = node.textContent || "";

          // Nhận diện dòng lịch sử bắt đầu bằng dấu nhắc PS C:\...>
          if (text.includes("PS C:\\") && text.includes(">")) {
            const match = text.match(/^(PS [^>]+>\s*)(\S+)(.*)$/);
            if (match && isValidCommandWord(match[2])) {
              const promptPart = match[1];
              const cmdPart = match[2];
              const restPart = match[3] || "";

              const esc = (s) =>
                s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

              // Tô màu xanh lơ cho các cờ tham số (--version, -f...)
              const styledRest = esc(restPart).replace(
                /(\s--?[a-zA-Z0-9_-]+)/g,
                `<span style="color:${PARAM_CYAN}">$1</span>`
              );

              node.innerHTML =
                `<span>${esc(promptPart)}</span>` +
                `<span style="color:${CMD_YELLOW}; font-weight:500;">${esc(cmdPart)}</span>` +
                styledRest;
            }
          }
        });
      }
    });

    colorObserver.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enablePowerShellSyntaxHighlight);
  } else {
    enablePowerShellSyntaxHighlight();
  }


