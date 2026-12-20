(function () {
  const ACC_KEY = "win11_26h2_accessibility_v1";

  const sections = [
    {
      heading: "Thị lực",
      rows: [
        {
          id: "textSize",
          badge: "AA",
          title: "Kích cỡ văn bản",
          desc: "Kích cỡ văn bản xuất hiện trên Windows và các ứng dụng của bạn",
          toggle: true,
          onLabel: "115%",
          offLabel: "100%",
        },
        {
          id: "visualEffects",
          badge: "HQ",
          title: "Hiệu ứng trực quan",
          desc: "Thanh cuộn, độ trong suốt, hiệu ứng động, thời gian chờ thông báo",
          toggle: true,
          onLabel: "Tối giản",
          offLabel: "Mặc định",
        },
        {
          id: "screenTint",
          badge: "SĐ",
          title: "Sắc độ màn hình",
          desc: "Thêm lớp phủ màu tinh tế để làm cho màn hình của bạn thoải mái hơn khi xem",
          toggle: true,
          onLabel: "Bật",
          offLabel: "Tắt",
        },
      ],
    },
    {
      heading: "Nhìn",
      rows: [
        {
          id: "pointerTouch",
          badge: "CT",
          title: "Con trỏ chuột và cảm ứng",
          desc: "Màu, kích cỡ con trỏ chuột",
        },
        {
          id: "magnifier",
          badge: "KL",
          title: "Kính lúp",
          desc: "Kính lúp đọc, tăng độ thu phóng",
          toggle: true,
          onLabel: "110%",
          offLabel: "Tắt",
        },
        {
          id: "colorFilter",
          badge: "LM",
          title: "Bộ lọc màu",
          desc: "Bộ lọc mù, tỉ lệ xám, đảo ngược",
          toggle: true,
          onLabel: "Xám",
          offLabel: "Tắt",
        },
        {
          id: "contrast",
          badge: "TP",
          title: "Các chủ đề tương phản",
          desc: "Chủ đề màu cho tầm nhìn thấp, nhạy cảm ánh sáng",
          toggle: true,
          onLabel: "Cao",
          offLabel: "Tắt",
        },
        {
          id: "narrator",
          badge: "TT",
          title: "Tường thuật viên",
          desc: "Thoại, diễn giải, bàn phím, chữ nổi",
        },
      ],
    },
    {
      heading: "Tầm nhìn",
      rows: [
        {
          id: "textCursor",
          badge: "|Ab",
          title: "Con trỏ văn bản",
          desc: "Giao diện và độ dày, chỉ báo con trỏ văn bản",
        },
      ],
    },
    {
      heading: "Nghe",
      rows: [
        {
          id: "audio",
          badge: "AT",
          title: "Âm thanh",
          desc: "Âm thanh đơn, thông báo âm thanh",
        },
        {
          id: "hearingDevices",
          badge: "TN",
          title: "Thiết bị nghe",
          desc: "Cài đặt trước, kiểm soát âm thanh môi trường, định tuyến âm thanh",
        },
        {
          id: "captions",
          badge: "CC",
          title: "Chú thích",
          desc: "Kiểu, chú thích trực tiếp",
          toggle: true,
          onLabel: "Bật",
          offLabel: "Tắt",
        },
      ],
    },
    {
      heading: "Tương tác",
      rows: [
        {
          id: "speech",
          badge: "GN",
          title: "Giọng nói",
          desc: "Truy nhập bằng giọng nói, nhập bằng giọng nói",
        },
        {
          id: "keyboard",
          badge: "BP",
          title: "Bàn phím",
          desc: "Các phím Sticky, Filter và phím bật tắt, bàn phím trên màn hình",
        },
        {
          id: "mouse",
          badge: "CH",
          title: "Chuột",
          desc: "Phím điều khiển chuột, tốc độ, tăng tốc",
        },
        {
          id: "eyeControl",
          badge: "ĐM",
          title: "Điều khiển bằng mắt",
          desc: "Công cụ theo dõi mắt, chuyển văn bản sang tiếng nói",
        },
      ],
    },
  ];

  function loadAcc() {
    try {
      const raw = localStorage.getItem(ACC_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  const accState = loadAcc();

  function saveAcc() {
    try {
      localStorage.setItem(ACC_KEY, JSON.stringify(accState));
    } catch {
      /* bỏ qua nếu bộ nhớ đầy */
    }
  }

  function applyDesktopEffects() {
    const desktop = document.getElementById("w11-desktop");
    if (!desktop) return;

    const filters = [];
    if (accState.colorFilter) filters.push("grayscale(1)");
    if (accState.screenTint) filters.push("sepia(0.22)");
    if (accState.contrast) filters.push("contrast(1.28)");
    desktop.style.filter = filters.join(" ");

    document.body.classList.toggle("lite-mode", Boolean(accState.visualEffects));
    desktop.style.fontSize = accState.textSize ? "115%" : "";
    desktop.style.zoom = accState.magnifier ? "1.08" : "";
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function badgeLabel(rowDef) {
    if (!rowDef.toggle) return "";
    return accState[rowDef.id] ? rowDef.onLabel : rowDef.offLabel;
  }

  function renderAccessibilityPage(main) {
    main.textContent = "";
    main.appendChild(el("h2", "stg-heading", "Trợ năng"));

    sections.forEach((sec) => {
      main.appendChild(el("div", "wu-sec-title", sec.heading));
      const list = el("div", "stgp-list");

      sec.rows.forEach((r) => {
        const btn = el("button", "stgp-row wu-click-row");
        btn.type = "button";

        const left = el("div", "stgp-row-left");
        left.appendChild(el("span", "stgp-badge", r.badge));
        const txt = el("div", "stgp-row-text");
        txt.appendChild(el("div", "stgp-row-title", r.title));
        if (r.desc) {
          txt.appendChild(el("div", "stgp-row-desc", r.desc));
        }
        left.appendChild(txt);

        const right = el("div", "stgp-row-right");
        const stateText = el("span", "stg-card-sub", badgeLabel(r));
        right.appendChild(stateText);
        right.appendChild(el("span", "stg-chevron", ">"));

        btn.appendChild(left);
        btn.appendChild(right);

        btn.addEventListener("click", () => {
          if (!r.toggle) return;
          accState[r.id] = !accState[r.id];
          stateText.textContent = badgeLabel(r);
          saveAcc();
          applyDesktopEffects();
        });

        list.appendChild(btn);
      });

      main.appendChild(list);
    });
  }

  function bindShell(shell) {
    if (!shell || shell.dataset.accBound === "1") return;
    shell.dataset.accBound = "1";
    const main = shell.querySelector(".stg-main");
    if (!main) return;

    shell.addEventListener("click", (e) => {
      const navBtn = e.target.closest(".stg-nav-item");
      if (!navBtn) return;
      if (navBtn.textContent.trim() === "Trợ năng") {
        setTimeout(() => renderAccessibilityPage(main), 0);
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
  applyDesktopEffects();
})();
