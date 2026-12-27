(function () {
    const Win11Mouse = {
        topZ: 1000,
        downX: 0,
        downY: 0,
        downTime: 0,

        init() {
            this.injectCursorStyle();
            this.bindFocusManager();
            this.bindReliableClick();
            this.bindAntiStickyDrag();
            this.bindContextMenu();
        },

        // 1. Chuẩn hóa con trỏ chuột theo đúng ngữ cảnh Windows 11
        injectCursorStyle() {
            const style = document.createElement('style');
            style.textContent = `
                body, html { cursor: default; }
                button, a, [role="button"], .desktop-icon, .vm-desktop-shortcut, .taskbar-icon, .ms-nav-btn, .search-item, .tv-win-card, .tv-desk-item {
                    cursor: pointer !important;
                }
                input[type="text"], textarea { cursor: text !important; }
                .win11-ctx-menu {
                    position: fixed;
                    min-width: 210px;
                    background: rgba(36, 36, 36, 0.94);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.14);
                    border-radius: 8px;
                    padding: 5px;
                    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
                    z-index: 999999;
                    font-family: 'Segoe UI', sans-serif;
                    font-size: 13px;
                    color: #fff;
                    user-select: none;
                }
                .win11-ctx-item {
                    padding: 8px 12px;
                    border-radius: 5px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    cursor: pointer;
                }
                .win11-ctx-item:hover { background: rgba(255, 255, 255, 0.12); }
                .win11-ctx-sep { height: 1px; background: rgba(255, 255, 255, 0.1); margin: 4px 0; }
            `;
            document.head.appendChild(style);
        },

        // 2. Tự động đưa cửa sổ được bấm chuột lên lớp trên cùng (z-index)
        bindFocusManager() {
            document.addEventListener('pointerdown', (e) => {
                if (e.button !== 0) return;
                this.downX = e.clientX;
                this.downY = e.clientY;
                this.downTime = Date.now();

                const win = e.target.closest('.window, .app-window, .vm-window, #win11-ms-store, #win11-admin-terminal, [data-window]');
                if (win) {
                    this.topZ += 1;
                    win.style.zIndex = String(this.topZ);
                }
            }, true);
        },

        // 3. Khắc phục lỗi "lúc bấm được lúc không" do tay hơi nhích chuột khi click
        bindReliableClick() {
            document.addEventListener('pointerup', (e) => {
                if (e.button !== 0) return;
                const moveDist = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
                const elapsed = Date.now() - this.downTime;

                // Nếu chuột chỉ nhích nhẹ dưới 6px trong thời gian ngắn -> Ép kích hoạt click chuẩn xác
                if (moveDist > 0 && moveDist <= 6 && elapsed < 350) {
                    const targetBtn = e.target.closest('button, .taskbar-icon, .desktop-icon, .vm-desktop-shortcut, .search-item, .ms-nav-btn');
                    if (targetBtn && !targetBtn.dataset.winMouseClicked) {
                        targetBtn.dataset.winMouseClicked = '1';
                        setTimeout(() => { delete targetBtn.dataset.winMouseClicked; }, 50);
                        targetBtn.click();
                    }
                }
            }, true);
        },

        // 4. Ngăn tình trạng kẹt kéo cửa sổ khi đưa chuột ra ngoài khung trình duyệt
        bindAntiStickyDrag() {
            window.addEventListener('blur', () => {
                window.dispatchEvent(new MouseEvent('mouseup'));
            });
            document.addEventListener('mouseleave', () => {
                window.dispatchEvent(new MouseEvent('mouseup'));
            });
        },

        // 5. Menu chuột phải chuẩn Windows 11 (hỗ trợ mở nhanh PowerShell/CMD Admin)
        bindContextMenu() {
            const closeMenu = () => {
                const old = document.getElementById('win11-custom-ctx');
                if (old) old.remove();
            };

            document.addEventListener('pointerdown', (e) => {
                if (!e.target.closest('#win11-custom-ctx')) closeMenu();
            });

            document.addEventListener('contextmenu', (e) => {
                // Giữ nguyên menu chuột phải mặc định nếu đang bấm vào ô nhập liệu
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

                e.preventDefault();
                closeMenu();

                const menu = document.createElement('div');
                menu.id = 'win11-custom-ctx';
                menu.className = 'win11-ctx-menu';

                const addItem = (icon, label, action) => {
                    const row = document.createElement('div');
                    row.className = 'win11-ctx-item';
                    row.textContent = icon + '  ' + label;
                    row.onclick = () => {
                        closeMenu();
                        action();
                    };
                    menu.appendChild(row);
                };

                const addSep = () => {
                    const sep = document.createElement('div');
                    sep.className = 'win11-ctx-sep';
                    menu.appendChild(sep);
                };

                addItem('🔄', 'Làm mới (Refresh)', () => {
                    document.body.style.opacity = '0.88';
                    setTimeout(() => { document.body.style.opacity = '1'; }, 90);
                });

                addSep();

                addItem('🛡️', 'Mở PowerShell (Admin)', () => {
                    if (window.AdminTerminal) window.AdminTerminal.open('powershell', true);
                });

                addItem('⌨️', 'Mở Command Prompt (Admin)', () => {
                    if (window.AdminTerminal) window.AdminTerminal.open('cmd', true);
                });

                addSep();

                addItem('❐', 'Mở Task View (Màn hình ảo)', () => {
                    if (window.TaskView) window.TaskView.toggle();
                });

                addItem('🛍️', 'Mở Microsoft Store', () => {
                    if (window.MSStore) window.MSStore.open();
                });

                // Định vị menu thông minh không bị tràn ra ngoài mép màn hình
                document.body.appendChild(menu);
                const mw = menu.offsetWidth;
                const mh = menu.offsetHeight;
                const posX = (e.clientX + mw > window.innerWidth) ? (window.innerWidth - mw - 8) : e.clientX;
                const posY = (e.clientY + mh > window.innerHeight) ? (window.innerHeight - mh - 8) : e.clientY;
                menu.style.left = posX + 'px';
                menu.style.top = posY + 'px';
            });
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => Win11Mouse.init());
    } else {
        Win11Mouse.init();
    }

    window.Win11Mouse = Win11Mouse;
})();
