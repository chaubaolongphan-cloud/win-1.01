(function () {
  const STATE_KEY = "win11_26h2_state_v1";
  const SVG_NS = "http://" + "www.w3.org" + "/2000/svg";
  const setupScreen = document.getElementById("w11-setup");
  const desktopScreen = document.getElementById("w11-desktop");
  if (!setupScreen || !desktopScreen) return;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    return node;
  }

  function makeGlobeIcon() {
    const svg = svgEl("svg", {
      viewBox: "0 0 120 120",
      width: 112,
      height: 112,
      class: "wz-globe",
      "aria-hidden": "true",
    });
    svg.appendChild(svgEl("circle", { cx: 60, cy: 60, r: 46, fill: "#2563eb" }));
    svg.appendChild(svgEl("path", { d: "M34 40c10-6 22-4 28 4 5 7 1 16-6 20-8 4-10 14-6 22-12-6-20-19-20-32 0-5 1-10 4-14Z", fill: "#60a5fa" }));
    svg.appendChild(svgEl("path", { d: "M72 34c11 5 20 15 22 28-6-2-12-1-16 4-5 6-2 15 3 20-7 5-14 7-22 7 3-9 2-18 6-26 4-9 1-22 7-33Z", fill: "#4f46e5" }));
    svg.appendChild(svgEl("polygon", { points: "58,56 96,42 74,78 68,62", fill: "#e0f2fe" }));
    return svg;
  }

  const oldCard = setupScreen.querySelector(".setup-card");
  if (oldCard) oldCard.hidden = true;

  const data = {
    lang: "English (United States)",
    format: "Vietnamese (Vietnam)",
    keyboard: "US",
    productKey: "",
    installType: "custom",
    selectedDisk: "p3",
    country: "Vietnam",
    secondKeyboard: "Skip",
    network: "MindX Space (Connected)",
    host: "WIN11PRO-26H2",
    usage: "personal",
    user: "Bao Long",
    theme: "dark",
    privacy: {
      location: false,
      findDevice: false,
      diagnostics: false,
      inking: false,
      tailored: false,
      ads: false,
    },
  };

  let partitions = [
    { id: "p1", name: "Drive 0 Partition 1: System Reserved", total: "100.0 MB", free: "69.0 MB", type: "System", usable: false },
    { id: "p2", name: "Drive 0 Partition 2", total: "45.5 GB", free: "36.3 GB", type: "Primary", usable: true },
    { id: "p3", name: "Drive 0 Partition 3", total: "224.0 GB", free: "224.0 GB", type: "Primary", usable: true },
  ];

  const countries = [
    "Uganda",
    "Ukraine",
    "United Arab Emirates",
    "United Kingdom",
    "United States",
    "Vietnam",
  ];

  const privacyItems = [
    ["location", "Location", "Allow apps to use device location"],
    ["findDevice", "Find my device", "Track device location if lost"],
    ["diagnostics", "Diagnostic data", "Send required diagnostic data only"],
    ["inking", "Inking & typing", "Improve typing and handwriting suggestions"],
    ["tailored", "Tailored experiences", "Use diagnostic data for tips"],
    ["ads", "Advertising ID", "Let apps show personalized ads"],
  ];

  /* Các bước: lang -> install -> key -> type -> disk -> installing -> country -> kb2 -> net -> host -> usage -> account -> privacy -> final */
  const order = [
    "lang",
    "install",
    "key",
    "type",
    "disk",
    "installing",
    "country",
    "kb2",
    "net",
    "host",
    "usage",
    "account",
    "privacy",
    "final",
  ];

  let curIdx = 0;
  let activeTimer = null;

  const root = el("div", "wz-stage");
  setupScreen.appendChild(root);

  function go(stepName) {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    const found = order.indexOf(stepName);
    if (found !== -1) curIdx = found;
    render();
  }

  function makeSelect(options, value, onChange) {
    const sel = document.createElement("select");
    sel.className = "wz-select";
    options.forEach((optVal) => {
      const o = el("option", null, optVal);
      o.value = optVal;
      sel.appendChild(o);
    });
    sel.value = value;
    sel.addEventListener("change", () => onChange(sel.value));
    return sel;
  }

  function makeWinPeWindow(titleText, darkPurple) {
    const win = el("div", "wz-pe-win" + (darkPurple ? " purple" : " light"));
    const bar = el("div", "wz-pe-bar");
    bar.appendChild(el("span", null, titleText));
    const close = el("button", "wz-pe-x", "X");
    close.type = "button";
    close.addEventListener("click", () => go("install"));
    bar.appendChild(close);
    win.appendChild(bar);
    return win;
  }

  function makeOobeCard(headingText, leftVisual, bodyBuilder, footerButtons) {
    setupScreen.className = "screen setup-screen active wz-bg-oobe";
    const card = el("div", "wz-oobe-card");
    const left = el("div", "wz-oobe-left");
    left.appendChild(leftVisual);

    const right = el("div", "wz-oobe-right");
    right.appendChild(el("h2", "wz-oobe-title", headingText));
    const inner = el("div", "wz-oobe-body");
    bodyBuilder(inner);
    right.appendChild(inner);

    const foot = el("div", "wz-oobe-foot");
    footerButtons.forEach((b) => foot.appendChild(b));
    right.appendChild(foot);

    card.appendChild(left);
    card.appendChild(right);
    root.appendChild(card);
  }

  function makeOobeBtn(text, isPrimary, onClick) {
    const b = el("button", "wz-oobe-btn" + (isPrimary ? " primary" : ""), text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function render() {
    root.textContent = "";
    const step = order[curIdx];

    if (step === "lang") {
      setupScreen.className = "screen setup-screen active wz-bg-purple";
      const win = makeWinPeWindow("Windows Setup", true);
      const body = el("div", "wz-pe-purple-body");
      body.appendChild(el("div", "wz-brand", "Windows"));

      const form = el("div", "wz-pe-grid");
      [
        ["Language to install:", ["English (United States)", "Tiếng Việt (Vietnam)"], data.lang, (v) => { data.lang = v; }],
        ["Time and currency format:", ["Vietnamese (Vietnam)", "English (United States)"], data.format, (v) => { data.format = v; }],
        ["Keyboard or input method:", ["US", "Vietnamese Telex", "Vietnamese VNI"], data.keyboard, (v) => { data.keyboard = v; }],
      ].forEach(([lbl, opts, val, cb]) => {
        form.appendChild(el("label", "wz-pe-lbl", lbl));
        form.appendChild(makeSelect(opts, val, cb));
      });
      body.appendChild(form);
      body.appendChild(el("p", "wz-pe-note", "Enter your language and other preferences and click \"Next\" to continue."));

      const foot = el("div", "wz-pe-foot-between");
      foot.appendChild(el("span", "wz-pe-copy", "Windows 11 Pro 26H2 Setup"));
      const nextBtn = el("button", "wz-classic-btn", "Next");
      nextBtn.type = "button";
      nextBtn.addEventListener("click", () => go("install"));
      foot.appendChild(nextBtn);
      body.appendChild(foot);

      win.appendChild(body);
      root.appendChild(win);
      return;
    }

    if (step === "install") {
      setupScreen.className = "screen setup-screen active wz-bg-purple";
      const win = makeWinPeWindow("Windows Setup", true);
      const body = el("div", "wz-pe-purple-body wz-center-col");
      body.appendChild(el("div", "wz-brand", "Windows"));

      const installBtn = el("button", "wz-install-now", "Install now");
      installBtn.type = "button";
      installBtn.addEventListener("click", () => go("key"));
      body.appendChild(installBtn);

      const foot = el("div", "wz-pe-foot-between");
      const repair = el("button", "wz-link-light", "Repair your computer");
      repair.type = "button";
      repair.addEventListener("click", () => go("lang"));
      foot.appendChild(repair);
      foot.appendChild(el("span", "wz-pe-copy", "Build 28000"));
      body.appendChild(foot);

      win.appendChild(body);
      root.appendChild(win);
      return;
    }

    if (step === "key") {
      setupScreen.className = "screen setup-screen active wz-bg-purple";
      const win = makeWinPeWindow("Windows Setup", false);
      const body = el("div", "wz-pe-light-body");
      body.appendChild(el("h2", "wz-pe-heading", "Activate Windows"));
      body.appendChild(
        el(
          "p",
          "wz-pe-desc",
          "If this is the first time you're installing Windows on this PC, enter a valid product key (XXXXX-XXXXX-XXXXX-XXXXX-XXXXX), or skip to activate later."
        )
      );
      const keyInp = document.createElement("input");
      keyInp.type = "text";
      keyInp.className = "wz-key-input";
      keyInp.placeholder = "XXXXX-XXXXX-XXXXX-XXXXX-XXXXX";
      keyInp.value = data.productKey;
      keyInp.addEventListener("input", () => { data.productKey = keyInp.value; });
      body.appendChild(keyInp);

      const foot = el("div", "wz-pe-foot-end");
      const noKey = el("button", "wz-link-blue", "I don't have a product key");
      noKey.type = "button";
      noKey.addEventListener("click", () => go("type"));
      const next = el("button", "wz-classic-btn", "Next");
      next.type = "button";
      next.addEventListener("click", () => go("type"));
      foot.appendChild(noKey);
      foot.appendChild(next);
      body.appendChild(foot);

      win.appendChild(body);
      root.appendChild(win);
      return;
    }

    if (step === "type") {
      setupScreen.className = "screen setup-screen active wz-bg-purple";
      const win = makeWinPeWindow("Windows Setup", false);
      const body = el("div", "wz-pe-light-body");
      body.appendChild(el("h2", "wz-pe-heading", "Which type of installation do you want?"));

      const opt1 = el("button", "wz-type-box");
      opt1.type = "button";
      opt1.appendChild(el("strong", null, "Upgrade: Install Windows and keep files, settings, and applications"));
      opt1.appendChild(el("span", null, "Files, settings, and applications are moved to Windows with this option."));
      opt1.addEventListener("click", () => {
        data.installType = "upgrade";
        go("disk");
});
const opt2 = el("button", "wz-type-box");
opt2.type = "button";
opt2.appendChild(el("strong", null, "Custom: Install Windows only (advanced)"));
opt2.appendChild(el("span", null, "Files, settings, and applications aren't moved. Allows changing partitions and drives."));
opt2.addEventListener("click", () => {
data.installType = "custom";
go("disk");
});
body.appendChild(opt1);
body.appendChild(opt2);
win.appendChild(body);
root.appendChild(win);
return;
}
if (step === "disk") {
setupScreen.className = "screen setup-screen active wz-bg-purple";
const win = makeWinPeWindow("Windows Setup", false);
const body = el("div", "wz-pe-light-body");
body.appendChild(el("h2", "wz-pe-heading", "Where do you want to install Windows?"));
const table = el("div", "wz-disk-table");
const head = el("div", "wz-disk-row wz-disk-head");
["Name", "Total size", "Free space", "Type"].forEach((t) => head.appendChild(el("span", null, t)));
table.appendChild(head);
partitions.forEach((p) => {
const row = el("button", "wz-disk-row" + (data.selectedDisk === p.id ? " active" : ""));
row.type = "button";
row.appendChild(el("span", null, p.name));
row.appendChild(el("span", null, p.total));
row.appendChild(el("span", null, p.free));
row.appendChild(el("span", null, p.type));
row.addEventListener("click", () => {
data.selectedDisk = p.id;
render();
});
table.appendChild(row);
});
body.appendChild(table);
const tools = el("div", "wz-disk-tools");
[
["Refresh", () => render()],
[
"Delete",
() => {
const target = partitions.find((p) => p.id === data.selectedDisk);
if (target && target.usable) {
target.name = "Drive 0 Unallocated Space";
target.free = target.total;
target.type = "Unallocated";
render();
}
},
],
[
"Format",
() => {
const target = partitions.find((p) => p.id === data.selectedDisk);
if (target && target.usable) {
target.free = target.total;
target.type = "Primary";
render();
}
},
],
[
"New",
() => {
const target = partitions.find((p) => p.id === data.selectedDisk);
if (target && target.type === "Unallocated") {
target.name = "Drive 0 Partition " + partitions.length;
target.type = "Primary";
render();
}
},
],
].forEach(([lbl, handler]) => {
const tb = el("button", "wz-link-blue", lbl);
tb.type = "button";
tb.addEventListener("click", handler);
tools.appendChild(tb);
});
body.appendChild(tools);
const foot = el("div", "wz-pe-foot-end");
const back = el("button", "wz-classic-btn", "Back");
back.type = "button";
back.addEventListener("click", () => go("type"));
const next = el("button", "wz-classic-btn", "Next");
next.type = "button";
next.addEventListener("click", () => go("installing"));
foot.appendChild(back);
foot.appendChild(next);
body.appendChild(foot);
win.appendChild(body);
root.appendChild(win);
return;
}
if (step === "installing") {
setupScreen.className = "screen setup-screen active wz-bg-purple";
const win = makeWinPeWindow("Windows Setup", false);
const body = el("div", "wz-pe-light-body");
body.appendChild(el("h2", "wz-pe-heading", "Installing Windows"));
body.appendChild(el("div", "wz-pe-desc", "Status"));
const steps = [
"Copying Windows files",
"Getting files ready for installation",
"Installing features",
"Installing updates",
"Finishing up",
];
let done = 1;
let pct = 12;
const list = el("div", "wz-status-list");
body.appendChild(list);
function drawStatus() {
list.textContent = "";
steps.forEach((lbl, idx) => {
const line = el("div", "wz-status-line");
if (idx < done) {
line.textContent = "✓  " + lbl;
line.classList.add("done");
} else if (idx === done) {
line.textContent = lbl + (idx === 1 ? " (" + pct + "%)" : "");
line.classList.add("active");
} else {
line.textContent = lbl;
}
list.appendChild(line);
});
}
drawStatus();
activeTimer = setInterval(() => {
if (done === 1 && pct < 100) {
pct += 22;
if (pct > 100) pct = 100;
if (pct === 100) done = 2;
} else {
done += 1;
}
drawStatus();
if (done >= steps.length) {
clearInterval(activeTimer);
activeTimer = null;
setTimeout(() => go("country"), 350);
}
}, 340);
win.appendChild(body);
root.appendChild(win);
return;
}
if (step === "country") {
makeOobeCard(
"Is this the right country or region?",
makeGlobeIcon(),
(box) => {
countries.forEach((c) => {
const row = el("button", "wz-list-item" + (data.country === c ? " active" : ""), c);
row.type = "button";
row.addEventListener("click", () => {
data.country = c;
render();
});
box.appendChild(row);
});
},
[makeOobeBtn("Yes", true, () => go("kb2"))]
);
return;
}
if (step === "kb2") {
makeOobeCard(
"Want to add a second keyboard layout?",
makeGlobeIcon(),
(box) => {
["Skip", "Vietnamese Telex", "Vietnamese VNI"].forEach((item) => {
const row = el("button", "wz-list-item" + (data.secondKeyboard === item ? " active" : ""), item);
row.type = "button";
row.addEventListener("click", () => {
data.secondKeyboard = item;
render();
});
box.appendChild(row);
});
},
[
makeOobeBtn("Back", false, () => go("country")),
makeOobeBtn("Add layout", true, () => go("net")),
]
);
return;
}
if (step === "net") {
makeOobeCard(
"Let's connect you to a network",
makeGlobeIcon(),
(box) => {
["MindX Space (Connected)", "Wi-Fi 5 GHz", "Ethernet", "I don't have internet"].forEach((net) => {
const row = el("button", "wz-list-item" + (data.network === net ? " active" : ""), net);
row.type = "button";
row.addEventListener("click", () => {
data.network = net;
render();
});
box.appendChild(row);
});
},
[
makeOobeBtn("Back", false, () => go("kb2")),
makeOobeBtn("Next", true, () => go("host")),
]
);
return;
}
if (step === "host") {
makeOobeCard(
"Let's name your device",
makeGlobeIcon(),
(box) => {
const inp = document.createElement("input");
inp.type = "text";
inp.maxLength = 15;
inp.className = "wz-oobe-input";
inp.value = data.host;
inp.addEventListener("input", () => { data.host = inp.value; });
box.appendChild(inp);
},
[
makeOobeBtn("Skip for now", false, () => go("usage")),
makeOobeBtn("Next", true, () => go("usage")),
]
);
return;
}
if (step === "usage") {
makeOobeCard(
"How would you like to set up this device?",
makeGlobeIcon(),
(box) => {
[
["personal", "Set up for personal use"],
["work", "Set up for work or school"],
].forEach(([val, lbl]) => {
const row = el("button", "wz-list-item" + (data.usage === val ? " active" : ""), lbl);
row.type = "button";
row.addEventListener("click", () => {
data.usage = val;
render();
});
box.appendChild(row);
});
},
[
makeOobeBtn("Back", false, () => go("host")),
makeOobeBtn("Next", true, () => go("account")),
]
);
return;
}
if (step === "account") {
makeOobeCard(
"Who's going to use this device?",
makeGlobeIcon(),
(box) => {
const uInp = document.createElement("input");
uInp.type = "text";
uInp.className = "wz-oobe-input";
uInp.placeholder = "Enter your name";
uInp.value = data.user;
uInp.addEventListener("input", () => { data.user = uInp.value; });
box.appendChild(uInp);
box.appendChild(
makeSelect(["dark", "light"], data.theme, (v) => {
data.theme = v;
})
);
},
[
makeOobeBtn("Back", false, () => go("usage")),
makeOobeBtn("Next", true, () => go("privacy")),
]
);
return;
}
if (step === "privacy") {
makeOobeCard(
"Choose privacy settings for your device",
makeGlobeIcon(),
(box) => {
privacyItems.forEach(([key, title, desc]) => {
const lbl = el("label", "wz-priv-item");
const txt = el("div");
txt.appendChild(el("div", "wz-priv-t", title));
txt.appendChild(el("div", "wz-priv-d", desc));
const chk = document.createElement("input");
chk.type = "checkbox";
chk.checked = data.privacy[key];
chk.addEventListener("change", () => {
data.privacy[key] = chk.checked;
});
lbl.appendChild(txt);
lbl.appendChild(chk);
box.appendChild(lbl);
});
},
[
makeOobeBtn("Back", false, () => go("account")),
makeOobeBtn("Accept", true, () => go("final")),
]
);
return;
}
/* Màn hình chờ xanh đen trước khi vào Desktop */
setupScreen.className = "screen setup-screen active wz-bg-final";
const wait = el("div", "wz-final-box");
wait.appendChild(el("h1", "wz-final-title", "This might take a few minutes."));
wait.appendChild(el("p", "wz-final-sub", "Don't turn off your PC"));
root.appendChild(wait);
activeTimer = setInterval(() => {
clearInterval(activeTimer);
activeTimer = null;
const nextState = {
user: data.user.trim() || "Bao Long",
host: data.host.trim().toUpperCase() || "WIN11PRO-26H2",
theme: data.theme,
};
localStorage.setItem(STATE_KEY, JSON.stringify(nextState));
curIdx = 0;
render();
if (typeof window.bootDesktop === "function") {
window.bootDesktop(nextState);
return;
}
setupScreen.classList.remove("active");
desktopScreen.classList.add("active");
}, 1500);
}
render();
})();

