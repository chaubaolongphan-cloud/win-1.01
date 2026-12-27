window.createEl = function(tag, className, text, styles) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    if (styles) Object.assign(node.style, styles);
    return node;
};
(function () {
    function createEl(tag, className, text, styles) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        if (styles) Object.assign(node.style, styles);
        return node;
    }

    // ================= 1. TASK VIEW & HÌNH NỀN WIN 11 =================
    const TaskView = {
        desktops: [{ id: 1, name: 'Màn hình nền 1' }],
        activeId: 1,

        getWallpaper() {
            const list = [document.body, document.querySelector('#desktop'), document.querySelector('.desktop'), document.querySelector('.wallpaper')];
            for (const el of list) {
                if (!el) continue;
                const bg = window.getComputedStyle(el).backgroundImage;
                if (bg && bg !== 'none' && bg.includes('url')) return bg;
            }
            const img = document.querySelector('img.wallpaper, #wallpaper img, .desktop-bg');
            if (img && img.src) return 'url("' + img.src + '")';
            return 'radial-gradient(circle at 52% 48%, #2b7de9 0%, #103b7a 42%, #071936 100%)';
        },

        init() {
            if (document.getElementById('win11-taskview')) return;
            const overlay = createEl('div');
            overlay.id = 'win11-taskview';
            const area = createEl('div', 'tv-windows-area');
            area.id = 'tv-windows-area';
            const dock = createEl('div', 'tv-desktops-dock');
            dock.id = 'tv-desktops-dock';

            overlay.append(area, dock);
            overlay.onclick = (e) => {
                if (e.target === overlay || e.target === area) this.close();
            };
            document.body.appendChild(overlay);

            window.addEventListener('keydown', (e) => {
                if (e.altKey && e.key.toLowerCase() === 'q') {
                    e.preventDefault();
                    this.toggle();
                } else if (e.key === 'Escape') {
                    this.close();
                }
            });
        },

        toggle() {
            this.init();
            const el = document.getElementById('win11-taskview');
            el.classList.contains('show') ? this.close() : this.open();
        },

        open() {
            this.init();
            this.renderWindows();
            this.renderDesktops();
            document.getElementById('win11-taskview').classList.add('show');
        },

        close() {
            const el = document.getElementById('win11-taskview');
            if (el) el.classList.remove('show');
        },

        getAllWindows() {
            const all = Array.from(document.querySelectorAll('.window, .app-window, #win11-ms-store, [data-window], .win-box, .modal-window, div[id*="window"]'));
            return all.filter(w => {
                if (w.id === 'win11-taskview' || w.closest('#win11-taskview')) return false;
                const r = w.getBoundingClientRect();
                return r.width > 200 && r.height > 150;
            });
        },

        renderWindows() {
            const area = document.getElementById('tv-windows-area');
            area.innerHTML = '';
            const wins = this.getAllWindows().filter(w => {
                if (!w.dataset.desktopId) w.dataset.desktopId = String(this.activeId);
                return Number(w.dataset.desktopId) === this.activeId && window.getComputedStyle(w).display !== 'none';
            });

            if (wins.length === 0) {
                area.appendChild(createEl('div', '', 'Không có cửa sổ nào đang mở ở màn hình này', { color: '#ddd', fontSize: '15px' }));
                return;
            }

            const wall = this.getWallpaper();
            wins.forEach((win, i) => {
                const tNode = win.querySelector('.window-title, .titlebar-text, .ms-header-left, .title, header span, .header b');
                const title = tNode ? tNode.textContent.trim() : 'Cửa sổ #' + (i + 1);

                const card = createEl('div', 'tv-win-card');
                const top = createEl('div', 'tv-win-top');
                const span = createEl('span', '', title, { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '290px' });
                const closeBtn = createEl('button', 'tv-win-close', '✕');
                top.append(span, closeBtn);

                const thumb = createEl('div', 'tv-win-thumb', '', { background: wall, backgroundSize: 'cover', backgroundPosition: 'center' });
                const badge = createEl('div', '', '', { background: 'rgba(20,24,32,0.85)', padding: '12px 18px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', textAlign: 'center' });
                badge.append(createEl('div', '', '🪟', { fontSize: '24px', marginBottom: '4px' }), createEl('div', '', title, { color: '#fff', fontWeight: '500' }));
                thumb.appendChild(badge);

                card.append(top, thumb);
                card.onclick = (e) => {
                    if (e.target === closeBtn) return;
                    win.style.zIndex = Date.now() % 100000;
                    this.close();
                };
                closeBtn.onclick = (e) => {
                    e.stopPropagation();
                    win.style.display = 'none';
                    this.renderWindows();
                };
                area.appendChild(card);
            });
        },

        renderDesktops() {
            const dock = document.getElementById('tv-desktops-dock');
            dock.innerHTML = '';
            const wall = this.getWallpaper();
            const openWins = this.getAllWindows();

            this.desktops.forEach(d => {
                const hasWins = openWins.some(w => Number(w.dataset.desktopId || 1) === d.id && window.getComputedStyle(w).display !== 'none');
                const item = createEl('div', 'tv-desk-item' + (d.id === this.activeId ? ' active' : ''));
                const nameRow = createEl('div', 'tv-desk-name');
                nameRow.appendChild(createEl('span', '', d.name));

                if (this.desktops.length > 1) {
                    const del = createEl('span', 'tv-del-desk', '✕', { color: '#aaa' });
                    del.onclick = (e) => { e.stopPropagation(); this.removeDesktop(d.id); };
                    nameRow.appendChild(del);
                }

                const box = createEl('div', 'tv-desk-box', '', { background: wall, backgroundSize: 'cover', backgroundPosition: 'center' });
                if (hasWins) {
                    box.appendChild(createEl('div', 'tv-mini-win', '', { width: '56%', height: '56%', top: '20%', left: '22%' }));
                }

                item.append(nameRow, box);
                item.onclick = () => this.switchDesktop(d.id);
                dock.appendChild(item);
            });

            const addBtn = createEl('div', 'tv-desk-item tv-desk-add');
            const addName = createEl('div', 'tv-desk-name');
            addName.appendChild(createEl('span', '', 'Màn hình nền mới'));
            const addBox = createEl('div', 'tv-desk-box', '+');
            addBtn.append(addName, addBox);
            addBtn.onclick = () => {
                const newId = Date.now();
                this.desktops.push({ id: newId, name: 'Màn hình nền ' + (this.desktops.length + 1) });
                this.switchDesktop(newId);
            };
            dock.appendChild(addBtn);
        },

        switchDesktop(id) {
            this.activeId = id;
            this.getAllWindows().forEach(w => {
                if (!w.dataset.desktopId) w.dataset.desktopId = '1';
                if (Number(w.dataset.desktopId) === id) {
                    w.style.display = w.dataset.prevDisplay || 'flex';
                } else {
                    if (w.style.display !== 'none') w.dataset.prevDisplay = w.style.display || 'flex';
                    w.style.display = 'none';
                }
            });
            this.close();
        },

        removeDesktop(id) {
            if (this.desktops.length <= 1) return;
            const fallback = this.desktops.find(d => d.id !== id).id;
            this.getAllWindows().forEach(w => {
                if (Number(w.dataset.desktopId) === id) w.dataset.desktopId = String(fallback);
            });
            this.desktops = this.desktops.filter(d => d.id !== id);
            this.switchDesktop(fallback);
        }
    };

    // ================= 2. MICROSOFT STORE =================
    const MSStore = {
        open() {
            const existing = document.getElementById('win11-ms-store');
            if (existing) {
                existing.style.display = 'flex';
                existing.style.zIndex = Date.now() % 100000;
                return;
            }

            const win = createEl('div', '', '', { display: 'flex', flexDirection: 'column' });
            win.id = 'win11-ms-store';
            win.dataset.desktopId = String(TaskView.activeId);

            const header = createEl('div', 'ms-header');
            const headerLeft = createEl('div', 'ms-header-left');
            headerLeft.append(createEl('span', '', '🛍️'), createEl('b', '', 'Microsoft Store'), createEl('span', 'ms-badge-insider', 'Insider'));

            const searchBar = createEl('div', 'ms-search-bar');
            searchBar.append(createEl('span', '', 'Tìm kiếm ứng dụng, trò chơi và nhiều nội dung khác'), createEl('span', '', '🔍'));

            const controls = createEl('div', 'ms-win-controls');
            const minBtn = createEl('button', '', '—');
            const maxBtn = createEl('button', '', '▢');
            const closeBtn = createEl('button', 'ms-close', '✕');
            controls.append(minBtn, maxBtn, closeBtn);
            header.append(headerLeft, searchBar, controls);

            const container = createEl('div', 'ms-container');
            const sidebar = createEl('div', 'ms-sidebar');
            const topNav = createEl('div', 'ms-nav-group');
const botNav = createEl('div', 'ms-nav-group');
const makeNav = (icon, label, active) => {
const btn = createEl('div', 'ms-nav-btn' + (active ? ' active' : ''));
btn.append(createEl('span', '', icon), createEl('span', '', label));
return btn;
};
topNav.append(makeNav('🏠', 'Trang chủ', true), makeNav('⊞', 'Ứng dụng', false), makeNav('🎮', 'Trò chơi', false), makeNav('🏷️', 'Chủ đề', false));
botNav.append(makeNav('✨', 'Có gì mới', false), makeNav('📥', 'Tải xuống', false), makeNav('📚', 'Thư viện', false));
sidebar.append(topNav, botNav);
const content = createEl('div', 'ms-content');
const heroRow = createEl('div', 'ms-hero-row');
const heroMain = createEl('div', 'ms-hero-main');
const detailBtn = createEl('button', 'ms-hero-btn', 'Xem chi tiết');
detailBtn.onclick = () => alert('Đang mở danh sách ưu đãi game mùa lễ hội!');
heroMain.append(
createEl('h2', '', 'Ưu đãi đếm ngược cho game'),
createEl('span', '', 'Tiết kiệm đến 50%', { fontSize: '13px', opacity: '0.9' }),
detailBtn
);
const heroGrid = createEl('div', 'ms-hero-grid');
const games = [
{ name: 'NBA 2K27', bg: 'linear-gradient(135deg, #dc2626, #7f1d1d)', icon: '🏀' },
{ name: 'ONIMUSHA', bg: 'linear-gradient(135deg, #2563eb, #1e3a8a)', icon: '⚔️' },
{ name: 'GEARS E-DAY', bg: 'linear-gradient(135deg, #ea580c, #7c2d12)', icon: '🔥' },
{ name: 'MODERN WARFARE', bg: 'linear-gradient(135deg, #059669, #064e3b)', icon: '🎖️' },
{ name: 'ARC RAIDERS', bg: 'linear-gradient(135deg, #0d9488, #134e4a)', icon: '🚀' },
{ name: 'MINECRAFT', bg: 'linear-gradient(135deg, #16a34a, #14532d)', icon: '🟩' }
];
games.forEach(g => {
const tile = createEl('div', 'ms-poster-tile', '', { background: g.bg, justifyContent: 'space-between' });
tile.append(createEl('div', '', g.icon, { fontSize: '28px', zIndex: '2' }), createEl('span', '', g.name));
heroGrid.appendChild(tile);
});
heroRow.append(heroMain, heroGrid);
const bottomRow = createEl('div', 'ms-bottom-row');
const waCard = createEl('div', 'ms-whatsapp-card');
const waLeft = createEl('div');
const waBtn = createEl('button', 'ms-dark-pill', 'Truy cập');
waBtn.onclick = () => alert('Đang mở WhatsApp Desktop!');
waLeft.append(
createEl('h3', '', 'WhatsApp', { margin: '0 0 6px 0', fontSize: '20px' }),
createEl('div', '', 'Nhắn tin và gọi điện miễn phí trên Windows', { fontSize: '12px', opacity: '0.95' }),
waBtn
);
const waIcon = createEl('div', '', '💬', {
width: '72px', height: '72px', borderRadius: '50%', background: '#fff',
display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '38px'
});
waCard.append(waLeft, waIcon);
const forzaCard = createEl('div', 'ms-forza-card', '', { background: 'linear-gradient(135deg, #1d4ed8, #0f172a)' });
forzaCard.append(
createEl('div', '', '🏎️', { fontSize: '34px', marginBottom: 'auto' }),
createEl('div', '', 'Forza Horizon 6', { fontSize: '18px', fontWeight: '700' }),
createEl('div', '', 'Đua xe thế giới mở thế hệ mới', { fontSize: '12px', opacity: '0.85' })
);
bottomRow.append(waCard, forzaCard);
content.append(heroRow, bottomRow);
container.append(sidebar, content);
win.append(header, container);
document.body.appendChild(win);
let dragging = false, ox = 0, oy = 0;
header.onmousedown = (e) => {
if (e.target.tagName === 'BUTTON') return;
dragging = true;
ox = e.clientX - win.offsetLeft;
oy = e.clientY - win.offsetTop;
win.style.zIndex = Date.now() % 100000;
};
window.addEventListener('mousemove', (e) => {
if (!dragging) return;
win.style.left = (e.clientX - ox) + 'px';
win.style.top = (e.clientY - oy) + 'px';
});
window.addEventListener('mouseup', () => { dragging = false; });
closeBtn.onclick = () => win.remove();
minBtn.onclick = () => { win.style.display = 'none'; };
maxBtn.onclick = () => {
if (win.dataset.maximized === '1') {
Object.assign(win.style, { width: '960px', height: '600px', top: '6%', left: '10%' });
win.dataset.maximized = '0';
} else {
Object.assign(win.style, { width: '100vw', height: 'calc(100vh - 48px)', top: '0', left: '0' });
win.dataset.maximized = '1';
}
};
}
};
// ================= 3. TỰ ĐỘNG KẾT NỐI TASKBAR =================
function autoHookWin11() {
document.querySelectorAll('#taskbar button, #taskbar .taskbar-icon, .taskbar button, .taskbar-item, [title*="Task View"], [aria-label*="Task View"]').forEach(btn => {
const hint = (btn.id + ' ' + btn.className + ' ' + (btn.title || '') + ' ' + (btn.getAttribute('aria-label') || '')).toLowerCase();
if (hint.includes('taskview') || hint.includes('task-view') || hint.includes('task_view') || btn.innerHTML.includes('rect')) {
btn.onclick = (e) => {
e.preventDefault();
e.stopPropagation();
TaskView.toggle();
};
}
});
document.addEventListener('click', (e) => {
const target = e.target.closest('button, .taskbar-icon, .tb-btn, div[onclick]');
if (!target) return;
const onClickAttr = target.getAttribute('onclick') || '';
const textHint = (target.id + ' ' + target.className + ' ' + target.title + ' ' + onClickAttr).toLowerCase();
if (textHint.includes('store')) {
e.preventDefault();
e.stopPropagation();
MSStore.open();
}
}, true);
setInterval(() => {
document.querySelectorAll('.window, .app-window, div').forEach(el => {
if (el.id !== 'win11-ms-store' && el.textContent && el.textContent.includes('Hệ thống đang dùng bộ ứng dụng mặc định sạch')) {
const oldWin = el.closest('.window, .app-window') || el;
if (oldWin && oldWin.style.display !== 'none') {
oldWin.remove();
MSStore.open();
}
}
});
}, 250);
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', autoHookWin11);
} else {
autoHookWin11();
}
window.TaskView = TaskView;
window.MSStore = MSStore;
})();
    // ================= 4. TERMINAL QUYỀN ADMINISTRATOR (POWERSHELL & CMD) =================
    const AdminTerminal = {
        open(type, isAdmin) {
            const old = document.getElementById('win11-admin-terminal');
            if (old) old.remove();

            const isPS = type === 'powershell';
            const prefix = isAdmin ? 'Administrator: ' : '';
            const titleText = prefix + (isPS ? 'Windows PowerShell 7.7' : 'Command Prompt');
            const bgColor = isPS ? '#012456' : '#0c0c0c';
            const promptPath = isAdmin
                ? (isPS ? 'PS C:\\Windows\\System32> ' : 'C:\\Windows\\System32>')
                : (isPS ? 'PS C:\\Users\\ADMIN> ' : 'C:\\Users\\ADMIN>');

            const win = createEl('div', '', '', { background: bgColor });
            win.id = 'win11-admin-terminal';

            const header = createEl('div', 'term-header');
            const left = createEl('div', '', (isAdmin ? '🛡️ ' : '⌨️ ') + titleText, { display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' });
            const closeBtn = createEl('button', '', '✕', { background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '14px' });
            closeBtn.onclick = () => win.remove();
            header.append(left, closeBtn);

            const body = createEl('div', 'term-body');
            const banner = createEl('div', '', isPS
                ? 'Windows PowerShell\nCopyright (C) Microsoft Corporation. All rights reserved.\n' + (isAdmin ? '[Đã kích hoạt quyền Quản trị viên (Elevated Administrator)]' : '[Chế độ người dùng chuẩn - Gõ "sudo" hoặc mở lại bằng Run as administrator]')
                : 'Microsoft Windows [Version 10.0.26320.10770]\n(c) Microsoft Corporation. All rights reserved.\n' + (isAdmin ? '[Administrator Mode Enabled]' : '[Standard User Mode]')
            , { whiteSpace: 'pre-line', marginBottom: '10px', color: isAdmin ? '#4ade80' : '#ccc' });

            const history = createEl('div');
            const inputLine = createEl('div', 'term-input-line');
            const promptSpan = createEl('span', '', promptPath, { color: isPS ? '#facc15' : '#fff', whiteSpace: 'nowrap' });
            const input = createEl('input', 'term-input');
            input.type = 'text';
            input.spellcheck = false;

            input.onkeydown = (e) => {
                if (e.key !== 'Enter') return;
                const cmd = input.value.trim();
                const line = createEl('div', '', promptPath + cmd, { color: '#fff' });
                history.appendChild(line);
                input.value = '';

                if (!cmd) return;
                const low = cmd.toLowerCase();
                let outText = '';

                if (low === 'cls' || low === 'clear') {
                    history.innerHTML = '';
                    return;
                } else if (low === 'whoami') {
                    outText = isAdmin ? 'nt authority\\system (Administrator)' : 'desktop-win11\\admin (Standard User)';
                } else if (low.includes('sfc') || low.includes('dism') || low.includes('netsh')) {
                    outText = isAdmin
                        ? 'Đang thực thi lệnh hệ thống với quyền Administrator... Hoàn tất 100%!'
                        : 'Lỗi: Access is denied. Bạn cần chạy ' + (isPS ? 'PowerShell' : 'CMD') + ' với quyền Administrator!';
                } else if (low === 'help') {
                    outText = 'Các lệnh hỗ trợ: whoami, cls, sfc /scannow, dism, netsh, exit';
                } else if (low === 'exit') {
                    win.remove();
                    return;
                } else {
                    outText = "'" + cmd + "' đã thực thi thành công" + (isAdmin ? ' [Quyền Admin].' : '.');
                }

                history.appendChild(createEl('div', '', outText, { color: outText.includes('Lỗi:') ? '#f87171' : '#a3e635', marginBottom: '6px' }));
                body.scrollTop = body.scrollHeight;
            };

            inputLine.append(promptSpan, input);
            body.append(banner, history, inputLine);
            win.append(header, body);
            document.body.appendChild(win);
            input.focus();

            body.onclick = () => input.focus();

            // Kéo thả cửa sổ Terminal
            let dragging = false, ox = 0, oy = 0;
            header.onmousedown = (e) => {
                if (e.target === closeBtn) return;
                dragging = true;
                ox = e.clientX - win.offsetLeft;
                oy = e.clientY - win.offsetTop;
            };
            window.addEventListener('mousemove', (e) => {
                if (!dragging) return;
                win.style.left = (e.clientX - ox) + 'px';
                win.style.top = (e.clientY - oy) + 'px';
            });
            window.addEventListener('mouseup', () => { dragging = false; });
        }
    };

    // ================= 5. TÌM KIẾM TASKBAR HIỆN ĐỦ ICON + DÒNG CHỮ + RUN AS ADMIN =================
    const WinSearch = {
        apps: [
            { id: 'powershell', name: 'Windows PowerShell', type: 'Ứng dụng hệ thống', icon: '⚡', color: '#012456', canAdmin: true },
            { id: 'cmd', name: 'Command Prompt (CMD)', type: 'Ứng dụng hệ thống', icon: 'C:\\_', color: '#111111', canAdmin: true },
            { id: 'store', name: 'Microsoft Store', type: 'Ứng dụng', icon: '🛍️', color: '#0078d4', canAdmin: false },
            { id: 'taskview', name: 'Task View (Màn hình ảo)', type: 'Tính năng Windows', icon: '❐', color: '#2563eb', canAdmin: false }
        ],

        init() {
            if (document.getElementById('win11-search-popup')) return;
            const popup = createEl('div');
            popup.id = 'win11-search-popup';
            document.body.appendChild(popup);

            // Tự động bắt mọi ô input tìm kiếm trên Taskbar
            document.addEventListener('input', (e) => {
                const inp = e.target;
                if (inp.tagName !== 'INPUT') return;
                const hint = (inp.placeholder + ' ' + inp.id + ' ' + inp.className).toLowerCase();
                if (hint.includes('tìm') || hint.includes('search')) {
                    this.render(inp.value);
                }
            }, true);

            // Bấm ra ngoài thì ẩn popup tìm kiếm
            document.addEventListener('click', (e) => {
                if (!e.target.closest('#win11-search-popup') && e.target.tagName !== 'INPUT') {
                    popup.classList.remove('show');
                }
            });
        },

        render(keyword) {
            this.init();
            const popup = document.getElementById('win11-search-popup');
            const q = (keyword || '').trim().toLowerCase();

            if (!q) {
                popup.classList.remove('show');
                return;
            }

            const matched = this.apps.filter(a => a.name.toLowerCase().includes(q) || a.id.includes(q));
            popup.innerHTML = '';

            const leftCol = createEl('div', 'search-results-left');
            leftCol.appendChild(createEl('div', '', 'Kết quả khớp nhất', { fontSize: '12px', color: '#aaa', marginBottom: '4px', fontWeight: '600' }));

            if (matched.length === 0) {
                leftCol.appendChild(createEl('div', '', 'Không tìm thấy "' + keyword + '"', { color: '#ccc', fontSize: '13px', padding: '10px' }));
                popup.appendChild(leftCol);
                popup.classList.add('show');
                return;
            }

            const rightCol = createEl('div', 'search-preview-right');
            const selectApp = (app) => {
                rightCol.innerHTML = '';
                const bigIcon = createEl('div', 'search-item-icon', app.icon, {
                    width: '54px', height: '54px', fontSize: '26px', background: app.color, marginBottom: '10px'
                });
                rightCol.append(
                    bigIcon,
                    createEl('div', '', app.name, { fontSize: '15px', fontWeight: '600' }),
                    createEl('div', '', app.type, { fontSize: '12px', color: '#aaa', marginBottom: '12px' })
                );

                const openBtn = createEl('button', 'search-action-btn', '📂 Mở (Open)');
                openBtn.onclick = () => {
                    popup.classList.remove('show');
                    this.launch(app.id, false);
                };
                rightCol.appendChild(openBtn);

                if (app.canAdmin) {
                    const adminBtn = createEl('button', 'search-action-btn admin-btn', '🛡️ Chạy với quyền Administrator');
                    adminBtn.onclick = () => {
                        popup.classList.remove('show');
                        this.launch(app.id, true);
                    };
                    rightCol.appendChild(adminBtn);
                }
            };

            matched.forEach((app, idx) => {
                const row = createEl('div', 'search-item' + (idx === 0 ? ' active' : ''));
                const iconBox = createEl('div', 'search-item-icon', app.icon, { background: app.color });
                const textBox = createEl('div');
                textBox.append(
                    createEl('div', '', app.name, { fontSize: '13px', fontWeight: '600', color: '#fff' }),
                    createEl('div', '', app.type, { fontSize: '11px', color: '#aaa' })
                );
                row.append(iconBox, textBox);

                row.onmouseenter = () => {
                    leftCol.querySelectorAll('.search-item').forEach(el => el.classList.remove('active'));
                    row.classList.add('active');
                    selectApp(app);
                };
                row.onclick = () => {
                    popup.classList.remove('show');
                    this.launch(app.id, false);
                };
                leftCol.appendChild(row);
            });
            selectApp(matched[0]);
popup.append(leftCol, rightCol);
popup.classList.add('show');
},
launch(id, isAdmin) {
if (id === 'powershell' || id === 'cmd') AdminTerminal.open(id, isAdmin);
if (id === 'store') MSStore.open();
if (id === 'taskview') TaskView.toggle();
}
};
WinSearch.init();
window.AdminTerminal = AdminTerminal;
window.WinSearch = WinSearch;
    // ================= 6. KHAY HỆ THỐNG (MŨI TÊN ^) & THANH ÂM LƯỢNG WIN 11 =================
        const SystemTray = {
        volume: 85,
        brightness: 100,

        createEl(tag, className, text, styles) {
            const node = document.createElement(tag);
            if (className) node.className = className;
            if (text) node.textContent = text;
            if (styles) Object.assign(node.style, styles);
            return node;
        },

        init() {
            this.buildOverflowPopup();
            this.buildQuickSettings();
            this.hookTrayButtons();

            document.addEventListener('pointerdown', (e) => {
                const ov = document.getElementById('win11-tray-overflow');
                const qs = document.getElementById('win11-quick-settings');
                if (ov && !e.target.closest('#win11-tray-overflow') && !e.target.closest('.tray-arrow-fixed')) {
                    ov.classList.remove('show');
                    document.querySelectorAll('.tray-arrow-fixed').forEach(b => b.classList.remove('rotated'));
                }
                if (qs && !e.target.closest('#win11-quick-settings') && !e.target.closest('[data-qs-trigger]')) {
                    qs.classList.remove('show');
                }
            });
        },

        buildOverflowPopup() {
            if (document.getElementById('win11-tray-overflow')) return;
            const box = this.createEl('div');
            box.id = 'win11-tray-overflow';

            const hiddenApps = [
                { name: 'Zalo', icon: '💬', color: '#0068ff' },
                { name: 'OneDrive - Chưa đăng nhập', icon: '☁️', color: '#9ca3af' },
                { name: 'Epic Games Launcher', icon: '🎮', color: '#e5e7eb' },
                { name: 'FxSound Audio Enhancer', icon: '🎚️', color: '#ef4444' },
                { name: 'Ollama Local AI', icon: '🦙', color: '#ffffff' },
                { name: 'Intel Graphics Command', icon: 'ℹ️', color: '#3b82f6' },
                { name: 'UniKeyNT (Bộ gõ Tiếng Việt)', icon: '🇻🇳', color: '#ef4444' },
                { name: 'Google Gemini', icon: '✦', color: '#60a5fa' },
                { name: 'Realtek Audio Console', icon: '📊', color: '#a3e635' },
                { name: 'Windows Update', icon: '🔄', color: '#38bdf8' },
                { name: 'Safely Remove Hardware', icon: '🔌', color: '#d1d5db' },
                { name: 'Windows Security - Đã bảo vệ', icon: '🛡️', color: '#34d399' },
                { name: 'Thiết bị Bluetooth', icon: 'ᛒ', color: '#60a5fa' }
            ];

            hiddenApps.forEach(app => {
                const item = this.createEl('div', 'tray-hidden-item', app.icon, { color: app.color });
                item.title = app.name;
                item.onclick = () => {
                    box.classList.remove('show');
                    if (app.name.includes('UniKey')) {
                        alert('UniKeyNT: Đang bật chế độ gõ Tiếng Việt (Unicode - Telex)');
                    } else if (app.name.includes('Security')) {
                        alert('Windows Security: Không phát hiện mối đe dọa nào.');
                    } else {
                        alert('Đang mở ứng dụng chạy ngầm: ' + app.name);
                    }
                };
                box.appendChild(item);
            });

            document.body.appendChild(box);
        },

        buildQuickSettings() {
            if (document.getElementById('win11-quick-settings')) return;
            const panel = this.createEl('div');
            panel.id = 'win11-quick-settings';

            const grid = this.createEl('div', 'qs-grid');
            const tiles = [
                { icon: '📶', label: 'Wi-Fi 5', active: true },
                { icon: 'ᛒ', label: 'Bluetooth', active: true },
                { icon: '✈️', label: 'Chế độ máy bay', active: false },
                { icon: '🔋', label: 'Tiết kiệm pin', active: false },
                { icon: '🌙', label: 'Ánh sáng đêm', active: false },
                { icon: '♿', label: 'Trợ năng', active: false }
            ];

            tiles.forEach(t => {
                const tile = this.createEl('div', 'qs-tile' + (t.active ? ' active' : ''));
                tile.append(this.createEl('span', '', t.icon, { fontSize: '16px' }), this.createEl('span', '', t.label));
                tile.onclick = () => tile.classList.toggle('active');
                grid.appendChild(tile);
            });

            const brightRow = this.createEl('div', 'qs-slider-row');
            const brightIcon = this.createEl('span', '', '☀️', { fontSize: '16px' });
            const brightSlider = this.createEl('input');
            brightSlider.type = 'range';
            brightSlider.min = '30';
            brightSlider.max = '100';
            brightSlider.value = String(this.brightness);
            const brightVal = this.createEl('span', '', this.brightness + '%', { fontSize: '12px', width: '34px', textAlign: 'right' });

            brightSlider.oninput = () => {
                this.brightness = Number(brightSlider.value);
                brightVal.textContent = this.brightness + '%';
                document.body.style.filter = 'brightness(' + (this.brightness / 100) + ')';
            };
            brightRow.append(brightIcon, brightSlider, brightVal);

            const volRow = this.createEl('div', 'qs-slider-row');
            const volIcon = this.createEl('span', '', '🔊', { fontSize: '16px', cursor: 'pointer' });
            const volSlider = this.createEl('input');
            volSlider.type = 'range';
            volSlider.min = '0';
            volSlider.max = '100';
            volSlider.value = String(this.volume);
            const volVal = this.createEl('span', '', this.volume + '%', { fontSize: '12px', width: '34px', textAlign: 'right' });

            volSlider.oninput = () => {
                this.volume = Number(volSlider.value);
                volVal.textContent = this.volume + '%';
                volIcon.textContent = this.volume === 0 ? '🔇' : (this.volume < 40 ? '🔉' : '🔊');
            };
            volIcon.onclick = () => {
                if (this.volume > 0) {
                    volSlider.dataset.prevVol = String(this.volume);
                    volSlider.value = '0';
                } else {
                    volSlider.value = volSlider.dataset.prevVol || '85';
                }
                volSlider.dispatchEvent(new Event('input'));
            };
            volRow.append(volIcon, volSlider, volVal);

            panel.append(grid, brightRow, volRow);
            document.body.appendChild(panel);
        },

        hookTrayButtons() {
            // Tự động tìm và sửa ký tự '>' thành mũi tên hướng lên '^' chuẩn Win 11
            const scan = () => {
                const candidates = document.querySelectorAll('#taskbar span, #taskbar button, #taskbar div, .taskbar span, .taskbar button, .tray-icon');
                candidates.forEach(el => {
                    if (el.children.length === 0 && el.textContent.trim() === '>') {
                        el.textContent = '⌃';
                        el.style.fontSize = '15px';
                        el.style.fontWeight = 'bold';
                        const btn = el.closest('button, div, span');
                        btn.classList.add('tray-arrow-fixed');
                        btn.onclick = (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const ov = document.getElementById('win11-tray-overflow');
                            const qs = document.getElementById('win11-quick-settings');
                            if (qs) qs.classList.remove('show');
                            ov.classList.toggle('show');
                            btn.classList.toggle('rotated');
                        };
                    }

                    // Gắn mở bảng Âm thanh & Wi-Fi khi bấm vào cụm icon Loa / Wi-Fi ở góc phải
                    const hint = (el.id + ' ' + el.className + ' ' + (el.title || '')).toLowerCase();
                    if (hint.includes('volume') || hint.includes('sound') || hint.includes('audio') || hint.includes('wifi') || hint.includes('network')) {
                        const trigger = el.closest('button, .tray-group, .quick-settings-btn') || el;
                        if (!trigger.dataset.qsTrigger) {
                            trigger.dataset.qsTrigger = '1';
                            trigger.onclick = (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const ov = document.getElementById('win11-tray-overflow');
                                const qs = document.getElementById('win11-quick-settings');
                                if (ov) ov.classList.remove('show');
                                qs.classList.toggle('show');
                            };
                        }
                    }
                });
            };

            scan();
            setTimeout(scan, 600);
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => SystemTray.init());
    } else {
        SystemTray.init();
    }
    window.SystemTray = SystemTray;



