(function () {
  const PRIV_KEY = "win11_26h2_privacy_page_v1";

  const sections = [
    {
      heading: "Cài đặt về quyền riêng tư cốt lõi",
      rows: [
        { id: "location", badge: "VT", title: "Vị trí", mode: "avail", defaultOn: true },
        { id: "camera", badge: "CM", title: "Camera", mode: "avail", defaultOn: true },
        { id: "mic", badge: "MC", title: "Micrô", mode: "avail", defaultOn: true },
      ],
    },
    {
      heading: "Bảo mật",
      rows: [
        {
          id: "defender",
          badge: "BM",
          title: "Bảo mật Windows",
          desc: "Tính năng chống vi-rút, trình duyệt, tường lửa và bảo vệ mạng cho thiết bị của bạn",
        },
        {
          id: "encryption",
          badge: "MH",
          title: "Mã hóa thiết bị",
          desc: "Giúp bảo vệ các tệp của bạn khỏi bị truy cập chưa được ủy quyền",
          mode: "toggle",
          defaultOn: false,
        },
        {
          id: "passkey",
          badge: "MK",
          title: "Mã khóa",
          desc: "Dịch vụ passkey và cài đặt đồng bộ",
        },
      ],
    },
    {
      heading: "Thông tin của bạn",
      rows: [
        {
          id: "findDevice",
          badge: "TB",
          title: "Tìm thiết bị",
          desc: "Theo dõi thiết bị của bạn nếu bạn nghĩ rằng bạn đã mất thiết bị",
          mode: "toggle",
          defaultOn: false,
        },
        {
          id: "offers",
          badge: "ĐX",
          title: "Đề xuất & ưu đãi",
          desc: "Ưu đãi cá nhân hóa, cải thiện kết quả Bắt đầu và tìm kiếm, gợi ý cài đặt, ID quảng cáo",
        },
        {
          id: "dict",
          badge: "TĐ",
          title: "Từ điển tùy chỉnh",
          mode: "toggle",
          defaultOn: true,
        },
        { id: "acctInfo", badge: "TK", title: "Thông tin tài khoản" },
        { id: "contacts", badge: "DB", title: "Danh bạ" },
        { id: "calendar", badge: "LC", title: "Lịch" },
        { id: "tasks", badge: "TV", title: "Tác vụ" },
        {
          id: "searchPerm",
          badge: "TK",
          title: "Tìm kiếm",
          desc: "Lịch sử tìm kiếm, ứng dụng tìm kiếm, tìm kiếm nội dung đám mây, lập chỉ mục tìm kiếm",
        },
        {
          id: "textGen",
          badge: "VB",
          title: "Tạo văn bản và hình ảnh",
          desc: "Tạo hình ảnh và văn bản trên thiết bị",
        },
        { id: "shotBorder", badge: "ĐV", title: "Đường viền ảnh chụp màn hình" },
        { id: "screenshots", badge: "AC", title: "Ảnh chụp màn hình và quay phim màn hình" },
      ],
    },
    {
      heading: "Truyền thông",
      rows: [
        {
          id: "voiceWake",
          badge: "GN",
          title: "Kích hoạt bằng giọng nói",
          desc: "Kích hoạt bằng giọng nói, nói để đánh thức trợ lý",
        },
        { id: "email", badge: "EM", title: "Email" },
        { id: "messaging", badge: "NT", title: "Nhắn tin" },
        { id: "calls", badge: "CG", title: "Cuộc gọi" },
        { id: "callHistory", badge: "NK", title: "Nhật ký cuộc gọi" },
        { id: "speech", badge: "GN", title: "Giọng nói" },
      ],
    },
    {
      heading: "Truy cập tệp",
      rows: [
        { id: "fileSystem", badge: "HT", title: "Hệ thống tệp" },
        { id: "downloads", badge: "TX", title: "Tải xuống" },
        { id: "documents", badge: "TL", title: "Tài liệu" },
        { id: "pictures", badge: "HA", title: "Hình ảnh" },
        { id: "music", badge: "NH", title: "Nhạc" },
        { id: "videos", badge: "VD", title: "Video" },
      ],
    },
    {
      heading: "Hệ thống",
      rows: [
        { id: "diag", badge: "CĐ", title: "Chẩn đoán và phản hồi" },
        { id: "appDiag", badge: "CĐ", title: "Chẩn đoán ứng dụng" },
        { id: "notifications", badge: "TB", title: "Thông báo" },
        { id: "radios", badge: "RD", title: "Radio" },
        { id: "otherDevices", badge: "TB", title: "Các thiết bị khác" },
        { id: "autoDownloads", badge: "TD", title: "Lượt tải xuống tệp tự động" },
        { id: "foregroundText", badge: "VB", title: "Văn bản truy nhập ở tiền cảnh" },
      ],
    },
  ];

  function buildDefaults() {
    const map = {};
    sections.forEach((sec) => {
      sec.rows.forEach((r) => {
        if (r.mode) map[r.id] = Boolean(r.defaultOn);
      });
    });
    return map;
  }

  function loadPriv() {
    try {
      const raw = localStorage.getItem(PRIV_KEY);
      return raw ? Object.assign(buildDefaults(), JSON.parse(raw)) : buildDefaults();
    } catch {
      return buildDefaults();
    }
  }

  const privState = loadPriv();

  function savePriv() {
    try {
      localStorage.setItem(PRIV_KEY, JSON.stringify(privState));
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

  function statusText(rowDef) {
    if (!rowDef.mode) return "";
    const isOn = Boolean(privState[rowDef.id]);
    if (rowDef.mode === "avail") {
      return isOn ? "Có sẵn" : "Đã tắt";
    }
    return isOn ? "Bật" : "Tắt";
  }

  function renderPrivacyPage(main) {
    main.textContent = "";
    main.appendChild(el("h2", "stg-heading", "Quyền riêng tư và bảo mật"));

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
        const stateBadge = el("span", "stg-card-sub", statusText(r));
        right.appendChild(stateBadge);
        right.appendChild(el("span", "stg-chevron", ">"));

        btn.appendChild(left);
        btn.appendChild(right);

        btn.addEventListener("click", () => {
          if (r.mode) {
            privState[r.id] = !privState[r.id];
            stateBadge.textContent = statusText(r);
            savePriv();
            return;
          }
          if (r.id === "defender" && typeof window.runSystemCommand === "function") {
            window.runSystemCommand("tpm.msc");
          }
        });

        list.appendChild(btn);
      });

      main.appendChild(list);
    });
  }

  function bindShell(shell) {
    if (!shell || shell.dataset.privBound === "1") return;
    shell.dataset.privBound = "1";
    const main = shell.querySelector(".stg-main");
    if (!main) return;

    shell.addEventListener("click", (e) => {
      const navBtn = e.target.closest(".stg-nav-item");
      if (!navBtn) return;
      const label = navBtn.textContent.trim();
      if (label === "Quyền riêng tư" || label === "Quyền riêng tư và bảo mật") {
        setTimeout(() => renderPrivacyPage(main), 0);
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
})();
