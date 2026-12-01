/*
  Loads the content saved by the admin page (/api/content) and merges it
  over window.SITE_CONTENT (js/content.js), which stays the master copy:

  - Only keys that already exist in content.js are used, with the same type
    (text stays text, numbers stay numbers). Unknown keys are ignored.
  - Lists of texts (paragraphs) are replaced as a whole.
  - Lists of items (adicionais, bebidas, áreas, horários) never change size:
    items with a "name" are matched by name, others by position.

  window.loadSiteContent(timeoutMs) always resolves (never breaks the site) with:
    "saved" (saved content applied), "none" (nothing saved yet) or "error".
*/
(function () {
  "use strict";

  function isObject(x) {
    return x !== null && typeof x === "object" && !Array.isArray(x);
  }

  function sameType(base, value) {
    if (typeof base === "number") return typeof value === "number" && isFinite(value) && value >= 0;
    return typeof base === typeof value;
  }

  function mergeList(base, saved) {
    if (!Array.isArray(saved)) return base;

    // List of texts → replace (if every entry is text and there is at least one)
    if (base.every(function (x) { return typeof x === "string"; })) {
      var texts = saved.filter(function (x) { return typeof x === "string" && x.trim(); });
      return texts.length ? texts : base;
    }

    // List of items → merge each item with its saved twin
    base.forEach(function (item, i) {
      if (!isObject(item)) return;
      var twin = "name" in item
        ? saved.filter(function (s) { return isObject(s) && s.name === item.name; })[0]
        : saved[i];
      if (isObject(twin)) mergeInto(item, twin);
    });
    return base;
  }

  function mergeInto(base, saved) {
    Object.keys(saved).forEach(function (key) {
      if (!(key in base)) return;
      var b = base[key];
      var s = saved[key];
      if (Array.isArray(b)) base[key] = mergeList(b, s);
      else if (isObject(b)) { if (isObject(s)) mergeInto(b, s); }
      else if (sameType(b, s)) base[key] = s;
    });
  }

  window.loadSiteContent = function (timeoutMs) {
    var controller = "AbortController" in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, timeoutMs || 3000);

    return fetch("/api/content", { cache: "no-store", signal: controller && controller.signal })
      .then(function (res) {
        if (res.status === 404) return "none";
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json().then(function (saved) {
          if (!isObject(saved)) throw new Error("Invalid content");
          mergeInto(window.SITE_CONTENT, saved);
          return "saved";
        });
      })
      .catch(function (err) {
        console.warn("Using js/content.js (saved content not loaded):", err.message);
        return "error";
      })
      .then(function (status) {
        clearTimeout(timer);
        return status;
      });
  };
})();
