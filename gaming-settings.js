(function () {
  const GAME_KEY = "win11_26h2_gaming_v1";

  const defaults = {
    xboxMode: true,
    xboxTips: true,
    gameBar: true,
    capturePath: "Video\\Captures",
    captureAudio: true,
    gameMode: false,
  };

  function loadGaming() {
    try {
      const raw = localStorage.getItem(GAME_KEY);
      return raw ? Object.assign({}, defaults, JSON.parse(raw)) : Object.assign({}, defaults);
    } catch {
      return Object.assign({}, defaults);
    }
  }

  const gameState = loadGaming();

  function saveGaming() {
    try {
      localStorage.setItem(GAME_KEY, JSON.stringify(gameState));
    } catch {
      /* bỏ qua nếu bộ nhớ đầy */
    }
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function makeSwitchRow(title, desc, isOn, onFlip) {
    const row = el("div", "wu-drawer-row");
    const txt = el("div");
    txt.appendChild(el("div", "stgp-row-title", title));
    if (desc) txt.appendChild(el("div", "stgp-row-desc", desc));

    const right = el("div", "stg-switch-wrap");
    right.appendChild(el("span", null, isOn ? "Bật" : "Tắt"));
    const sw = el("button", "qp-switch" + (isOn ? " on" : ""));
    sw.type = "button";
    sw.addEventListener("click", (e) => {
      e.stopPropagation();
      onFlip();
    });
    right.appendChild(sw);

    row.appendChild(txt);
    row.appendChild(right);
    return row;
  }

  const rowDefs = [
    {
      id: "xbox",
      badge: "XB",
      title: "Chế độ XBOX",
      desc: "Bật, gợi ý điều khiển trợ năng",
    },
    {
      id: "gamebar",
      badge: "GB",
      title: "Game Bar",
      desc: "Bộ điều khiển và phím tắt",
    },
    {
      id: "captures",
      badge: "BG",
      title: "Bản ghi màn hình",
      desc: "Vị trí lưu, tùy chọn ghi",
    },
    {
      id: "gamemode",
      badge: "TC",
      title: "Chế độ Trò chơi",
      desc: "Tối ưu hóa PC của bạn để phát",
    },
  ];

  function renderGamingPage(main) {
    let expandedId = "";

    function paint() {
      main.textContent = "";
      main.appendChild(el("h2", "stg-heading", "Chơi trò chơi"));

      const list = el("div", "stgp-list");

      rowDefs.forEach((def) => {
        const isOpen = expandedId === def.id;
        const btn = el("button", "stgp-row wu-click-row");
        btn.type = "button";

        const left = el("div", "stgp-row-left");
        left.appendChild(el("span", "stgp-badge", def.badge));
        const txt = el("div", "stgp-row-text");
        txt.appendChild(el("div", "stgp-row-title", def.title));
        txt.appendChild(el("div", "stgp-row-desc", def.desc));
        left.appendChild(txt);

        btn.appendChild(left);
        btn.appendChild(el("span", "stg-chevron", isOpen ? "v" : ">"));
        btn.addEventListener("click", () => {
          expandedId = isOpen ? "" : def.id;
          paint();
        });
        list.appendChild(btn);

        if (isOpen) {
          const drawer = el("div", "wu-drawer");

          if (def.id === "xbox") {
            drawer.appendChild(
              makeSwitchRow("Chế độ XBOX", "Kích hoạt giao diện điều khiển toàn màn hình", gameState.xboxMode, () => {
                gameState.xboxMode = !gameState.xboxMode;
                saveGaming();
                paint();
              })
            );
            drawer.appendChild(
              makeSwitchRow("Gợi ý điều khiển trợ năng", "Hiện chú thích nút tay cầm khi điều hướng", gameState.xboxTips, () => {
                gameState.xboxTips = !gameState.xboxTips;
                saveGaming();
                paint();
              })
            );
          } else if (def.id === "gamebar") {
            drawer.appendChild(
              makeSwitchRow(
                "Cho phép bộ điều khiển mở Game Bar",
                "Phím tắt mô phỏng: Win + G",
                gameState.gameBar,
                () => {
                  gameState.gameBar = !gameState.gameBar;
                  saveGaming();
                  paint();
                }
              )
            );
          } else if (def.id === "captures") {
            const pathRow = el("div", "wu-drawer-row");
            const pathTxt = el("div");
            pathTxt.appendChild(el("div", "stgp-row-title", "Vị trí lưu bản ghi"));
            pathTxt.appendChild(el("div", "stgp-row-desc", gameState.capturePath));
            pathRow.appendChild(pathTxt);
            drawer.appendChild(pathRow);

            drawer.appendChild(
              makeSwitchRow("Ghi âm khi quay màn hình", "Lưu kèm âm thanh hệ thống", gameState.captureAudio, () => {
                gameState.captureAudio = !gameState.captureAudio;
                saveGaming();
                paint();
              })
            );
          } else if (def.id === "gamemode") {
            drawer.appendChild(
              makeSwitchRow(
                "Chế độ Trò chơi",
                "Giảm hiệu ứng nền để giữ khung hình ổn định hơn",
                gameState.gameMode,
                () => {
                  gameState.gameMode = !gameState.gameMode;
                  document.body.classList.toggle("lite-mode", gameState.gameMode);
                  saveGaming();
                  paint();
                }
              )
            );
          }

          list.appendChild(drawer);
        }
      });

      main.appendChild(list);
    }

    paint();
  }

  function bindShell(shell) {
    if (!shell || shell.dataset.gameBound === "1") return;
    shell.dataset.gameBound = "1";
    const main = shell.querySelector(".stg-main");
    if (!main) return;

    shell.addEventListener("click", (e) => {
      const navBtn = e.target.closest(".stg-nav-item");
      if (!navBtn) return;
      if (navBtn.textContent.trim() === "Chơi trò chơi") {
        setTimeout(() => renderGamingPage(main), 0);
      }
    });
  }

  const origBuildSettings = window.buildSettings;
  if (typeof origBuildSettings === "function") {
    window.buildSettings = function () {
      const shell = origBuildSettings();
      bindShell(shell);
      return shell;
    };
  }

  document.querySelectorAll(".stg-shell").forEach(bindShell);
  if (gameState.gameMode) {
    document.body.classList.add("lite-mode");
  }
})();
