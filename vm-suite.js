(function () {
    const VMSuite = {
        installedApps: {
            mumu: false,
            vbox: false
        },
        vboxMachines: [
            { id: 'vm1', name: 'Ubuntu 24.04 LTS', os: 'Linux (64-bit)', ram: '4096 MB', cpu: '2 Cores', status: 'Powered Off' },
            { id: 'vm2', name: 'Windows 10 Lite', os: 'Windows 10 (64-bit)', ram: '4096 MB', cpu: '4 Cores', status: 'Powered Off' }
        ],
        selectedVmId: 'vm1',
        mumuFps: 144,

        // 1. Hàm kéo thả cửa sổ mượt mà (không dùng MutationObserver)
        makeDraggable(winEl) {
            const titlebar = winEl.querySelector('.vm-titlebar');
            let isDragging = false, offsetX = 0, offsetY = 0;

            titlebar.addEventListener('mousedown', (e) => {
                if (e.target.tagName === 'BUTTON') return;
                isDragging = true;
                offsetX = e.clientX - winEl.offsetLeft;
                offsetY = e.clientY - winEl.offsetTop;
                winEl.style.zIndex = Date.now() % 100000;
            });

            window.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                winEl.style.left = `${e.clientX - offsetX}px`;
                winEl.style.top = `${e.clientY - offsetY}px`;
            });

            window.addEventListener('mouseup', () => { isDragging = false; });
        },

        // 2. Mở trình cài đặt file .EXE
        runInstaller(appType) {
            const isMumu = appType === 'mumu';
            const appTitle = isMumu ? 'MuMu Player 15 (Android 15)' : 'Oracle VM VirtualBox 7.1';
            const exeName = isMumu ? 'MuMuPlayer_15.0_Setup.exe' : 'VirtualBox-7.1.4-Win.exe';
            const bannerColor = isMumu ? 'linear-gradient(180deg, #ff512f, #dd2476)' : 'linear-gradient(180deg, #1d4ed8, #1e3a8a)';

            const win = document.createElement('div');
            win.className = 'vm-window installer-window';
            win.innerHTML = `
                <div class="vm-titlebar">
                    <div class="vm-title-left">⚙️ ${exeName} - Setup Wizard</div>
                    <div class="vm-controls"><button class="close-btn">✕</button></div>
                </div>
                <div class="installer-body">
                    <div class="installer-banner" style="background: ${bannerColor}">
                        <div style="font-size: 36px; margin-bottom: 10px;">${isMumu ? '📱' : '📦'}</div>
                        <div>${appTitle}</div>
                    </div>
                    <div class="installer-content">
                        <div>
                            <h3 style="margin: 0 0 8px 0; font-size: 16px;">Cài đặt ${appTitle}</h3>
                            <p id="inst-desc" style="font-size: 13px; color: #444; margin: 0;">
                                Trình hướng dẫn sẽ cài đặt ${appTitle} vào ổ đĩa C:\\Program Files\\. Nhấn <b>Install</b> để bắt đầu.
                            </p>
                            <div class="progress-track" style="display:none;" id="inst-track">
                                <div class="progress-fill" id="inst-fill"></div>
                            </div>
                            <div id="inst-status" style="font-size: 12px; color: #0067c0; font-weight: 500;"></div>
                        </div>
                        <div style="font-size: 11px; color: #666;">Dung lượng trống yêu cầu: 1.42 GB</div>
                    </div>
                </div>
                <div class="installer-footer">
                    <button class="win-btn primary" id="inst-action-btn">Install</button>
                    <button class="win-btn" id="inst-cancel-btn">Cancel</button>
                </div>
            `;

            document.body.appendChild(win);
            this.makeDraggable(win);

            const closeWin = () => win.remove();
            win.querySelector('.close-btn').onclick = closeWin;
            win.querySelector('#inst-cancel-btn').onclick = closeWin;

            const actionBtn = win.querySelector('#inst-action-btn');
            actionBtn.onclick = () => {
                if (actionBtn.textContent === 'Finish') {
                    closeWin();
                    this.launchApp(appType);
                    return;
                }

                actionBtn.disabled = true;
                win.querySelector('#inst-cancel-btn').disabled = true;
                win.querySelector('#inst-track').style.display = 'block';

                const fill = win.querySelector('#inst-fill');
                const status = win.querySelector('#inst-status');
                const steps = [
                    'Đang giải nén gói dữ liệu hệ thống...',
                    'Đang cấu hình driver ảo hóa Hyper-V / VT-x...',
                    'Đang khởi tạo file ảnh đĩa cứng (VDI)...',
                    'Đang tạo biểu tượng ngoài Desktop...'
                ];

                let progress = 0;
                const timer = setInterval(() => {
                    progress += Math.floor(Math.random() * 12) + 6;
                    if (progress >= 100) {
                        progress = 100;
                        clearInterval(timer);
                        fill.style.width = '100%';
                        status.textContent = 'Cài đặt hoàn tất 100%!';
                        actionBtn.disabled = false;
                        actionBtn.textContent = 'Finish';
                        this.createDesktopShortcut(appType);
                    } else {
                        fill.style.width = `${progress}%`;
                        status.textContent = `${steps[Math.floor((progress / 100) * steps.length)]} (${progress}%)`;
                    }
                }, 180);
            };
        },

        // 3. Tự động tạo Shortcut trên Desktop
        createDesktopShortcut(appType) {
            if (this.installedApps[appType]) return;
            this.installedApps[appType] = true;

            // Tự tìm container desktop phổ biến trong project của bạn hoặc tạo vùng chứa riêng
            let desktopArea = document.querySelector('#desktop-icons, .desktop-icons, .desktop') || document.body;

            const shortcut = document.createElement('div');
            shortcut.className = 'vm-desktop-shortcut';
            if (desktopArea === document.body) {
                shortcut.style.position = 'fixed';
                shortcut.style.left = '24px';
                shortcut.style.top = appType === 'mumu' ? '320px' : '410px';
                shortcut.style.zIndex = '50';
            }

            shortcut.innerHTML = appType === 'mumu'
                ? `<div style="font-size:32px;">📱</div><span>MuMu Player 15</span>`
                : `<div style="font-size:32px;">📦</div><span>Oracle VirtualBox</span>`;

            shortcut.ondblclick = () => this.launchApp(appType);
            desktopArea.appendChild(shortcut);
        },

        // 4. Mở ứng dụng đã cài đặt
        launchApp(appType) {
            if (appType === 'mumu') this.openMuMuPlayer();
            if (appType === 'vbox') this.openVirtualBox();
        },

        // 5. Giao diện giả lập Android MuMu Player 15
        openMuMuPlayer() {
            const win = document.createElement('div');
            win.className = 'vm-window';
            win.style.width = '820px';
            win.style.height = '510px';

            win.innerHTML = `
                <div class="vm-titlebar">
                    <div class="vm-title-left">📱 MuMu Player 15 - Android 15 (64-bit) | <span id="mumu-fps-badge" style="color:#00ff88;">${this.mumuFps} FPS</span></div>
                    <div class="vm-controls"><button class="close-btn">✕</button></div>
                </div>
                <div class="mumu-workspace">
                    <div class="mumu-screen" id="mumu-screen-area">
                        <div class="mumu-statusbar">
                            <span>Android 15 • Wi-Fi 5 (538 Mbps)</span>
                            <span>100% 🔋</span>
                        </div>
                        <div id="mumu-viewport" class="mumu-desktop-grid">
                            <div class="android-app" data-app="playstore">
                                <div class="android-icon" style="background:#fff;">▶️</div>
                                <span>Play Store</span>
                            </div>
                            <div class="android-app" data-app="supermechs">
                                <div class="android-icon" style="background:#f59e0b;">🤖</div>
                                <span>Super Mechs</span>
                            </div>
                            <div class="android-app" data-app="browser">
                                <div class="android-icon" style="background:#3b82f6;">🌐</div>
                                <span>Chrome</span>
                            </div>
                            <div class="android-app" data-app="settings">
                                <div class="android-icon" style="background:#64748b;">⚙️</div>
                                <span>Settings</span>
                            </div>
                        </div>
                    </div>
                    <div class="mumu-sidebar">
                        <button title="Cài đặt file .APK" id="mumu-apk-btn">📥</button>
                        <button title="Đổi giới hạn FPS (60 / 120 / 144)" id="mumu-fps-btn">⚡</button>
                        <button title="Màn hình chính (Home)" id="mumu-home-btn">🏠</button>
                        <button title="Quay lại (Back)" id="mumu-back-btn">◀️</button>
                    </div>
                </div>
            `;

            document.body.appendChild(win);
            this.makeDraggable(win);
            win.querySelector('.close-btn').onclick = () => win.remove();

            const viewport = win.querySelector('#mumu-viewport');

            const bindAndroidApps = () => {
                viewport.querySelectorAll('.android-app').forEach(el => {
                    el.onclick = () => {
                        const app = el.dataset.app;
                        viewport.className = '';
                        viewport.style.padding = '20px';

                        if (app === 'supermechs') {
                            viewport.innerHTML = `
                                <div style="font-weight:bold; margin-bottom:10px;">🤖 SUPER MECHS v7.628.4</div>
                                <div>Đang chạy trên máy ảo MuMu Android 15 (ADB Port: 19248 - Connected)</div>
                            `;
                        } else if (app === 'settings') {
                            viewport.innerHTML = `
                                <div style="font-weight:bold; margin-bottom:10px;">Thông tin thiết bị ảo (About Tablet):</div>
                                <div>• Model: Samsung Galaxy Tab A8 (MuMu Custom)</div>
                                <div>• Phiên bản Android: Android 15 (API 35)</div>
                                <div>• GPU Renderer: NVIDIA GeForce RTX 4050 DirectX 12</div>
                                <div>• Frame Rate: ${this.mumuFps} FPS</div>
                            `;
                        } else {
                            viewport.innerHTML = `Đang chạy ứng dụng ${app.toUpperCase()} trên Android 15... Nhấn nút 🏠 bên phải để về màn hình chính.`;
                        }
                    };
                });
            };

            const renderHome = () => {
                viewport.className = 'mumu-desktop-grid';
                viewport.innerHTML = `
                    <div class="android-app" data-app="playstore">
                        <div class="android-icon" style="background:#fff;">▶️</div>
                        <span>Play Store</span>
                    </div>
                    <div class="android-app" data-app="supermechs">
                        <div class="android-icon" style="background:#f59e0b;">🤖</div>
                        <span>Super Mechs</span>
                    </div>
                    <div class="android-app" data-app="browser">
                        <div class="android-icon" style="background:#3b82f6;">🌐</div>
                        <span>Chrome</span>
                    </div>
                    <div class="android-app" data-app="settings">
                        <div class="android-icon" style="background:#64748b;">⚙️</div>
                        <span>Settings</span>
                    </div>
                `;
                bindAndroidApps();
            };

            renderHome();

            win.querySelector('#mumu-home-btn').onclick = renderHome;
            win.querySelector('#mumu-back-btn').onclick = renderHome;

            win.querySelector('#mumu-fps-btn').onclick = () => {
                this.mumuFps = this.mumuFps === 144 ? 60 : (this.mumuFps === 60 ? 120 : 144);
                win.querySelector('#mumu-fps-badge').textContent = `${this.mumuFps} FPS`;
            };

            win.querySelector('#mumu-apk-btn').onclick = () => {
                const apkName = prompt('Nhập tên file .APK muốn cài vào MuMu Player:', 'Game_Mod_v1.0.apk');
                if (apkName) {
                    alert(`Đã cài đặt thành công "${apkName}" thông qua ADB Bridge!`);
                }
            };
        },

        // 6. Giao diện Oracle VirtualBox
        openVirtualBox() {
            const win = document.createElement('div');
            win.className = 'vm-window';
            win.innerHTML = `
                <div class="vm-titlebar">
                    <div class="vm-title-left">📦 Oracle VM VirtualBox Manager</div>
                    <div class="vm-controls"><button class="close-btn">✕</button></div>
                </div>
                <div class="vbox-workspace">
                    <div class="vbox-list" id="vbox-machine-list"></div>
                    <div class="vbox-detail">
                        <div class="vbox-toolbar">
                            <button class="win-btn primary" id="vbox-new-btn">➕ New</button>
                            <button class="win-btn" id="vbox-start-btn">▶️ Start</button>
                            <button class="win-btn" id="vbox-stop-btn">⏹️ Power Off</button>
                        </div>
                        <div id="vbox-specs" style="font-size:13px; line-height:1.6;"></div>
                        <div class="vbox-console" id="vbox-console-out">[VirtualBox Hypervisor] Sẵn sàng khởi chạy máy ảo...</div>
                    </div>
                </div>
            `;

            document.body.appendChild(win);
            this.makeDraggable(win);
            win.querySelector('.close-btn').onclick = () => win.remove();

            const listEl = win.querySelector('#vbox-machine-list');
            const specsEl = win.querySelector('#vbox-specs');
            const consoleEl = win.querySelector('#vbox-console-out');

            const renderVMs = () => {
                listEl.innerHTML = '';
                this.vboxMachines.forEach(vm => {
                    const item = document.createElement('div');
                    item.className = `vbox-item ${vm.id === this.selectedVmId ? 'active' : ''}`;
                    item.innerHTML = `
                        <div style="font-weight:bold; font-size:13px;">${vm.name}</div>
                        <div style="font-size:11px; color:#aaa;">${vm.status}</div>
                    `;
                    item.onclick = () => {
                        this.selectedVmId = vm.id;
                        renderVMs();
                    };
                    listEl.appendChild(item);
                });

                const current = this.vboxMachines.find(v => v.id === this.selectedVmId);
                if (current) {
                    specsEl.innerHTML = `
                        <b>Tên máy ảo:</b> ${current.name} &nbsp;|&nbsp;
                        <b>Hệ điều hành:</b> ${current.os}<br>
                        <b>Bộ nhớ RAM:</b> ${current.ram} &nbsp;|&nbsp;
                        <b>CPU:</b> ${current.cpu} &nbsp;|&nbsp;
                        <b>Trạng thái:</b> <span style="color:#4ade80;">${current.status}</span>
                    `;
                }
            };

            win.querySelector('#vbox-new-btn').onclick = () => {
                const name = prompt('Đặt tên cho máy ảo mới:', 'Kali Linux 2026');
                if (!name) return;

                const ram = prompt('Dung lượng RAM cấp phát (MB):', '4096') || '2048';
                const newVm = {
                    id: 'vm' + Date.now(),
                    name,
                    os: 'Other Linux (64-bit)',
                    ram: `${ram} MB`,
                    cpu: '2 Cores',
                    status: 'Powered Off'
                };

                this.vboxMachines.push(newVm);
                this.selectedVmId = newVm.id;
                renderVMs();
                consoleEl.innerHTML += `<br>&gt; Đã tạo đĩa ảo ${name}.vdi (${ram} MB RAM).`;
            };

            win.querySelector('#vbox-start-btn').onclick = () => {
                const current = this.vboxMachines.find(v => v.id === this.selectedVmId);
                if (!current) return;

                current.status = 'Running';
                renderVMs();
                consoleEl.innerHTML = `
                    [BIOS] Oracle VM VirtualBox UEFI Firmware v7.1<br>
                    [CPU] Đang khởi tạo ${current.cpu} (VT-x Enabled)...<br>
                    [RAM] Kiểm tra bộ nhớ ${current.ram}... OK!<br>
                    [BOOT] Đang nạp nhân hệ điều hành <b>${current.name}</b>...<br>
                    <span style="color:#fff;">root@${current.name.toLowerCase().replace(/\s+/g, '-')}:~# _</span>
                `;
            };

            win.querySelector('#vbox-stop-btn').onclick = () => {
                const current = this.vboxMachines.find(v => v.id === this.selectedVmId);
                if (!current) return;

                current.status = 'Powered Off';
                renderVMs();
                consoleEl.innerHTML += `<br>[ACPI] Đã ngắt nguồn máy ảo ${current.name}.`;
            };

            renderVMs();
        }
    };

    window.VMSuite = VMSuite;
})();

