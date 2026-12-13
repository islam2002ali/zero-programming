// موقع الزيرو — كل حاجة محلية، مفيش أي طلب لسيرفر برّه
(function () {
  var root = document.documentElement;

  /* ---------- الوضع الليلي ---------- */
  var THEME_KEY = "zero-theme";
  function applyTheme(t) {
    if (t === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    var b = document.getElementById("themeBtn");
    if (b) b.textContent = t === "dark" ? "☀︎ نهاري" : "☾ ليلي";
  }
  var savedTheme = "light";
  try { savedTheme = localStorage.getItem(THEME_KEY) || "light"; } catch (e) {}
  applyTheme(savedTheme);

  /* ---------- الهيدر: بحث + زرار الوضع ---------- */
  function buildHeaderTools() {
    var nav = document.querySelector("nav.mainnav");
    if (!nav) return;

    var search = document.createElement("div");
    search.className = "hsearch";
    search.innerHTML = '<input id="searchBox" type="search" placeholder="دوّر في الموقع…" aria-label="بحث">' +
                       '<div id="searchOut" class="searchout" hidden></div>';

    var acts = document.createElement("div");
    acts.className = "hactions";
    acts.innerHTML = '<button id="menuBtn" type="button" class="tbtn menu-btn" aria-label="القائمة">☰</button>' +
                     '<button id="themeBtn" type="button" class="tbtn">☾ ليلي</button>';

    nav.parentNode.insertBefore(search, nav);
    nav.parentNode.insertBefore(acts, nav.nextSibling);

    document.getElementById("menuBtn").addEventListener("click", function () {
      document.body.classList.toggle("menu-open");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") document.body.classList.remove("menu-open");
    });

    document.getElementById("themeBtn").addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });

    var input = document.getElementById("searchBox");
    var out = document.getElementById("searchOut");
    var index = window.ZERO_INDEX || [];

    function render(q) {
      q = q.trim().toLowerCase();
      if (q.length < 2 || !index.length) { out.hidden = true; out.innerHTML = ""; return; }
      var hits = index.filter(function (item) {
        return (item.t + " " + item.s).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 8);
      if (!hits.length) {
        out.innerHTML = '<div class="nores">مفيش نتيجة. جرّب كلمة تانية.</div>';
      } else {
        out.innerHTML = hits.map(function (h) {
          return '<a href="' + h.u + '"><b>' + h.t + '</b><span>' + h.p + "</span></a>";
        }).join("");
      }
      out.hidden = false;
    }

    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("focus", function () { if (input.value) render(input.value); });
    document.addEventListener("click", function (e) {
      if (!search.contains(e.target)) out.hidden = true;
    });
  }

  /* ---------- زرار نسخ الكود ---------- */
  function addCopyButtons() {
    var pres = document.querySelectorAll("pre");
    Array.prototype.forEach.call(pres, function (pre) {
      if (pre.parentNode.classList && pre.parentNode.classList.contains("prewrap")) return;
      var wrap = document.createElement("div");
      wrap.className = "prewrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copybtn";
      btn.textContent = "نسخ";
      btn.addEventListener("click", function () {
        var text = pre.innerText;
        function done() { btn.textContent = "تم النسخ ✓"; setTimeout(function () { btn.textContent = "نسخ"; }, 1600); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else { fallback(); }
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(ta); done();
        }
      });
      wrap.appendChild(btn);
    });
  }

  /* ---------- تتبع التقدم ---------- */
  var PKEY = "zero-progress-v1";
  var prog = {};
  try { prog = JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch (e) { prog = {}; }
  function saveProg() { try { localStorage.setItem(PKEY, JSON.stringify(prog)); } catch (e) {} }

  function addProgress() {
    var lessons = document.querySelectorAll("[data-lesson]");
    if (!lessons.length) return;
    Array.prototype.forEach.call(lessons, function (el) {
      var id = el.getAttribute("data-lesson");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "done";
      var label = el.tagName === "DETAILS" ? el.querySelector("summary") : null;
      function paint() {
        btn.textContent = prog[id] ? "خلصت ✓" : "علّم كخلص";
        btn.classList.toggle("is-done", !!prog[id]);
      }
      btn.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        prog[id] = !prog[id]; saveProg(); paint(); paintBar();
      });
      paint();
      if (label) label.appendChild(btn);
      else el.insertBefore(btn, el.firstChild);
    });
    paintBar();

    function paintBar() {
      var bar = document.getElementById("progress");
      if (!bar) return;
      var total = lessons.length, done = 0;
      Array.prototype.forEach.call(lessons, function (el) {
        if (prog[el.getAttribute("data-lesson")]) done++;
      });
      var pct = Math.round((done / total) * 100);
      bar.innerHTML = '<span class="pbar"><span style="width:' + pct + '%"></span></span>' +
        '<span class="ptext">' + done + " من " + total + " (" + pct + "%)</span>";
    }
  }

  /* ---------- الفهرس الجانبي ---------- */
  function buildToc() {
    var toc = document.getElementById("toc");
    if (!toc) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tocbtn";
    btn.textContent = "محتويات الصفحة";
    btn.addEventListener("click", function () { toc.classList.toggle("open"); });
    toc.parentNode.insertBefore(btn, toc);
    var heads = document.querySelectorAll("main h2[id]");
    if (!heads.length) { toc.style.display = "none"; return; }
    var html = '<div class="toctitle">محتويات الصفحة</div><ul>';
    Array.prototype.forEach.call(heads, function (h) {
      html += '<li><a href="#' + h.id + '">' + h.textContent.trim() + "</a></li>";
    });
    toc.innerHTML = html + "</ul>";
    var links = toc.querySelectorAll("a");
    function onScroll() {
      var pos = window.scrollY + 120, cur = null;
      Array.prototype.forEach.call(heads, function (h) { if (h.offsetTop <= pos) cur = h.id; });
      Array.prototype.forEach.call(links, function (a) {
        a.classList.toggle("on", a.getAttribute("href") === "#" + cur);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- تشغيل ---------- */
  function setHeaderHeight() {
    var h = document.querySelector("header.top");
    if (!h) return;
    document.documentElement.style.setProperty("--hh", h.offsetHeight + "px");
    document.documentElement.style.scrollPaddingTop = (h.offsetHeight + 12) + "px";
  }

  function init() {
    buildHeaderTools();
    applyTheme((function () { try { return localStorage.getItem(THEME_KEY) || "light"; } catch (e) { return "light"; } })());
    addCopyButtons();
    addProgress();
    buildToc();
    setHeaderHeight();
    window.addEventListener("resize", setHeaderHeight);
    window.addEventListener("load", setHeaderHeight);
    setTimeout(function () {
      setHeaderHeight();
      if (location.hash) {
        var t = document.querySelector(location.hash);
        if (t) t.scrollIntoView();
      }
    }, 300);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
