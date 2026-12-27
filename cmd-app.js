(function () {
  const workspace = document.getElementById("w11-workspace");
  if (!workspace) return;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  const colorMap = {
    "0": "#0c0c0c",
    "1": "#0037da",
    "2": "#13a10e",
    "3": "#3a96dd",
    "4": "#c50f1f",
    "5": "#881798",
    "6": "#c19c00",
    "7": "#cccccc",
    "8": "#767676",
    "9": "#3b78ff",
    a: "#16c60c",
    b: "#61d6d6",
    c: "#e74856",
    d: "#b4009e",
    e: "#f9f1a5",
    f: "#f2f2f2",
  };

  let cmdWin = null;

  function openCmd() {
    if (cmdWin && document.body.contains(cmdWin)) {
      cmdWin.style.display = "flex";
      cmdWin.style.zIndex = "9420";
      const inp = cmdWin.querySelector(".cmd-input");
      if (inp) inp.focus();
      return;
    }

    const userName = (typeof state !== "undefined" && state && state.user) || "Bao Long";
    const hostName = (typeof state !== "undefined" && state && state.host) || "WIN11PRO-26H2";

    const vfs = {
      "C:\\": ["Users", "Windows", "Program Files", "Program Files (x86)"],
      "C:\\Windows": ["System32", "SysWOW64", "explorer.exe", "win.ini"],
      "C:\\Windows\\System32": ["drivers", "ntoskrnl.exe", "hal.dll", "cmd.exe", "winload.efi"],
      "C:\\Program Files": ["Microsoft Edge", "Windows Defender"],
      ["C:\\Users\\" + userName]: ["Desktop", "Documents", "Downloads", "notes.txt"],
      ["C:\\Users\\" + userName + "\\Desktop"]: ["This PC.lnk", "PowerShell.lnk", "Notepad.lnk", "Settings.lnk"],
      ["C:\\Users\\" + userName + "\\Documents"]: ["notes.txt", "winver-info.txt"],
      ["C:\\Users\\" + userName + "\\Downloads"]: ["win11-pro-26h2.zip", "linux-web"],
    };

    let cwd = "C:\\Users\\" + userName;
    const history = [];
    let histIdx = 0;

    const win = el("section", "w11-win cmd-window");
    win.style.left = "170px";
    win.style.top = "68px";
    win.style.width = "640px";
    win.style.height = "380px";
    win.style.zIndex = "9420";
    cmdWin = win;

    const titlebar = el("div", "w11-titlebar cmd-titlebar");
    titlebar.appendChild(el("span", null, "Command Prompt"));

    const ctrls = el("div", "w11-controls");
    const maxBtn = el("button", "w11-ctrl", "[]");
    maxBtn.type = "button";
    let prevRect = null;
    maxBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!prevRect) {
        prevRect = { left: win.style.left, top: win.style.top, width: win.style.width, height: win.style.height };
        win.style.left = "0px";
        win.style.top = "0px";
        win.style.width = "100%";
        win.style.height = "100%";
      } else {
        win.style.left = prevRect.left;
        win.style.top = prevRect.top;
        win.style.width = prevRect.width;
        win.style.height = prevRect.height;
        prevRect = null;
      }
    });

    const closeBtn = el("button", "w11-ctrl close", "X");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      win.remove();
      cmdWin = null;
    });

    ctrls.appendChild(maxBtn);
    ctrls.appendChild(closeBtn);
    titlebar.appendChild(ctrls);

    let drag = null;
    titlebar.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || prevRect) return;
      drag = { sx: e.clientX, sy: e.clientY, ox: win.offsetLeft, oy: win.offsetTop };
      titlebar.setPointerCapture(e.pointerId);
      win.style.zIndex = "9460";
    });
    titlebar.addEventListener("pointermove", (e) => {
      if (!drag) return;
      win.style.left = Math.max(0, drag.ox + (e.clientX - drag.sx)) + "px";
      win.style.top = Math.max(0, drag.oy + (e.clientY - drag.sy)) + "px";
    });
    titlebar.addEventListener("pointerup", () => {
      drag = null;
    });

    const body = el("div", "w11-body cmd-body-host");
    const screen = el("div", "cmd-screen");
    const log = el(
      "div",
      "cmd-log",
      "Microsoft Windows [Version 10.0.28000.1 - Win Sập]\n" +
        "(c) Microsoft Corporation. All rights reserved.\n\n"
    );

    const row = el("div", "cmd-row");
    const promptEl = el("span", "cmd-prompt", cwd + ">");
    const inputEl = el("input", "cmd-input");
    inputEl.type = "text";
    inputEl.autocomplete = "off";
    inputEl.spellcheck = false;
    row.appendChild(promptEl);
    row.appendChild(inputEl);

    screen.appendChild(log);
    screen.appendChild(row);
    body.appendChild(screen);
    win.appendChild(titlebar);
    win.appendChild(body);
    workspace.appendChild(win);

    function println(text) {
      log.textContent += text + "\n";
    }

    function runCommand(raw) {
      const line = raw.trim();
      println(cwd + ">" + raw);
      if (!line) {
        println("");
        return;
      }

      history.push(line);
      histIdx = history.length;

      const parts = line.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const rest = line.slice(parts[0].length).trim();

      if (cmd === "cls" || cmd === "clear") {
        log.textContent = "";
      } else if (cmd === "echo") {
        println((rest || "ECHO is on.") + "\n");
      } else if (cmd === "whoami") {
        println(hostName.toLowerCase() + "\\" + userName + "\n");
      } else if (cmd === "hostname") {
        println(hostName + "\n");
      } else if (cmd === "date") {
        println("The current date is: " + new Date().toLocaleDateString("vi-VN") + "\n");
      } else if (cmd === "time") {
        println("The current time is: " + new Date().toLocaleTimeString("vi-VN") + "\n");
      } else if (cmd === "dir") {
        const list = vfs[cwd] || ["notes.txt"];
        println(" Directory of " + cwd + "\n");
        list.forEach((entry) => {
          const isFile = entry.includes(".");
          println((isFile ? "             1.024 " : "    <DIR>          ") + entry);
        });
        println("");
      } else if (cmd === "cd") {
        if (!rest || rest === ".") {
          println(cwd + "\n");
        } else if (rest === "..") {
          const segs = cwd.split("\\").filter(Boolean);
          if (segs.length > 1) {
            segs.pop();
            cwd = segs.length === 1 ? segs[0] + "\\" : segs.join("\\");
          }
          promptEl.textContent = cwd + ">";
          println("");
        } else if (rest === "\\") {
          cwd = "C:\\";
          promptEl.textContent = cwd + ">";
          println("");
        } else {
          const candidate = rest.includes(":\\")
            ? rest
            : cwd.endsWith("\\")
              ? cwd + rest
              : cwd + "\\" + rest;
          const matchedKey = Object.keys(vfs).find((k) => k.toLowerCase() === candidate.toLowerCase());
          if (matchedKey) {
            cwd = matchedKey;
            promptEl.textContent = cwd + ">";
            println("");
          } else {
            println("The system cannot find the path specified.\n");
          }
        }
      } else if (cmd === "color") {
        const code = rest.toLowerCase();
        if (/^[0-9a-f]{2}$/.test(code) && code[0] !== code[1]) {
          screen.style.background = colorMap[code[0]];
          screen.style.color = colorMap[code[1]];
          inputEl.style.color = colorMap[code[1]];
          println("");
        } else {
          screen.style.background = "#0c0c0c";
          screen.style.color = "#cccccc";
          inputEl.style.color = "#f2f2f2";
          println("Dung cu phap 2 ky tu hex, vi du: color 0a hoac color 1f\n");
        }
      } else if (cmd === "tasklist") {
        println("Image Name                     PID Session Name");
        println("========================= ======== ================");
        workspace.querySelectorAll(".w11-win").forEach((w, idx) => {
          const t = w.querySelector(".w11-titlebar span");
          const nm = ((t && t.textContent.trim()) || "app.exe").slice(0, 24).padEnd(25, " ");
          println(nm + " " + String(4100 + idx * 112).padStart(8, " ") + " Console");
        });
        println("");
      } else if (cmd === "exit") {
        win.remove();
        cmdWin = null;
        return;
      } else if (window.WinSapVault && typeof window.WinSapVault.executeCommand === "function") {
        // Chuyển giao mọi lệnh hệ thống, sao lưu, cập nhật, SOD sang Kho lưu trữ WinSapVault
        const vaultOutput = window.WinSapVault.executeCommand(line);
        println(vaultOutput + "\n");
      } else {
        println("'" + parts[0] + "' is not recognized as an internal or external command,\noperable program or batch file.\n");
      }

      screen.scrollTop = screen.scrollHeight;
    }

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = inputEl.value;
        inputEl.value = "";
        runCommand(val);
      } else if (e.key === "ArrowUp") {
        if (history.length > 0 && histIdx > 0) {
          histIdx -= 1;
          inputEl.value = history[histIdx];
        }
      } else if (e.key === "ArrowDown") {
        if (histIdx < history.length - 1) {
          histIdx += 1;
          inputEl.value = history[histIdx];
        } else {
          histIdx = history.length;
          inputEl.value = "";
        }
      }
    });

    screen.addEventListener("click", () => inputEl.focus());
    inputEl.focus();
  }

  /* Bắt lệnh cmd / cmd.exe ngay từ hộp thoại Run (Alt+R / Win+R) */
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" && e.target && e.target.id === "w11-run-input") {
        const val = e.target.value.trim().toLowerCase();
        if (val === "cmd" || val === "cmd.exe") {
          e.preventDefault();
          e.stopImmediatePropagation();
          const dialog = e.target.closest(".w11-run-dialog");
          if (dialog) dialog.hidden = true;
          openCmd();
        }
      }
    },
    true
  );
document.addEventListener(
"click",
(e) => {
const btn = e.target.closest(".w11-run-dialog .qp-action-btn.primary");
if (!btn) return;
const runInput = document.getElementById("w11-run-input");
if (!runInput) return;
const val = runInput.value.trim().toLowerCase();
if (val === "cmd" || val === "cmd.exe") {
e.preventDefault();
e.stopImmediatePropagation();
const dialog = btn.closest(".w11-run-dialog");
if (dialog) dialog.hidden = true;
openCmd();
}
},
true
);
/* Thêm mục mở Command Prompt vào menu chuột phải Desktop */
const ctxMenu = document.querySelector(".w11-ctx-menu");
if (ctxMenu) {
const item = el("button", "ctx-row");
item.type = "button";
item.appendChild(el("span", null, "Mở Command Prompt (cmd)"));
item.appendChild(el("span", "ctx-key", "cmd"));
item.addEventListener("click", () => {
ctxMenu.hidden = true;
openCmd();
});
ctxMenu.appendChild(item);
}
window.openCmd = openCmd;
})();

