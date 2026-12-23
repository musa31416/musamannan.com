/* Public Leem Lab pages (Learning Curve). The text is open to everyone.
   Figures and papers stay encrypted: visitors see a blurred placeholder, and a
   click asks for the Leem Lab password. Lab members who are already unlocked
   (or unlock here) get the real figures and files, decrypted in the browser. */
(function () {
  "use strict";
  var KEY = "leemlab-key-v1", CFG = "/leemlab/_gate/config.json";
  var MSG = "Copyrighted content. You need a password to open this, or be a member of the Leem Lab, because we are cool 😉";
  function b64d(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function b64e(u) { var s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function stored() { try { return sessionStorage.getItem(KEY) || localStorage.getItem(KEY); } catch (e) { return null; } }

  var keyP = null;
  function useKey(raw) { keyP = crypto.subtle.importKey("raw", b64d(raw), "AES-GCM", false, ["decrypt"]); }
  var TYPES = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", svg: "image/svg+xml", gif: "image/gif", webp: "image/webp", pdf: "application/pdf",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
  var cache = {};
  function blobURL(url) {
    if (cache[url]) return cache[url];
    var ext = (url.split(".").pop() || "").toLowerCase();
    cache[url] = Promise.all([keyP, fetch(url + ".enc").then(function (r) { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })]).then(function (a) {
      var u = new Uint8Array(a[1]); return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, a[0], u.slice(12));
    }).then(function (pt) { return URL.createObjectURL(new Blob([pt], { type: TYPES[ext] || "application/octet-stream" })); });
    return cache[url];
  }

  var imgs = Array.prototype.slice.call(document.querySelectorAll("img[data-esrc]"));
  function reveal(img) {
    if (img._e) return; img._e = 1;
    blobURL(img.getAttribute("data-esrc")).then(function (u) { img.src = u; img.classList.remove("lg-locked"); }).catch(function () { img._e = 0; });
  }
  function unlockAll() {
    document.documentElement.classList.add("lg-unlocked");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } }); }, { rootMargin: "600px 0px" });
      imgs.forEach(function (i) { io.observe(i); });
    } else imgs.forEach(reveal);
  }
  window.addEventListener("beforeprint", function () { if (keyP) imgs.forEach(reveal); });

  /* ---------- password dialog ---------- */
  var dlg = null;
  function dialog() {
    if (dlg) return dlg;
    dlg = document.createElement("div");
    dlg.className = "lg-modal"; dlg.hidden = true;
    dlg.innerHTML =
      '<form class="lg-modal-card" role="dialog" aria-modal="true" aria-labelledby="lg-m-t" autocomplete="on">' +
        '<button type="button" class="lg-m-x" aria-label="Close">&times;</button>' +
        '<div class="lg-m-lock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>' +
        '<p id="lg-m-t" class="lg-m-msg"></p>' +
        '<input type="text" name="username" value="leemlab" autocomplete="username" hidden>' +
        '<input class="lg-m-pw" type="password" name="password" autocomplete="current-password" placeholder="Password" required>' +
        '<label class="lg-m-rem"><input type="checkbox" class="lg-m-remember"> Remember this device</label>' +
        '<button type="submit" class="lg-m-go">Unlock</button>' +
        '<p class="lg-m-err" role="alert"></p>' +
      '</form>';
    dlg.querySelector(".lg-m-msg").textContent = MSG;
    document.body.appendChild(dlg);
    var form = dlg.querySelector("form"), pw = dlg.querySelector(".lg-m-pw"), err = dlg.querySelector(".lg-m-err"), go = dlg.querySelector(".lg-m-go");
    function close() { dlg.hidden = true; }
    dlg.querySelector(".lg-m-x").addEventListener("click", close);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !dlg.hidden) close(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = ""; go.disabled = true; go.textContent = "Checking…";
      var raw;
      fetch(CFG).then(function (r) { return r.json(); }).then(function (cfg) {
        return crypto.subtle.importKey("raw", new TextEncoder().encode(pw.value), "PBKDF2", false, ["deriveBits"]).then(function (k) {
          return crypto.subtle.deriveBits({ name: "PBKDF2", salt: b64d(cfg.salt), iterations: cfg.iter, hash: "SHA-256" }, k, 256);
        }).then(function (bits) {
          raw = new Uint8Array(bits);
          return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]).then(function (key) {
            var c = b64d(cfg.check); return crypto.subtle.decrypt({ name: "AES-GCM", iv: c.slice(0, 12) }, key, c.slice(12));
          });
        });
      }).then(function () {
        var s = b64e(raw);
        try { (dlg.querySelector(".lg-m-remember").checked ? localStorage : sessionStorage).setItem(KEY, s); } catch (x) {}
        useKey(s); close(); unlockAll();
      }).catch(function () { err.textContent = "That password is not right."; pw.select(); })
        .then(function () { go.disabled = false; go.textContent = "Unlock"; });
    });
    return dlg;
  }
  function ask() { var d = dialog(); d.hidden = false; d.querySelector(".lg-m-err").textContent = ""; setTimeout(function () { d.querySelector(".lg-m-pw").focus(); }, 30); }

  /* ---------- clicks on figures and files ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    var fig = t.closest && t.closest("figure .fig-btn");
    var link = t.closest && t.closest("a[data-ehref]");
    if (!keyP) {
      if ((fig && fig.querySelector("img.lg-locked")) || link) { e.preventDefault(); e.stopImmediatePropagation(); ask(); }
      return;
    }
    if (!link) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var url = link.getAttribute("data-ehref"), ext = (url.split(".").pop() || "").toLowerCase(), name = decodeURIComponent(url.split("/").pop());
    var view = /^(pdf|png|jpe?g|gif|svg|webp)$/.test(ext) && !link.hasAttribute("download");
    var w = view ? window.open("", "_blank") : null;
    if (w) { try { w.document.write("<title>" + name + "</title><p style=\"font:16px system-ui;margin:2em\">Opening " + name + "…</p>"); } catch (x) {} }
    blobURL(url).then(function (u) {
      if (w) { w.location.replace(u); return; }
      if (view) { location.href = u; return; }
      var d = document.createElement("a"); d.href = u; d.download = name; document.body.appendChild(d); d.click(); d.remove();
    }).catch(function () { if (w) w.close(); });
  }, true);

  var raw0 = stored();
  if (raw0) { useKey(raw0); unlockAll(); }
})();
