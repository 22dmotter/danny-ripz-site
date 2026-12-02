/* Danny Ripz — site behaviour (no framework). */
(function () {
  "use strict";
  var CHANNEL = "https://www.youtube.com/@dannyripzreal";

  /* mobile menu */
  var btn = document.querySelector(".menu-btn"), links = document.querySelector(".nav-links");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }


  /* Guides dropdown (mobile tap + keyboard; desktop also uses CSS hover) */
  document.querySelectorAll(".nav-dd").forEach(function (dd) {
    var tbtn = dd.querySelector(".nav-dd-toggle");
    if (!tbtn) return;
    function setOpen(open) {
      dd.classList.toggle("is-open", open);
      tbtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    tbtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!dd.classList.contains("is-open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dd.classList.contains("is-open")) {
        setOpen(false);
        tbtn.focus();
      }
    });
  });
  if (btn && links) {
    var prev = btn.onclick;
    btn.addEventListener("click", function () {
      if (!links.classList.contains("open")) {
        document.querySelectorAll(".nav-dd").forEach(function (dd) {
          dd.classList.remove("is-open");
          var t = dd.querySelector(".nav-dd-toggle");
          if (t) t.setAttribute("aria-expanded", "false");
        });
      }
    });
  }

  /* year */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- videos (from assets/videos.js) ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function ytId(id) { return /^[A-Za-z0-9_-]{11}$/.test(String(id || "")) ? String(id) : ""; }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  function card(v, kind) {
    var id = ytId(v && v.id);
    if (!id) return "";
    var isShort = kind === "shorts";
    var url = isShort ? "https://www.youtube.com/shorts/" + id : "https://www.youtube.com/watch?v=" + id;
    var tag = kind === "shorts" ? '<span class="tag short">Short</span>' : kind === "streams" ? '<span class="tag live">Live replay</span>' : '<span class="tag">Video</span>';
    return '<article class="vcard' + (isShort ? " short" : "") + '">' +
      '<div class="yt" data-id="' + esc(id) + '" data-title="' + esc(v.title) + '">' + tag +
      '<img src="https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg" alt="' + esc(v.title) + '" loading="lazy" width="480" height="360">' +
      '<button type="button" aria-label="Play: ' + esc(v.title) + '"><span class="play"></span></button></div>' +
      '<div class="vmeta"><h3>' + esc(v.title) + '</h3><div class="row"><time datetime="' + esc(v.published) + '">' + fmtDate(v.published) + '</time>' +
      '<a href="' + url + '" target="_blank" rel="noopener noreferrer" aria-label="Watch on YouTube"><span class="lbl">YouTube </span>↗</a></div></div></article>';
  }
  var data = window.DR_VIDEOS || {};
  document.querySelectorAll("[data-feed]").forEach(function (box) {
    var kinds = box.getAttribute("data-feed").split(",");
    var limit = parseInt(box.getAttribute("data-limit") || "99", 10);
    var items = [];
    kinds.forEach(function (k) { (data[k] || []).forEach(function (v) { if (ytId(v && v.id)) items.push({ v: v, k: k }); }); });
    items.sort(function (a, b) { return new Date(b.v.published) - new Date(a.v.published); });
    items = items.slice(0, limit);
    if (!items.length) {
      box.innerHTML = '<p class="muted">No videos loaded yet. <a href="' + CHANNEL + '" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></p>';
      return;
    }
    box.innerHTML = items.map(function (it) { return card(it.v, it.k); }).join("");
  });
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var k = el.getAttribute("data-count"); el.textContent = (data[k] || []).length;
  });
  document.querySelectorAll("[data-updated]").forEach(function (el) {
    if (data.updated) el.textContent = data.updated;
  });

  /* lite click-to-embed: iframe only loads when clicked */
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".yt[data-id] button");
    if (!b) return;
    var box = b.parentNode;
    var id = ytId(box.dataset.id);
    if (!id) return;
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
    f.title = box.dataset.title || "YouTube video";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    box.innerHTML = "";
    box.appendChild(f);
  });

  /* ---------- ads (settings in assets/ads-config.js) ---------- */
  var A = window.DR_ADS || { enabled: false, showPlaceholders: true, slots: {} };
  var live = !!(A.enabled && /^ca-pub-\d{10,}$/.test(A.publisherId || ""));
  var labels = { header: "Header banner · 728×90", sidebar: "Sidebar · 300×600", inContent: "In-content · responsive", mobileAnchor: "Mobile anchor · 320×50" };

  if (A.mobileAnchor && (live || A.showPlaceholders)) {
    var anc = document.createElement("div");
    anc.className = "ad ad-anchor"; anc.setAttribute("data-ad", "mobileAnchor");
    document.body.appendChild(anc);
  }
  var spots = document.querySelectorAll("[data-ad]");
  if (live) {
    var s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(A.publisherId);
    document.head.appendChild(s);
  }
  spots.forEach(function (el) {
    var key = el.getAttribute("data-ad"), slot = (A.slots || {})[key];
    if (live && slot) {
      var shape = key === "mobileAnchor" ? ' style="display:inline-block;width:320px;height:50px"' : ' style="display:block" data-ad-format="auto" data-full-width-responsive="true"';
      el.innerHTML = '<ins class="adsbygoogle"' + shape + ' data-ad-client="' + esc(A.publisherId) + '" data-ad-slot="' + esc(slot) + '"></ins>';
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (err) {}
    } else if (A.showPlaceholders) {
      el.innerHTML = '<div class="ad-ph" aria-hidden="true">Ad space<small>' + esc(labels[key] || key) + '</small></div>';
    } else {
      el.hidden = true;
    }
    if (key === "mobileAnchor" && !el.hidden) {
      var x = document.createElement("button");
      x.className = "ad-x"; x.type = "button"; x.setAttribute("aria-label", "Close ad"); x.textContent = "×";
      x.addEventListener("click", function () { el.remove(); });
      el.appendChild(x);
    }
  });
})();

  /* ---------- subscriber goal (home) ---------- */
  (function () {
    var box = document.getElementById("subgoal");
    if (!box) return;
    var cfg = window.DR_SUBGOAL || {};
    var current = Number(cfg.current);
    var goal = Number(cfg.goal);
    if (!isFinite(current) || !isFinite(goal) || goal <= 0) return;
    if (current < 0) current = 0;
    var remaining = Math.max(0, Math.round(goal - current));
    var pct = Math.max(0, Math.min(100, Math.round((current / goal) * 100)));
    var asOf = cfg.asOf || "";
    function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
    var curEl = box.querySelector("[data-sub-current]");
    var goalEl = box.querySelector("[data-sub-goal]");
    var pctEl = box.querySelector("[data-sub-pct]");
    var leftEl = box.querySelector("[data-sub-left]");
    var asEl = box.querySelector("[data-sub-asof]");
    var bar = box.querySelector(".subgoal-bar");
    var fill = box.querySelector(".subgoal-fill");
    if (goalEl) goalEl.textContent = fmt(goal);
    if (asEl && asOf) asEl.textContent = asOf;
    if (pctEl) pctEl.textContent = String(pct);
    if (leftEl) leftEl.textContent = remaining === 0 ? "Goal reached" : fmt(remaining) + " to go";
    if (bar) {
      bar.setAttribute("aria-valuenow", String(Math.min(current, goal)));
      bar.setAttribute("aria-valuemax", String(goal));
      bar.setAttribute("aria-valuetext", fmt(current) + " of " + fmt(goal) + " subscribers (" + pct + "%)");
    }
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !fill) {
      if (curEl) curEl.textContent = fmt(current);
      if (fill) fill.style.width = pct + "%";
      return;
    }
    fill.style.width = "0%";
    if (curEl) curEl.textContent = "0";
    var start = null, dur = 900;
    function tick(ts) {
      if (start == null) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var e = 1 - Math.pow(1 - t, 3);
      if (curEl) curEl.textContent = fmt(current * e);
      fill.style.width = (pct * e) + "%";
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

