(function () {
  "use strict";

  var reduceMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  function ensureMainId() {
    var main = document.querySelector("main");
    if (main && !main.id) main.id = "main-content";
  }

  function buildSkipLink() {
    if (!document.body || document.querySelector(".skip-link")) return;
    var link = document.createElement("a");
    link.className = "skip-link";
    link.href = "#main-content";
    link.textContent = "跳到主内容";
    document.body.insertBefore(link, document.body.firstChild);
  }

  function buildBackToTop() {
    if (!document.body || document.querySelector(".back-to-top")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top";
    button.setAttribute("aria-label", "回到顶部");
    button.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
      '<path d="M12 4.5 4.5 12h4.5v7.5h6V12h4.5z" fill="currentColor"/></svg>';
    document.body.appendChild(button);

    var scheduled = false;
    var toggle = function () {
      button.classList.toggle("is-visible", window.scrollY > 600);
    };
    var onScroll = function () {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        toggle();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    toggle();

    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      var heading = document.querySelector("h1");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    });
  }

  // 广告位只有配置了广告单元 ID 才会渲染出 .adsbygoogle，这里按需补一次 push
  function initAdSlots() {
    var slots = document.querySelectorAll(".adsbygoogle");
    if (!slots.length) return;
    var queue = (window.adsbygoogle = window.adsbygoogle || []);
    Array.prototype.forEach.call(slots, function () {
      queue.push({});
    });
  }

  function init() {
    ensureMainId();
    buildSkipLink();
    buildBackToTop();
    initAdSlots();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
