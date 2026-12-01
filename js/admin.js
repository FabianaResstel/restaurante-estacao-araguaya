/*
  Admin page: login, then a form built from the current content
  (js/content.js + what was saved before). Saves only the editable
  values to /api/content. Photos are resized in the browser and
  uploaded to /api/photo.
  The password is kept only in sessionStorage (gone when the tab closes)
  and is checked only on the server (ADMIN_PASSWORD on Netlify).
*/
(function () {
  "use strict";

  var C = window.SITE_CONTENT;
  var PASSWORD_KEY = "adminPassword";
  var PHOTO_MAX_SIDE = 1600;            // px, longest side
  var PHOTO_MAX_BYTES = 1.5 * 1024 * 1024;
  var MAX_PRICE = 999;

  // Photos shown in the "Fotos" section, in page order
  var PHOTOS = [
    { slot: "hero", label: "Foto do topo (principal)" },
    { slot: "sobre", label: "Sobre" },
    { slot: "family", label: "Foto da família (Sobre)" },
    { slot: "buffetPolenta", label: "Buffet – 1ª foto" },
    { slot: "buffetSaladas", label: "Buffet – 2ª foto" },
    { slot: "marmita", label: "Marmita (ao lado do pedido)" },
    { slot: "vilaEstacao", label: "Araguaya – 1ª foto" },
    { slot: "vilaEuAmo", label: "Araguaya – 2ª foto" }
  ];

  var password = "";
  var dirty = false; // unsaved changes?

  /* ---------- Small helpers ---------- */

  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function get(path) {
    return path.split(".").reduce(function (obj, key) {
      return obj == null ? undefined : obj[key];
    }, C);
  }

  function showMsg(node, text, kind) {
    node.className = "form-msg" + (kind ? " is-" + kind : "");
    node.textContent = text || "";
  }

  function storage(action, value) {
    try {
      if (action === "get") return sessionStorage.getItem(PASSWORD_KEY) || "";
      if (action === "set") sessionStorage.setItem(PASSWORD_KEY, value);
      if (action === "remove") sessionStorage.removeItem(PASSWORD_KEY);
    } catch (e) { /* private mode: password lives only in memory */ }
    return "";
  }

  // fetch with the password header
  function api(url, options) {
    options = options || {};
    options.headers = options.headers || {};
    options.headers["x-admin-password"] = encodeURIComponent(password);
    return fetch(url, options);
  }

  function formatPrice(value) {
    return Number(value).toFixed(2).replace(".", ",");
  }

  // "22" / "22,5" / "R$ 22,50" → 22.5 ; invalid → NaN
  function parsePrice(text) {
    var clean = text.replace(/R\$/i, "").replace(/\s/g, "").replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(clean)) return NaN;
    var n = Number(clean);
    return n <= MAX_PRICE ? n : NaN;
  }

  /* ---------- Login ---------- */

  function checkPassword() {
    return api("/api/login", { method: "POST" }).then(function (res) {
      if (res.status === 204) return true;
      if (res.status === 401) return false;
      throw new Error("HTTP " + res.status);
    });
  }

  function showLogin(message, kind) {
    $("loading").textContent = "";
    $("editor").hidden = true;
    $("logout").hidden = true;
    $("login-screen").hidden = false;
    showMsg($("login-msg"), message, kind);
    $("password").focus();
  }

  function onLogin(event) {
    event.preventDefault();
    var input = $("password");
    var button = $("login-btn");
    password = input.value;
    if (!password) {
      showMsg($("login-msg"), "Digite a senha.", "error");
      return;
    }
    button.disabled = true;
    showMsg($("login-msg"), "Verificando…", "info");
    checkPassword()
      .then(function (ok) {
        if (!ok) {
          showMsg($("login-msg"), "Senha incorreta. Tente de novo.", "error");
          input.select();
          return;
        }
        storage("set", password);
        input.value = "";
        $("login-screen").hidden = true;
        openEditor();
      })
      .catch(function () {
        showMsg($("login-msg"), "Não foi possível conectar. Verifique a internet e tente de novo.", "error");
      })
      .then(function () { button.disabled = false; });
  }

  function logout() {
    if (dirty && !confirm("Você tem alterações não salvas. Sair mesmo assim?")) return;
    dirty = false;
    storage("remove");
    location.reload();
  }

  /* ---------- Building the form ---------- */

  function textField(path, label, options) {
    return Object.assign({ kind: "text", path: path, label: label }, options);
  }
  function paragraphsField(path, label) {
    return { kind: "paragraphs", path: path, label: label, note: "Deixe uma linha em branco entre os parágrafos." };
  }
  function priceField(path, label) {
    return { kind: "price", path: path, label: label };
  }

  function sectionsSpec() {
    return [
      { title: "Início (topo da página)", fields: [
        textField("hero.kicker", "Linha acima do nome"),
        textField("restaurant.tagline", "Frase de boas-vindas")
      ] },
      { title: "Sobre", fields: [
        textField("sobre.eyebrow", "Texto pequeno acima do título"),
        textField("sobre.title", "Título"),
        paragraphsField("sobre.paragraphs", "Texto"),
        textField("photos.family.caption", "Legenda da foto da família", { optional: true })
      ] },
      { title: "Buffet", fields: [
        textField("buffet.eyebrow", "Texto pequeno acima do título"),
        textField("buffet.title", "Título"),
        paragraphsField("buffet.paragraphs", "Texto")
      ] },
      { title: "Marmitas", fields: [
        textField("marmitas.eyebrow", "Texto pequeno acima do título"),
        textField("marmitas.title", "Título"),
        textField("marmitas.intro", "Introdução"),
        textField("marmitas.included", "O que vem em todas"),
        textField("marmitas.orderModes", "Formas de pedido (abaixo do botão)")
      ] },
      { title: "Preços das marmitas", fields: [
        priceField("prices.mediaCaldo", "Média – feijão caldo"),
        priceField("prices.mediaTropeiro", "Média – feijão tropeiro"),
        priceField("prices.grandeCaldo", "Grande – feijão caldo"),
        priceField("prices.grandeTropeiro", "Grande – feijão tropeiro")
      ] },
      { title: "Adicionais", note: "Preço somado a cada marmita.", fields: C.menu.extras.map(function (x, i) {
        return priceField("menu.extras." + i + ".price", x.name);
      }) },
      { title: "Bebidas", fields: C.menu.drinks.map(function (d, i) {
        return priceField("menu.drinks." + i + ".price", d.name);
      }) },
      { title: "Taxas de entrega", note: "Use 0 para entrega grátis. A frase “Entregamos em…” do site é montada com estas taxas.",
        fields: C.delivery.areas.map(function (a, i) {
          return priceField("delivery.areas." + i + ".fee", a.name);
        }) },
      { title: "Horário", fields: C.hours.schedule.reduce(function (list, row, i) {
        return list.concat([
          textField("hours.schedule." + i + ".days", "Dias (linha " + (i + 1) + ")"),
          textField("hours.schedule." + i + ".time", "Horário (linha " + (i + 1) + ")")
        ]);
      }, []).concat([
        textField("pickup.note", "Aviso abaixo do horário de retirada/entrega")
      ]) },
      { title: "Endereço", fields: [
        textField("address.line", "Endereço", { note: "Também usado no botão “Abrir no Google Maps”." })
      ] },
      { title: "Araguaya (a vila)", fields: [
        textField("araguaya.eyebrow", "Texto pequeno acima do título"),
        textField("araguaya.title", "Título"),
        paragraphsField("araguaya.paragraphs", "Texto")
      ] }
    ];
  }

  var fieldCount = 0;

  function buildField(spec) {
    var id = "f" + (++fieldCount);
    var box = el("div", "field");
    var label = el("label", null, spec.label);
    label.htmlFor = id;
    box.appendChild(label);

    var value = get(spec.path);
    var input;
    if (spec.kind === "paragraphs") {
      input = document.createElement("textarea");
      input.rows = 7;
      input.value = (value || []).join("\n\n");
    } else {
      input = document.createElement("input");
      input.type = "text";
      if (spec.kind === "price") {
        input.inputMode = "decimal";
        input.value = formatPrice(value);
      } else {
        input.value = value || "";
      }
    }
    input.id = id;
    input.dataset.path = spec.path;
    input.dataset.kind = spec.kind;
    input.dataset.label = spec.label;
    if (spec.optional) input.dataset.optional = "1";

    if (spec.kind === "price") {
      var wrap = el("div", "price-input");
      wrap.appendChild(input);
      box.appendChild(wrap);
    } else {
      box.appendChild(input);
    }
    if (spec.note) box.appendChild(el("p", "field__note", spec.note));
    return box;
  }

  function buildSection(title, note) {
    var section = el("section", "card admin-section");
    section.appendChild(el("h2", null, title));
    if (note) section.appendChild(el("p", "admin-section__note", note));
    return section;
  }

  function buildPhoto(photo) {
    var data = C.photos[photo.slot] || {};
    var box = el("div", "photo-edit");
    box.appendChild(el("p", "admin-subtitle", photo.label));

    var img = el("img", "photo-edit__img");
    img.src = data.file;
    img.alt = "";
    box.appendChild(img);

    // Current photo URL; saved with the rest of the form
    var fileInput = document.createElement("input");
    fileInput.type = "hidden";
    fileInput.dataset.path = "photos." + photo.slot + ".file";
    fileInput.dataset.kind = "file";
    fileInput.value = data.file || "";
    box.appendChild(fileInput);

    var picker = document.createElement("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.hidden = true;
    box.appendChild(picker);

    var button = el("button", "btn btn--outline btn--block", "Trocar foto");
    button.type = "button";
    button.addEventListener("click", function () { picker.click(); });
    box.appendChild(button);

    var msg = el("p", "form-msg");
    msg.setAttribute("aria-live", "polite");
    box.appendChild(msg);

    picker.addEventListener("change", function () {
      var file = picker.files[0];
      picker.value = "";
      if (!file) return;
      button.disabled = true;
      showMsg(msg, "Preparando e enviando a foto…", "info");
      uploadPhoto(photo.slot, file)
        .then(function (url) {
          fileInput.value = url;
          img.src = url;
          dirty = true;
          showMsg(msg, "Foto enviada! Clique em Salvar alterações para publicar.", "ok");
        })
        .catch(function (err) {
          showMsg(msg, err.message, "error");
        })
        .then(function () { button.disabled = false; });
    });

    if ("caption" in data && photo.slot !== "family") { // family caption is in "Sobre"
      box.appendChild(buildField(textField("photos." + photo.slot + ".caption", "Legenda", { optional: true })));
    }
    box.appendChild(buildField(textField("photos." + photo.slot + ".alt", "Descrição da foto",
      { note: "Para quem usa leitor de tela e para o Google. Ex.: “Prato de polenta no buffet”." })));
    return box;
  }

  function buildEditor() {
    var container = $("sections");
    container.replaceChildren();
    sectionsSpec().forEach(function (spec) {
      var section = buildSection(spec.title, spec.note);
      spec.fields.forEach(function (f) { section.appendChild(buildField(f)); });
      container.appendChild(section);
    });

    var photos = buildSection("Fotos", "As fotos são reduzidas automaticamente antes do envio.");
    PHOTOS.forEach(function (p) { photos.appendChild(buildPhoto(p)); });
    container.appendChild(photos);
  }

  function openEditor() {
    $("logout").hidden = false;
    $("loading").textContent = "Carregando…";
    window.loadSiteContent(10000).then(function (status) {
      if (status === "error") {
        // Never show the form with old content: saving it would erase earlier changes
        $("loading").textContent = "Não foi possível carregar o conteúdo salvo. Verifique a internet e recarregue a página.";
        return;
      }
      $("loading").textContent = "";
      buildEditor();
      $("editor").hidden = false;
    });
  }

  /* ---------- Photos: resize + upload ---------- */

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("Não foi possível abrir esta foto. Tente outra (JPG ou PNG)."));
      };
      img.src = url;
    });
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve) { canvas.toBlob(resolve, type, quality); });
  }

  // Resizes to max 1600px and converts to WebP (JPEG if the browser can't make WebP, e.g. older iPhones)
  function preparePhoto(file) {
    return loadImage(file).then(function (img) {
      var scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      var canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

      return canvasToBlob(canvas, "image/webp", 0.8)
        .then(function (blob) {
          return blob && blob.type === "image/webp" ? blob : canvasToBlob(canvas, "image/jpeg", 0.82);
        })
        .then(function (blob) {
          if (blob && blob.size > PHOTO_MAX_BYTES) return canvasToBlob(canvas, blob.type, 0.6);
          return blob;
        })
        .then(function (blob) {
          if (!blob) throw new Error("Não foi possível preparar esta foto. Tente outra.");
          if (blob.size > PHOTO_MAX_BYTES) throw new Error("Foto grande demais mesmo depois de reduzida. Tente outra.");
          return blob;
        });
    });
  }

  function uploadPhoto(slot, file) {
    return preparePhoto(file).then(function (blob) {
      return api("/api/photo?slot=" + encodeURIComponent(slot), {
        method: "POST",
        headers: { "content-type": blob.type },
        body: blob
      }).catch(function () {
        throw new Error("Não foi possível enviar a foto. Verifique a internet e tente de novo.");
      });
    }).then(function (res) {
      if (res.status === 401) throw new Error("Senha não aceita. Toque em “Sair” e entre de novo.");
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data.url) throw new Error(data.error || "Erro ao enviar a foto. Tente de novo.");
        return data.url;
      });
    });
  }

  /* ---------- Saving ---------- */

  // Sets obj.a.b.0.c = value, creating objects/arrays on the way
  function setPath(obj, path, value) {
    var keys = path.split(".");
    keys.slice(0, -1).forEach(function (key, i) {
      if (obj[key] == null) obj[key] = /^\d+$/.test(keys[i + 1]) ? [] : {};
      obj = obj[key];
    });
    obj[keys[keys.length - 1]] = value;
  }

  // Items with a "name" (adicionais, bebidas, áreas) are saved with their name,
  // so js/load-content.js can match them even if the order changes in content.js
  function addNames(saved, base) {
    Object.keys(saved).forEach(function (key) {
      var s = saved[key];
      var b = base[key];
      if (Array.isArray(s) && Array.isArray(b)) {
        s.forEach(function (item, i) {
          if (item && typeof item === "object" && b[i] && "name" in b[i]) item.name = b[i].name;
        });
      } else if (s && typeof s === "object" && b && typeof b === "object") {
        addNames(s, b);
      }
    });
  }

  // Reads the form → { data, errors }
  function collect() {
    var data = {};
    var errors = [];
    $("editor").querySelectorAll("[data-path]").forEach(function (input) {
      var kind = input.dataset.kind;
      var raw = input.value.trim();
      var value;
      var ok = true;

      if (kind === "price") {
        value = parsePrice(raw);
        ok = !isNaN(value);
      } else if (kind === "paragraphs") {
        value = raw.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
        ok = value.length > 0;
      } else {
        value = kind === "file" ? raw : raw.replace(/\s+/g, " ");
        ok = value !== "" || !!input.dataset.optional;
      }

      if (kind !== "file") input.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok) errors.push(input);
      setPath(data, input.dataset.path, value);
    });

    addNames(data, C);
    if (data.address && data.address.line) {
      data.address.mapsQuery = data.address.line.replace(/–/g, "-");
    }
    return { data: data, errors: errors };
  }

  function onSave(event) {
    event.preventDefault();
    var msg = $("save-msg");
    var button = $("save-btn");
    var result = collect();

    if (result.errors.length) {
      var names = result.errors.map(function (i) { return "“" + i.dataset.label + "”"; });
      showMsg(msg, "Confira: " + names.slice(0, 3).join(", ") + (names.length > 3 ? "…" : "") +
        ". Textos não podem ficar vazios e preços devem ser números (ex.: 22,00).", "error");
      result.errors[0].scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    button.disabled = true;
    showMsg(msg, "Salvando…", "info");
    api("/api/content", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(result.data)
    })
      .then(function (res) {
        if (res.status === 401) throw new Error("Senha não aceita. Toque em “Sair” e entre de novo.");
        if (!res.ok) throw new Error("Erro ao salvar (" + res.status + "). Tente de novo.");
        dirty = false;
        showMsg(msg, "Salvo! Abra o site para ver as mudanças.", "ok");
      })
      .catch(function (err) {
        var text = err instanceof TypeError
          ? "Não foi possível conectar. Verifique a internet e tente de novo."
          : err.message;
        showMsg(msg, text, "error");
      })
      .then(function () { button.disabled = false; });
  }

  /* ---------- Start ---------- */

  $("login-form").addEventListener("submit", onLogin);
  $("logout").addEventListener("click", logout);
  $("editor").addEventListener("submit", onSave);
  $("editor").addEventListener("input", function (e) {
    dirty = true;
    if (e.target.getAttribute("aria-invalid") === "true") e.target.removeAttribute("aria-invalid");
  });
  window.addEventListener("beforeunload", function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });

  password = storage("get");
  if (!password) {
    showLogin();
  } else {
    checkPassword()
      .then(function (ok) {
        if (ok) openEditor();
        else { storage("remove"); showLogin("Entre com a senha."); }
      })
      .catch(function () {
        showLogin("Não foi possível conectar. Verifique a internet e tente de novo.", "error");
      });
  }
})();
