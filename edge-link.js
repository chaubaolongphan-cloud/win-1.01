(function () {
  window.buildEdge = function () {
    const wrap = document.createElement("div");
    wrap.className = "edge-linked-wrap";

    const frame = document.createElement("iframe");
    frame.className = "edge-linked-frame";
    frame.src = "browser.html";
    frame.title = "Microsoft Edge (Lite Browser)";
    frame.setAttribute("allow", "fullscreen");

    wrap.appendChild(frame);
    return wrap;
  };
})();
