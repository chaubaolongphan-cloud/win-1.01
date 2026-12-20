(function () {
  const workspace = document.getElementById("w11-workspace");
  if (!workspace) return;

  let tpmReady = true;
  let zTop = 9470;
  const toolWins = new Map();

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function getUserHost() {
    const user = (typeof state !== "undefined" && state && state.user) || "Bao Long";
    const host = (typeof state !== "undefined" && state && state.host) || "WIN11PRO-26H2";
    return { user, host };
  }

  function openToolWindow(id, title, width, height, buildFn) {
    if (toolWins.has(id)) {
      const old = toolWins.get(id);
      if (document.body.contains(old)) {
        zTop += 1;
        old.style.display = "flex";
        old.style.zIndex = String(zTop);
        return;
      }
      toolWins.delete(id);
    }

    const win = el("section", "w11-win rt-win");
    win.style.left = Math.max(24, 150 + (toolWins.size % 4) * 28) + "px";
    win.style.top = Math.max(20, 48 + (toolWins.size % 4) * 24) + "px";
    win.style.width = width + "px";
    win.style.height = height + "px";
    zTop += 1;
    win.style.zIndex = String(zTop);

    const titlebar = el("div", "w11-titlebar");
    titlebar.appendChild(el("span", null, title));

    const ctrls = el("div", "w11-controls");
    const closeBtn = el("button", "w11-ctrl close", "X");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      win.remove();
      toolWins.delete(id);
    });
    ctrls.appendChild(closeBtn);
    titlebar.appendChild(ctrls);

    let drag = null;
    titlebar.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      zTop += 1;
      win.style.zIndex = String(zTop);
      drag = { sx: e.clientX, sy: e.clientY, ox: win.offsetLeft, oy: win.offsetTop };
      titlebar.setPointerCapture(e.pointerId);
    });
    titlebar.addEventListener("pointermove", (e) => {
      if (!drag) return;
      win.style.left = Math.max(0, drag.ox + (e.clientX - drag.sx)) + "px";
      win.style.top = Math.max(0, drag.oy + (e.clientY - drag.sy)) + "px";
    });
    titlebar.addEventListener("pointerup", () => {
      drag = null;
    });

    const body = el("div", "w11-body rt-body");
    body.appendChild(buildFn(() => {
      win.remove();
      toolWins.delete(id);
    }));

    win.appendChild(titlebar);
    win.appendChild(body);
    workspace.appendChild(win);
    toolWins.set(id, win);
  }

  function makeKVTable(pairs) {
    const tbl = el("div", "rt-table");
    pairs.forEach(([k, v]) => {
      const row = el("div", "rt-kv");
      row.appendChild(el("span", "rt-k", k));
      row.appendChild(el("span", "rt-v", v));
      tbl.appendChild(row);
    });
    return tbl;
  }

  function buildWinver(closeSelf) {
    const { user, host } = getUserHost();
    const wrap = el("div", "rt-stack");
    wrap.appendChild(el("div", "rt-winver-banner", "Windows 11"));
    wrap.appendChild(el("hr", "rt-hr"));
    wrap.appendChild(el("div", null, "Microsoft Windows"));
    wrap.appendChild(el("div", "rt-muted", "Version 26H2 (OS Build 28000.1)"));
    wrap.appendChild(
      el(
        "p",
        "rt-p",
        "The Windows 11 Pro operating system and its user interface are simulated in this browser sandbox."
      )
    );
    wrap.appendChild(el("div", "rt-muted", "Licensed to: " + user + " (" + host + ")"));
    const foot = el("div", "rt-foot");
    const ok = el("button", "qp-action-btn primary", "OK");
    ok.type = "button";
    ok.addEventListener("click", closeSelf);
    foot.appendChild(ok);
    wrap.appendChild(foot);
    return wrap;
  }

  function buildTpm() {
    const wrap = el("div", "rt-stack");

    function paint() {
      wrap.textContent = "";
      wrap.appendChild(
        el("div", "rt-head", "Trusted Platform Module (TPM) Management on Local Computer")
      );
      const badge = el(
        "div",
        "rt-status " + (tpmReady ? "ok" : "warn"),
        tpmReady ? "TPM 2.0: Đã bật và sẵn sàng (Ready)" : "Compatible TPM cannot be found"
      );
      wrap.appendChild(badge);

      wrap.appendChild(
        el(
          "p",
          "rt-p",
          tpmReady
            ? "The TPM is ready for use. Đáp ứng yêu cầu bảo mật TPM 2.0 của Windows 11 Pro."
            : "Không phát hiện TPM 2.0 trong trạng thái mô phỏng hiện tại. Bấm nút bên dưới để bật lại."
        )
      );

      if (tpmReady) {
        wrap.appendChild(
          makeKVTable([
            ["Manufacturer Name", "INTC (Simulated Platform Trust)"],
            ["Manufacturer Version", "600.18.0.0"],
            ["Specification Version", "2.0"],
            ["PCR Banks", "SHA-256"],
            ["Status", "Ready for attestation & BitLocker"],
          ])
        );
      }

      const actions = el("div", "rt-foot");
      const toggle = el(
        "button",
        "qp-action-btn",
        tpmReady ? "Giả lập tắt TPM 2.0" : "Bật lại TPM 2.0"
      );
      toggle.type = "button";
      toggle.addEventListener("click", () => {
        tpmReady = !tpmReady;
        paint();
      });
      actions.appendChild(toggle);
      wrap.appendChild(actions);
    }

    paint();
    return wrap;
  }

  function buildMsinfo() {
    const { user, host } = getUserHost();
    const wrap = el("div", "rt-stack");
    wrap.appendChild(el("div", "rt-head", "System Summary"));
    wrap.appendChild(
      makeKVTable([
        ["OS Name", "Microsoft Windows 11 Pro"],
        ["Version", "10.0.28000 Build 28000"],
        ["System Name", host],
        ["User Name", host + "\\" + user],
        ["BIOS Mode", "UEFI"],
        ["Secure Boot State", "On"],
        ["TPM Version", tpmReady ? "2.0 (Ready)" : "Not detected"],
        ["Logical Processors", String(navigator.hardwareConcurrency || 4)],
        ["Estimated Memory", navigator.deviceMemory ? navigator.deviceMemory + " GB" : "16,0 GB"],
      ])
    );
    return wrap;
  }

  function buildDxdiag(closeSelf) {
    const { host } = getUserHost();
    const wrap = el("div", "rt-stack");
    wrap.appendChild(el("div", "rt-head", "DirectX Diagnostic Tool — System"));
    wrap.appendChild(
      makeKVTable([
        ["Current Date/Time", new Date().toLocaleString("vi-VN")],
        ["Computer Name", host],
        ["Operating System", "Windows 11 Pro 64-bit (10.0, Build 28000)"],
        ["Language", "Vietnamese (Regional Setting: Vietnamese)"],
        ["Processor", (navigator.hardwareConcurrency || 4) + " logical CPUs"],
        ["DirectX Version", "DirectX 12"],
      ])
    );
    const foot = el("div", "rt-foot");
    const exitBtn = el("button", "qp-action-btn", "Exit");
    exitBtn.type = "button";
    exitBtn.addEventListener("click", closeSelf);
    foot.appendChild(exitBtn);
    wrap.appendChild(foot);
    return wrap;
  }

  function buildDevMgmt() {
    const { host } = getUserHost();
    const wrap = el("div", "rt-stack");
    wrap.appendChild(el("div", "rt-head", host));
    wrap.appendChild(
      makeKVTable([
        ["Computer", "ACPI x64-based PC"],
        ["Display adapters", "Intel(R) UHD Graphics / RTX 4050"],
        ["Disk drives", "NVMe SSD 512 GB"],
        ["Network adapters", "Wi-Fi 6 AX / Ethernet"],
        ["Processors", (navigator.hardwareConcurrency || 4) + " logical processors"],
        ["Security devices", tpmReady ? "Trusted Platform Module 2.0" : "Disabled"],
      ])
    );
    return wrap;
  }

  function buildDiskMgmt() {
    const wrap = el("div", "rt-stack");
    wrap.appendChild(el("div", "rt-head", "Disk Management — Disk 0 (Basic · GPT)"));
    wrap.appendChild(
      makeKVTable([
        ["EFI System Partition", "100 MB · Healthy (EFI System Partition)"],
        ["Windows (C:)", "224,00 GB NTFS · Healthy (Boot, Page File)"],
        ["Data (D:)", "287,20 GB NTFS · Healthy (Primary Partition)"],
        ["Recovery Partition", "700 MB · Healthy (Recovery Partition)"],
      ])
    );
    return wrap;
  }

  function buildCalc() {
    const wrap = el("div", "rt-stack");
    const disp = el("input", "rt-calc-disp");
    disp.type = "text";
    disp.value = "0";
    disp.readOnly = true;
    wrap.appendChild(disp);

    const grid = el("div", "rt-calc-grid");
    let expr = "";
    ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "C", "0", "=", "+"].forEach((tok) => {
      const b = el("button", "qp-action-btn", tok);
      b.type = "button";
      b.addEventListener("click", () => {
        if (tok === "C") {
          expr = "";
          disp.value = "0";
        } else if (tok === "=") {
          if (/^[0-9+\-*/.\s]+$/.test(expr) && expr.trim()) {
            try {
              const out = Function("return (" + expr + ")")();
              expr = Number.isFinite(out) ? String(out) : "";
              disp.value = expr || "Error";
            } catch {
              expr = "";
              disp.value = "Error";
            }
          }
        } else {
          expr += tok;
          disp.value = expr;
        }
      });
      grid.appendChild(b);
    });
    wrap.appendChild(grid);
    return wrap;
  }

  function clickApp(appId) {
    const btn = document.querySelector('[data-open="' + appId + '"]');
    if (btn) btn.click();
  }

  function dispatchRunCommand(rawText) {
    const cmd = (rawText || "").trim().toLowerCase();
    if (!cmd) return false;

    if (cmd === "run") {
      const dialog = document.querySelector(".w11-run-dialog");
      const inp = document.getElementById("w11-run-input");
      if (dialog) dialog.hidden = false;
      if (inp) {
        inp.focus();
        inp.select();
      }
      return true;
    }
    if (cmd === "winver" || cmd === "winver.exe") {
      openToolWindow("winver", "About Windows", 440, 290, buildWinver);
      return true;
    }
    if (cmd === "tpm.msc" || cmd === "tpm") {
openToolWindow("tpm", "Trusted Platform Module (TPM) Management", 520, 340, buildTpm);
return true;
}
if (cmd === "msinfo32" || cmd === "msinfo32.exe") {
openToolWindow("msinfo32", "System Information", 520, 360, buildMsinfo);
return true;
}
if (cmd === "dxdiag" || cmd === "dxdiag.exe") {
openToolWindow("dxdiag", "DirectX Diagnostic Tool", 500, 320, buildDxdiag);
return true;
}
if (cmd === "devmgmt.msc") {
openToolWindow("devmgmt", "Device Manager", 500, 320, buildDevMgmt);
return true;
}
if (cmd === "diskmgmt.msc") {
openToolWindow("diskmgmt", "Disk Management", 520, 290, buildDiskMgmt);
return true;
}
if (cmd === "calc" || cmd === "calc.exe") {
openToolWindow("calc", "Calculator", 320, 290, buildCalc);
return true;
}
if (cmd === "taskmgr" || cmd === "taskmgr.exe" || cmd === "services.msc") {
if (typeof window.openTaskManager === "function") window.openTaskManager();
return true;
}
if (cmd === "cmd" || cmd === "cmd.exe") {
if (typeof window.openCmd === "function") window.openCmd();
return true;
}
if (cmd === "powershell" || cmd === "powershell.exe" || cmd === "wt") {
clickApp("terminal");
return true;
}
if (cmd === "notepad" || cmd === "notepad.exe") {
clickApp("notepad");
return true;
}
if (cmd === "explorer" || cmd === "explorer.exe") {
clickApp("explorer");
return true;
}
if (cmd === "ms-settings:" || cmd === "settings" || cmd === "control") {
clickApp("settings");
return true;
}
if (cmd === "msedge" || cmd === "edge") {
clickApp("edge");
return true;
}
return false;
}
/* Gắn danh sách gợi ý lệnh ngay dưới ô Open của hộp thoại Run */
const runBody = document.querySelector(".w11-run-dialog .run-body");
if (runBody && !runBody.querySelector(".rt-chips")) {
const chips = el("div", "rt-chips");
["winver", "tpm.msc", "msinfo32", "dxdiag", "devmgmt.msc", "diskmgmt.msc", "taskmgr", "cmd", "calc"].forEach(
(sample) => {
const b = el("button", "rt-chip", sample);
b.type = "button";
b.addEventListener("click", () => {
const inp = document.getElementById("w11-run-input");
if (inp) inp.value = sample;
});
chips.appendChild(b);
}
);
runBody.appendChild(chips);
}
function interceptRun(e, rawValue) {
if (!dispatchRunCommand(rawValue)) return;
e.preventDefault();
e.stopImmediatePropagation();
const cmd = (rawValue || "").trim().toLowerCase();
if (cmd !== "run") {
const dialog = document.querySelector(".w11-run-dialog");
if (dialog) dialog.hidden = true;
}
}
document.addEventListener(
"keydown",
(e) => {
if (e.key === "Enter" && e.target && e.target.id === "w11-run-input") {
interceptRun(e, e.target.value);
}
},
true
);
document.addEventListener(
"click",
(e) => {
const okBtn = e.target.closest(".w11-run-dialog .qp-action-btn.primary");
if (!okBtn) return;
const inp = document.getElementById("w11-run-input");
if (inp) interceptRun(e, inp.value);
},
true
);
/* Thêm mục mở hộp thoại Run vào menu chuột phải Desktop */
const ctxMenu = document.querySelector(".w11-ctx-menu");
if (ctxMenu) {
const item = el("button", "ctx-row");
item.type = "button";
item.appendChild(el("span", null, "Mở hộp thoại Run"));
item.appendChild(el("span", "ctx-key", "Alt+R"));
item.addEventListener("click", () => {
ctxMenu.hidden = true;
dispatchRunCommand("run");
});
ctxMenu.appendChild(item);
}
window.runSystemCommand = dispatchRunCommand;
  (function skinRunDialogLikeNative() {
    const dialog = document.querySelector(".w11-run-dialog");
    if (!dialog) return;

    const SVG_NS = "http://" + "www.w3.org" + "/2000/svg";
    function svgNode(tag, attrs) {
      const n = document.createElementNS(SVG_NS, tag);
      Object.keys(attrs).forEach((k) => n.setAttribute(k, String(attrs[k])));
      return n;
    }

    function makeRunGlyph(size) {
      const s = svgNode("svg", { viewBox: "0 0 32 32", width: size, height: size, "aria-hidden": "true" });
      s.appendChild(svgNode("rect", { x: 2, y: 6, width: 28, height: 20, rx: 2.5, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 2 }));
      s.appendChild(svgNode("rect", { x: 2, y: 6, width: 28, height: 5, fill: "#0284c7" }));
      s.appendChild(svgNode("rect", { x: 6, y: 16, width: 14, height: 4, rx: 1, fill: "#38bdf8" }));
      return s;
    }

    dialog.classList.add("rn-native");

    const head = dialog.querySelector(".run-head");
    const headTitle = head && head.querySelector("span");
    const closeX = head && head.querySelector(".sm-close");
    if (head && headTitle) {
      head.textContent = "";
      const leftHead = el("div", "rn-head-left");
      leftHead.appendChild(makeRunGlyph(16));
      leftHead.appendChild(el("span", null, "Chạy"));
      head.appendChild(leftHead);
      if (closeX) {
        closeX.textContent = "×";
        closeX.className = "rn-close-x";
        head.appendChild(closeX);
      }
    }

    const body = dialog.querySelector(".run-body");
    const inp = document.getElementById("w11-run-input");
    const err = dialog.querySelector(".run-err");
    if (body && inp) {
      body.textContent = "";

      const topRow = el("div", "rn-top-row");
      const iconBox = el("div", "rn-big-ico");
      iconBox.appendChild(makeRunGlyph(34));
      topRow.appendChild(iconBox);
      topRow.appendChild(
        el(
          "div",
          "rn-desc",
          "Gõ tên của chương trình, cặp, tài liệu hoặc tài nguyên Internet và Windows sẽ mở nó ra cho bạn."
        )
      );
      body.appendChild(topRow);

      const openRow = el("div", "rn-open-row");
      const lbl = el("label", "rn-open-lbl");
      lbl.setAttribute("for", "w11-run-input");
      const u = el("u", null, "M");
      lbl.appendChild(u);
      lbl.appendChild(document.createTextNode("ở:"));

      const combo = el("div", "rn-combo");
      inp.value = "";
      inp.placeholder = "";
      inp.className = "rn-input";
      const dropBtn = el("button", "rn-drop-btn", "⌄");
      dropBtn.type = "button";
      dropBtn.title = "Lệnh gần đây";
      combo.appendChild(inp);
      combo.appendChild(dropBtn);

      const menu = el("div", "rn-dropdown");
      menu.hidden = true;
      ["winver", "tpm.msc", "msinfo32", "dxdiag", "devmgmt.msc", "diskmgmt.msc", "taskmgr", "cmd", "powershell", "calc"].forEach(
        (cmdName) => {
          const opt = el("button", "rn-drop-item", cmdName);
          opt.type = "button";
          opt.addEventListener("click", () => {
            inp.value = cmdName;
            menu.hidden = true;
            syncOkButton();
            inp.focus();
          });
          menu.appendChild(opt);
        }
      );
      combo.appendChild(menu);

      dropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        menu.hidden = !menu.hidden;
      });
      dialog.addEventListener("click", (e) => {
        if (!e.target.closest(".rn-combo")) menu.hidden = true;
      });

      openRow.appendChild(lbl);
      openRow.appendChild(combo);
      body.appendChild(openRow);

      if (err) {
        err.className = "run-err rn-err";
        body.appendChild(err);
      }
    }

    const foot = dialog.querySelector(".run-foot");
    const okBtn = foot && foot.querySelector(".qp-action-btn.primary");
    const cancelBtn = foot && foot.querySelector(".qp-action-btn:not(.primary)");
    if (foot && okBtn && cancelBtn) {
      okBtn.className = "qp-action-btn primary rn-btn";
      okBtn.textContent = "OK";
      cancelBtn.className = "qp-action-btn rn-btn";
      cancelBtn.textContent = "Hủy bỏ";

      const browseBtn = el("button", "rn-btn");
      browseBtn.type = "button";
      const bu = el("u", null, "D");
      browseBtn.appendChild(bu);
      browseBtn.appendChild(document.createTextNode("uyệt..."));
      browseBtn.addEventListener("click", () => {
        dialog.hidden = true;
        clickApp("explorer");
      });
      foot.appendChild(browseBtn);
    }

    function syncOkButton() {
      if (okBtn && inp) {
        okBtn.disabled = inp.value.trim().length === 0;
      }
    }

    if (inp) {
      inp.addEventListener("input", syncOkButton);
      syncOkButton();
    }
  })();
})();

