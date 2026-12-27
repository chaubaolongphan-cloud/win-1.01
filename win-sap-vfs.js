// =========================================================
// WIN SẬP - HỆ THỐNG Ổ C:, QUYỀN TRUSTEDINSTALLER & BSOD
// =========================================================

window.WinSapVFS = {
    // Cấu trúc cây thư mục ổ C: chuẩn Win Sập
    driveC: {
        "Windows": {
            type: "folder",
            owner: "TrustedInstaller",
            protected: true,
            children: {
                "System32": {
                    type: "folder",
                    owner: "TrustedInstaller",
                    protected: true,
                    critical: true, // Xóa cái này là sập ngay!
                    children: {
                        "cmd.exe": { type: "file", size: "289 KB", owner: "TrustedInstaller", critical: true },
                        "notepad.exe": { type: "file", size: "212 KB", owner: "TrustedInstaller", critical: true },
                        "taskmgr.exe": { type: "file", size: "840 KB", owner: "TrustedInstaller", critical: true },
                        "ntoskrnl.exe": { type: "file", size: "10.4 MB", owner: "TrustedInstaller", critical: true },
                        "hal.dll": { type: "file", size: "96 KB", owner: "TrustedInstaller", critical: true }
                    }
                },
                "explorer.exe": { type: "file", size: "4.6 MB", owner: "TrustedInstaller", critical: true }
            }
        },
        "Program Files": {
            type: "folder",
            owner: "TrustedInstaller",
            protected: true,
            children: {
                "Microsoft": { type: "folder", owner: "TrustedInstaller", children: {} },
                "VM Suite": { type: "folder", owner: "Administrator", children: {} }
            }
        },
        "Program Files (x86)": {
            type: "folder",
            owner: "TrustedInstaller",
            protected: true,
            children: {}
        },
        "Users": {
            type: "folder",
            owner: "System",
            protected: true,
            children: {
                "Admin": {
                    type: "folder",
                    owner: "Admin",
                    children: {
                        "Desktop": { type: "folder", owner: "Admin", children: {} },
                        "Documents": {
                            type: "folder",
                            owner: "Admin",
                            children: {
                                "Huong_Dan_Win_Sap.txt": { type: "file", size: "2 KB", owner: "Admin" }
                            }
                        },
                        "Downloads": { type: "folder", owner: "Admin", children: {} },
                        "Pictures": { type: "folder", owner: "Admin", children: {} }
                    }
                }
            }
        }
    },

    // Hàm kiểm tra và xử lý khi người dùng bấm XÓA một mục trong Explorer
    attemptDelete(itemName, itemData, onDeletedCallback) {
        // 1. Nếu là file/thư mục bình thường của User -> Xóa luôn
        if (!itemData.protected && !itemData.critical && itemData.owner !== "TrustedInstaller") {
            if (typeof onDeletedCallback === "function") onDeletedCallback();
            return;
        }

        // 2. Nếu có bảo vệ TrustedInstaller / Admin -> Hiện hộp thoại yêu cầu cấp quyền
        this.showTrustedInstallerPrompt(itemName, itemData, onDeletedCallback);
    },

    // Hộp thoại chuẩn chất Windows 11 đòi quyền TrustedInstaller
    showTrustedInstallerPrompt(itemName, itemData, onDeletedCallback) {
        const oldModal = document.getElementById("winsap-uac-modal");
        if (oldModal) oldModal.remove();

        const modal = document.createElement("div");
        modal.id = "winsap-uac-modal";
        modal.style.cssText = `
            position: fixed; inset: 0; background: rgba(0,0,0,0.55);
            backdrop-filter: blur(4px); z-index: 99998;
            display: flex; align-items: center; justify-content: center;
            font-family: 'Segoe UI', sans-serif; color: #fff;
        `;

        modal.innerHTML = `
            <div style="background: #202020; border: 1px solid #3c3c3c; border-radius: 8px; width: 440px; box-shadow: 0 20px 50px rgba(0,0,0,0.7); overflow: hidden;">
                <div style="background: #2b2b2b; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #333;">
                    <span style="font-size: 13px; font-weight: 600;">Folder Access Denied - Win Sập Security</span>
                    <button id="uac-close-btn" style="background:none; border:none; color:#aaa; cursor:pointer; font-size:16px;">✕</button>
                </div>
                <div style="padding: 20px; display: flex; gap: 16px; align-items: flex-start;">
                    <div style="font-size: 32px;">🛡️</div>
                    <div style="font-size: 13.5px; line-height: 1.5; color: #e0e0e0;">
                        <p style="margin: 0 0 10px 0;">Bạn cần quyền từ <b>${itemData.owner || 'TrustedInstaller'}</b> để thực hiện thay đổi đối với <b>"${itemName}"</b>.</p>
                        <p style="margin: 0; color: #ff9f43; font-size: 12.5px;">⚠️ Cảnh báo: Đây là thành phần cốt lõi của hệ thống. Cấp quyền và xóa có thể làm Win sập ngay lập tức!</p>
                    </div>
                </div>
                <div style="background: #191919; padding: 12px 20px; display: flex; justify-content: flex-end; gap: 10px;">
                    <button id="uac-grant-btn" style="background: #0078d4; color: #fff; border: none; padding: 7px 14px; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 13px;">
                        🛡️ Cấp quyền TrustedInstaller & Xóa
                    </button>
                    <button id="uac-cancel-btn" style="background: #333; color: #fff; border: 1px solid #444; padding: 7px 16px; border-radius: 4px; cursor: pointer; font-size: 13px;">
                        Hủy (Cancel)
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const closeModal = () => modal.remove();
        document.getElementById("uac-close-btn").onclick = closeModal;
        document.getElementById("uac-cancel-btn").onclick = closeModal;

        // Khi người dùng liều mạng bấm Cấp quyền & Xóa
        document.getElementById("uac-grant-btn").onclick = () => {
            closeModal();
            if (itemData.critical) {
                // Nếu là System32 hoặc file hệ thống -> BSOD NHẢY RA!
                this.triggerBSOD(
                    "CRITICAL_PROCESS_DIED",
                    `Bạn vừa cấp quyền TrustedInstaller và tự tay xóa "${itemName}". Win chính thức sập!`
                );
            } else {
                // Nếu chỉ là thư mục bảo vệ nhẹ (như Program Files) -> Cho phép xóa
                if (typeof onDeletedCallback === "function") onDeletedCallback();
            }
        };
    },

    // Màn hình xanh BSOD nhảy ra chiếm toàn bộ màn hình
    triggerBSOD(stopCode = "CRITICAL_PROCESS_DIED", reason = "Lỗi hệ thống nghiêm trọng trên Win Sập.") {
        if (document.getElementById("winsap-bsod-screen")) return;

        const bsod = document.createElement("div");
        bsod.id = "winsap-bsod-screen";
        bsod.style.cssText = `
            position: fixed; inset: 0; background: #0078d7; color: #ffffff;
            z-index: 999999; font-family: 'Segoe UI', sans-serif;
            padding: 8% 12%; display: flex; flex-direction: column; justify-content: center;
            user-select: none; cursor: none;
        `;

        bsod.innerHTML = `
            <div style="font-size: 110px; font-weight: 300; line-height: 1; margin-bottom: 24px;">:(</div>
            <div style="font-size: 24px; font-weight: 300; max-width: 780px; line-height: 1.45; margin-bottom: 28px;">
                Thiết bị của bạn đã gặp sự cố và chính thức "Sập" theo đúng tên gọi của nó.<br>
                <span style="font-size: 18px; opacity: 0.9;">Lý do: ${reason}</span>
            </div>
            <div style="font-size: 22px; font-weight: 300; margin-bottom: 36px;">
                Đang thu thập thông tin lỗi: <span id="bsod-percent">0</span>% hoàn tất
            </div>
            <div style="display: flex; align-items: center; gap: 20px;">
                <div style="width: 96px; height: 96px; background: #fff; padding: 6px; flex-shrink: 0;">
                    <div style="width: 100%; height: 100%; background: repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50% / 16px 16px;"></div>
                </div>
                <div style="font-size: 13.5px; line-height: 1.6; opacity: 0.95;">
                    Để biết thêm thông tin về sự cố này và các cách khắc phục, đừng truy cập đâu cả vì đây là Win Sập.<br><br>
                    Nếu bạn gọi nhân viên hỗ trợ, hãy đọc cho họ mã này:<br>
                    <b>Stop code: ${stopCode}</b>
                </div>
            </div>
        `;

        document.body.appendChild(bsod);

        // Hiệu ứng đếm % rồi tự khởi động lại (F5)
        let percent = 0;
        const interval = setInterval(() => {
            percent += Math.floor(Math.random() * 14) + 5;
            if (percent >= 99) {
                percent = 99; // Cố tình đứng ở 99% một chút cho đúng chất Windows
                document.getElementById("bsod-percent").textContent = percent;
                clearInterval(interval);
                setTimeout(() => {
                    document.getElementById("bsod-percent").textContent = "100";
                    setTimeout(() => {
                        location.reload(); // Khởi động lại Win Sập
                    }, 800);
                }, 1800);
            } else {
                document.getElementById("bsod-percent").textContent = percent;
            }
        }, 350);
    }
};
