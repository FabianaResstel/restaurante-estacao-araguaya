/*
  Fills the page with the content from js/content.js (plus any changes
  saved on the admin page, see js/load-content.js)
  and runs the marmita order form (→ WhatsApp).
*/
(function () {
  "use strict";

  var C = window.SITE_CONTENT;
  if (!C) {
    console.error("SITE_CONTENT not found: check that js/content.js loads before js/main.js");
    return;
  }

  /* ---------- Helpers ---------- */

  function get(path) {
    return path.split(".").reduce(function (obj, key) {
      return obj == null ? undefined : obj[key];
    }, C);
  }

  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function formatBRL(value) {
    // Intl uses a non-breaking space after "R$"; use a normal space instead.
    return brl.format(value).replace(/ /g, " ");
  }

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // ["a", "b", "c"] → "a, b e c"
  function joinPt(list) {
    if (list.length < 2) return list.join("");
    return list.slice(0, -1).join(", ") + " e " + list[list.length - 1];
  }

  // Delivery fee: 0 → "grátis", otherwise "R$ 3,00"
  function feeText(fee) {
    return fee ? formatBRL(fee) : "grátis";
  }

  // "Araguaya" → "em Araguaya (grátis)"; "Até o campo..." → "até o campo... (R$ 3,00)"
  function areaPhrase(area) {
    var place = /^até /i.test(area.name) ? lowerFirst(area.name) : "em " + area.name;
    return place + " (" + feeText(area.fee) + ")";
  }

  function lowerFirst(text) {
    return text.charAt(0).toLowerCase() + text.slice(1);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function $(id) {
    return document.getElementById(id);
  }

  // Sets text safely (DOM nodes, no innerHTML). Every "❤" becomes a
  // <span class="heart">❤︎</span> so it renders as text in the brand color.
  function setText(node, text) {
    var parts = String(text).split(/❤[︎️]?/);
    node.replaceChildren();
    parts.forEach(function (part, i) {
      if (i > 0) {
        var heart = el("span", "heart", "❤︎");
        heart.setAttribute("aria-hidden", "false");
        node.appendChild(heart);
      }
      if (part) node.appendChild(document.createTextNode(part));
    });
  }

  /* ---------- Fill the page ---------- */

  function fillPage() {
    document.querySelectorAll("[data-text]").forEach(function (node) {
      var value = get(node.dataset.text);
      if (typeof value === "string" && value) setText(node, value);
    });

    document.querySelectorAll("[data-paragraphs]").forEach(function (node) {
      var list = get(node.dataset.paragraphs) || [];
      node.replaceChildren.apply(node, list.map(function (t) {
        var p = el("p");
        setText(p, t);
        return p;
      }));
    });

    document.querySelectorAll("[data-photo]").forEach(function (img) {
      var photo = C.photos[img.dataset.photo];
      if (!photo || !photo.file) return;
      if (img.getAttribute("src") !== photo.file) img.src = photo.file;
      img.alt = photo.alt || "";
    });

    document.querySelectorAll("[data-caption]").forEach(function (node) {
      var photo = C.photos[node.dataset.caption];
      if (photo && photo.caption) setText(node, photo.caption);
      else node.remove();
    });

    // Family photo: only shown when a file is set
    if (C.photos.family && C.photos.family.file) $("family-photo").hidden = false;

    document.querySelectorAll("[data-price]").forEach(function (node) {
      node.textContent = formatBRL(C.prices[node.dataset.price]);
    });

    document.querySelectorAll("[data-list]").forEach(function (node) {
      node.textContent = capitalize(joinPt(get(node.dataset.list) || []));
    });

    $("delivery-line").textContent = "Entregamos " + joinPt(C.delivery.areas.map(areaPhrase)) + ".";

    var hours = $("hours-list");
    C.hours.schedule.forEach(function (row) {
      hours.appendChild(el("dt", null, row.days));
      hours.appendChild(el("dd", null, row.time));
    });

    $("maps-link").href =
      "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.address.mapsQuery);

    document.querySelectorAll('[data-link="whatsapp"]').forEach(function (a) {
      a.href = "https://wa.me/" + C.contact.whatsappNumber;
    });
    document.querySelectorAll('[data-link="instagram"]').forEach(function (a) {
      a.href = C.contact.instagramUrl;
    });

    $("year").textContent = new Date().getFullYear();
  }

  /* ---------- Order form ---------- */

  var SIZES = {
    media: { label: "Média", meats: 1, sub: "1 carne" },
    grande: { label: "Grande", meats: 2, sub: "2 carnes" }
  };
  var FEIJOES = {
    caldo: "Feijão caldo",
    tropeiro: "Feijão tropeiro"
  };

  var form, qtyInput, builderMsg, sendMsg, meat1, meat2, noteInput;
  var drinkType, drinkFlavor, drinkQty, drinkMsg;
  var cart = [];   // marmitas
  var drinks = []; // bebidas for the whole order
  var nextId = 1;

  function unitPrice(size, feijao) {
    return C.prices[size + capitalize(feijao)]; // e.g. "grandeTropeiro"
  }

  // Adicionais ticked in the builder → [{ name, price }]
  function selectedExtras() {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="extra"]:checked'),
      function (input) { return C.menu.extras[Number(input.value)]; }
    );
  }

  function sumPrices(list) {
    return list.reduce(function (sum, x) { return sum + x.price; }, 0);
  }

  function clampQty(input) {
    var n = parseInt(input.value, 10);
    if (isNaN(n)) n = 1;
    return Math.min(20, Math.max(1, n));
  }

  function renderChips(containerId, name, type, options) {
    var box = $(containerId);
    options.forEach(function (opt) {
      var label = el("label", "chip");
      var input = document.createElement("input");
      input.type = type;
      input.name = name;
      input.value = opt.value;
      var span = el("span", null, opt.label);
      if (opt.sub) span.appendChild(el("small", null, opt.sub));
      label.appendChild(input);
      label.appendChild(span);
      box.appendChild(label);
    });
  }

  function checkedValue(name) {
    var input = form.querySelector('input[name="' + name + '"]:checked');
    return input ? input.value : "";
  }

  // Selects that count for the current size: Média → 1, Grande → 2
  function activeMeatSelects() {
    return checkedValue("size") === "grande" ? [meat1, meat2] : [meat1];
  }

  function showMsg(node, text, kind) {
    node.className = "form-msg" + (kind ? " is-" + kind : "");
    node.replaceChildren();
    if (text) node.textContent = text;
  }

  function getQty() {
    return clampQty(qtyInput);
  }

  function updateMeatFields() {
    var size = checkedValue("size");
    var grande = size === "grande";
    $("meat-hint").textContent = !size
      ? "(escolha o tamanho primeiro)"
      : grande ? "(escolha 2, podem ser iguais)" : "(escolha 1)";
    $("meat-1-label").textContent = grande ? "1ª carne" : "Carne";
    $("meat-2-field").hidden = !grande;
  }

  function updateBuilderPrice() {
    var size = checkedValue("size");
    var feijao = checkedValue("feijao");
    var box = $("builder-price");
    box.replaceChildren();
    if (!size || !feijao) {
      box.textContent = "Escolha o tamanho e o feijão para ver o preço.";
      return;
    }
    var unit = unitPrice(size, feijao) + sumPrices(selectedExtras());
    var qty = getQty();
    box.appendChild(document.createTextNode("Valor: "));
    if (qty > 1) box.appendChild(document.createTextNode(qty + " × " + formatBRL(unit) + " = "));
    box.appendChild(el("strong", null, formatBRL(unit * qty)));
  }

  function clearMissing(group) {
    var fs = form.querySelector('.choice[data-group="' + group + '"]');
    if (fs) fs.classList.remove("is-missing");
  }

  // Clears the marmita builder only (keeps "Retirada ou entrega" choices)
  function resetBuilder() {
    form.querySelectorAll(".choice:not(.order-choice) input").forEach(function (i) { i.checked = false; });
    form.querySelectorAll(".choice:not(.order-choice)").forEach(function (fs) { fs.classList.remove("is-missing"); });
    [meat1, meat2].forEach(function (s) { s.value = ""; s.removeAttribute("aria-invalid"); });
    qtyInput.value = 1;
    noteInput.value = "";
    updateMeatFields();
    updateBuilderPrice();
  }

  function addItem() {
    var size = checkedValue("size");
    var meatSelects = activeMeatSelects();
    var item = {
      id: nextId++,
      size: size,
      feijao: checkedValue("feijao"),
      meats: meatSelects.map(function (s) { return s.value; }),
      fritura: checkedValue("fritura"),
      salada: checkedValue("salada"),
      extras: selectedExtras(),
      qty: getQty(),
      note: noteInput.value.trim().replace(/\s+/g, " ")
    };

    var missing = [];
    function need(ok, group, text) {
      var fs = form.querySelector('.choice[data-group="' + group + '"]');
      fs.classList.toggle("is-missing", !ok);
      if (!ok) missing.push({ fs: fs, text: text });
    }
    need(!!item.size, "size", "o tamanho");
    need(!!item.feijao, "feijao", "o feijão");
    meatSelects.forEach(function (s) {
      s.setAttribute("aria-invalid", s.value ? "false" : "true");
    });
    var emptyMeats = item.meats.filter(function (m) { return !m; }).length;
    var meatText = "a carne";
    if (size === "grande") {
      meatText = emptyMeats === 2 ? "as 2 carnes" : (item.meats[0] ? "a 2ª carne" : "a 1ª carne");
    }
    need(emptyMeats === 0, "meat", meatText);
    need(!!item.fritura, "fritura", "a fritura");
    need(!!item.salada, "salada", "a salada");

    if (missing.length) {
      showMsg(builderMsg, "Quase lá! Falta escolher " +
        joinPt(missing.map(function (m) { return m.text; })) + ".", "error");
      missing[0].fs.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    item.unit = unitPrice(item.size, item.feijao) + sumPrices(item.extras);
    cart.push(item);
    renderCart();
    resetBuilder();
    showMsg(builderMsg, "Marmita adicionada ao pedido! Monte outra ou finalize abaixo.", "ok");
    if (cart.length === 1) showMsg(sendMsg, "");
  }

  function itemTitle(item) {
    return item.qty + "x " + SIZES[item.size].label + " – " + FEIJOES[item.feijao];
  }

  function meatsText(meats) {
    if (meats.length === 1) return "Carne: " + meats[0];
    if (meats[0] === meats[1]) return "Carnes: 2x " + meats[0];
    return "Carnes: " + meats.join(", ");
  }

  function itemDetails(item) {
    return meatsText(item.meats) + " · Fritura: " + item.fritura + " · Salada: " + item.salada;
  }

  function extrasText(item) {
    return "Adicionais: " + item.extras.map(function (x) { return lowerFirst(x.name); }).join(", ");
  }

  function drinkTitle(d) {
    return d.qty + "x " + d.name + " – " + d.flavor;
  }

  /* ----- Retirada ou entrega ----- */

  function isDelivery() {
    return checkedValue("mode") === "entrega";
  }

  // Chosen delivery area, or undefined (pickup or no area chosen yet)
  function deliveryArea() {
    return isDelivery() ? C.delivery.areas[checkedValue("area")] : undefined;
  }

  function deliveryFee() {
    var area = deliveryArea();
    return area ? area.fee : 0;
  }

  function updateDeliveryFields() {
    var delivery = isDelivery();
    $("delivery-fields").hidden = !delivery;
    $("time-label").textContent = delivery ? "Horário de entrega" : "Horário de retirada";
    renderCart();
  }

  function cartTotal() {
    var marmitas = cart.reduce(function (sum, it) { return sum + it.unit * it.qty; }, 0);
    var bebidas = drinks.reduce(function (sum, d) { return sum + d.price * d.qty; }, 0);
    return marmitas + bebidas + deliveryFee();
  }

  // "− 2 +" control for a cart line (marmita or bebida).
  // Changes line.qty (max 20); at 0 it calls onRemove instead.
  function qtyControl(line, onRemove) {
    function button(step, text, label) {
      var btn = el("button", "qty__btn", text);
      btn.type = "button";
      btn.setAttribute("aria-label", label);
      btn.addEventListener("click", function () {
        line.qty = Math.min(20, line.qty + step);
        if (line.qty === 0) onRemove();
        renderCart();
      });
      return btn;
    }
    var box = el("div", "qty qty--cart");
    box.appendChild(button(-1, "−", "Diminuir quantidade"));
    box.appendChild(el("span", "qty__value", line.qty));
    box.appendChild(button(1, "+", "Aumentar quantidade"));
    return box;
  }

  function renderCart() {
    var list = $("cart-list");
    list.replaceChildren();
    cart.forEach(function (item, index) {
      var li = el("li", "cart__item");
      li.appendChild(el("span", "cart__name", (index + 1) + ") " + itemTitle(item)));
      li.appendChild(el("span", "cart__price", formatBRL(item.unit * item.qty)));
      li.appendChild(el("span", "cart__details", itemDetails(item)));
      if (item.extras.length) li.appendChild(el("span", "cart__extras", extrasText(item)));
      if (item.note) li.appendChild(el("span", "cart__note", "Obs.: " + item.note));
      li.appendChild(qtyControl(item, function () {
        cart = cart.filter(function (it) { return it.id !== item.id; });
        showMsg(builderMsg, "Marmita removida do pedido.", "info");
      }));
      list.appendChild(li);
    });

    var drinkList = $("cart-drinks");
    drinkList.replaceChildren();
    drinks.forEach(function (d) {
      var li = el("li", "cart__item");
      li.appendChild(el("span", "cart__name", drinkTitle(d)));
      li.appendChild(el("span", "cart__price", formatBRL(d.price * d.qty)));
      li.appendChild(qtyControl(d, function () {
        drinks = drinks.filter(function (x) { return x !== d; });
        showMsg(drinkMsg, "Bebida removida do pedido.", "info");
      }));
      drinkList.appendChild(li);
    });
    $("cart-drinks-title").hidden = drinks.length === 0;

    var area = deliveryArea();
    $("cart-fee").hidden = !isDelivery();
    $("cart-fee-value").textContent = area ? capitalize(feeText(area.fee)) : "Escolha a área";

    $("cart-empty").hidden = cart.length > 0 || drinks.length > 0;
    $("cart-total").textContent = formatBRL(cartTotal());
  }

  /* ----- Bebidas ----- */

  function fillDrinkFlavors() {
    var drink = C.menu.drinks[drinkType.value];
    drinkFlavor.replaceChildren();
    var first = el("option", null, drink ? "Escolha o sabor" : "Escolha a bebida primeiro");
    first.value = "";
    drinkFlavor.appendChild(first);
    if (drink) {
      drink.flavors.forEach(function (f) {
        var opt = el("option", null, f);
        opt.value = f;
        drinkFlavor.appendChild(opt);
      });
    }
    drinkFlavor.disabled = !drink;
  }

  function addDrink() {
    var drink = C.menu.drinks[drinkType.value];
    var flavor = drinkFlavor.value;
    drinkType.setAttribute("aria-invalid", drink ? "false" : "true");
    if (drink) drinkFlavor.setAttribute("aria-invalid", flavor ? "false" : "true");
    if (!drink || !flavor) {
      showMsg(drinkMsg, drink ? "Escolha o sabor da bebida." : "Escolha a bebida e o sabor.", "error");
      return;
    }
    var qty = clampQty(drinkQty);
    // Same drink + flavor again → just add to its quantity
    var same = drinks.filter(function (d) { return d.name === drink.name && d.flavor === flavor; })[0];
    if (same) same.qty = Math.min(20, same.qty + qty);
    else drinks.push({ name: drink.name, price: drink.price, flavor: flavor, qty: qty });

    renderCart();
    drinkType.value = "";
    drinkType.removeAttribute("aria-invalid");
    drinkFlavor.removeAttribute("aria-invalid");
    fillDrinkFlavors();
    drinkQty.value = 1;
    showMsg(drinkMsg, "Bebida adicionada ao pedido!", "ok");
  }

  function buildMessage(name, time, address, reference) {
    var lines = ["Olá! Gostaria de fazer um pedido:", ""];
    cart.forEach(function (item, index) {
      var line = (index + 1) + ") " + itemTitle(item) + " · " + formatBRL(item.unit * item.qty);
      if (item.qty > 1) line += " (" + formatBRL(item.unit) + " cada)";
      lines.push(line);
      lines.push(itemDetails(item));
      if (item.extras.length) lines.push(extrasText(item));
      if (item.note) lines.push("Obs.: " + item.note);
      lines.push("");
    });
    if (drinks.length) {
      lines.push("Bebidas:");
      drinks.forEach(function (d) {
        lines.push(drinkTitle(d) + " · " + formatBRL(d.price * d.qty));
      });
      lines.push("");
    }
    var area = deliveryArea();
    if (area) {
      lines.push("Entrega:");
      lines.push("Área: " + area.name);
      lines.push("Endereço: " + address);
      if (reference) lines.push("Ponto de referência: " + reference);
      lines.push("Taxa de entrega: " + capitalize(feeText(area.fee)));
      lines.push("");
    }
    lines.push("Total: " + formatBRL(cartTotal()));
    lines.push((area ? "Entrega: " : "Retirada: ") + time + " · Nome: " + name);
    return lines.join("\n");
  }

  function cleanText(input) {
    return input.value.trim().replace(/\s+/g, " ");
  }

  function onSubmit(event) {
    event.preventDefault();
    var nameInput = $("customer-name");
    var timeSelect = $("pickup-time");
    var addressInput = $("delivery-address");
    var name = cleanText(nameInput);
    var time = timeSelect.value;
    var address = cleanText(addressInput);
    var reference = cleanText($("delivery-reference"));
    var delivery = isDelivery();
    var areaFs = form.querySelector('.choice[data-group="area"]');
    var missingArea = delivery && !deliveryArea();
    var missingAddress = delivery && !address;

    nameInput.setAttribute("aria-invalid", name ? "false" : "true");
    timeSelect.setAttribute("aria-invalid", time ? "false" : "true");
    addressInput.setAttribute("aria-invalid", missingAddress ? "true" : "false");
    areaFs.classList.toggle("is-missing", missingArea);

    var problems = [];
    if (!cart.length) problems.push("adicione pelo menos uma marmita (clique em “Adicionar ao pedido”)");
    if (missingArea) problems.push("escolha a área de entrega");
    if (missingAddress) problems.push("digite o endereço");
    if (!name) problems.push("digite seu nome");
    if (!time) problems.push("escolha o horário de " + (delivery ? "entrega" : "retirada"));

    if (problems.length) {
      showMsg(sendMsg, "Para enviar, " + joinPt(problems) + ".", "error");
      if (!cart.length) $("add-item").scrollIntoView({ behavior: "smooth", block: "center" });
      else if (missingArea) areaFs.scrollIntoView({ behavior: "smooth", block: "center" });
      else if (missingAddress) addressInput.focus();
      else if (!name) nameInput.focus();
      else timeSelect.focus();
      return;
    }

    var url = "https://wa.me/" + C.contact.whatsappNumber + "?text=" +
      encodeURIComponent(buildMessage(name, time, address, reference));
    window.open(url, "_blank", "noopener");

    // Fallback link in case the browser blocked the new tab
    showMsg(sendMsg, "Abrimos o WhatsApp com seu pedido. Agora é só clicar para enviar! ", "ok");
    var link = el("a", null, "Não abriu? Clique aqui.");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    sendMsg.appendChild(link);
  }

  function fillPickupTimes() {
    var select = $("pickup-time");
    var p = C.pickup;
    function toMin(hhmm) {
      var parts = hhmm.split(":");
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    }
    for (var m = toMin(p.firstTime); m <= toMin(p.lastTime); m += p.stepMinutes) {
      var hh = String(Math.floor(m / 60)).padStart(2, "0");
      var mm = String(m % 60).padStart(2, "0");
      var opt = el("option", null, hh + ":" + mm);
      opt.value = hh + ":" + mm;
      select.appendChild(opt);
    }
  }

  function setupOrderForm() {
    form = $("pedido");
    qtyInput = $("qty");
    builderMsg = $("builder-msg");
    sendMsg = $("send-msg");
    meat1 = $("meat-1");
    meat2 = $("meat-2");
    noteInput = $("item-note");
    drinkType = $("drink-type");
    drinkFlavor = $("drink-flavor");
    drinkQty = $("drink-qty");
    drinkMsg = $("drink-msg");

    renderChips("opt-size", "size", "radio", Object.keys(SIZES).map(function (k) {
      return { value: k, label: SIZES[k].label, sub: SIZES[k].sub };
    }));
    renderChips("opt-feijao", "feijao", "radio", Object.keys(FEIJOES).map(function (k) {
      return { value: k, label: FEIJOES[k] };
    }));
    function simple(list) {
      return list.map(function (v) { return { value: v, label: capitalize(v) }; });
    }
    [meat1, meat2].forEach(function (select) {
      C.menu.meats.forEach(function (m) {
        var opt = el("option", null, capitalize(m));
        opt.value = m;
        select.appendChild(opt);
      });
    });
    renderChips("opt-fritura", "fritura", "radio", simple(C.menu.frituras));
    renderChips("opt-salada", "salada", "radio", simple(C.menu.saladas));
    renderChips("opt-extras", "extra", "checkbox", C.menu.extras.map(function (x, i) {
      return { value: String(i), label: x.name, sub: "+ " + formatBRL(x.price) };
    }));

    C.menu.drinks.forEach(function (d, i) {
      var opt = el("option", null, d.name + " – " + formatBRL(d.price));
      opt.value = String(i);
      drinkType.appendChild(opt);
    });
    drinkType.addEventListener("change", function () {
      drinkType.removeAttribute("aria-invalid");
      showMsg(drinkMsg, "");
      fillDrinkFlavors();
    });
    drinkFlavor.addEventListener("change", function () {
      drinkFlavor.removeAttribute("aria-invalid");
      showMsg(drinkMsg, "");
    });
    $("add-drink").addEventListener("click", addDrink);

    renderChips("opt-mode", "mode", "radio", [
      { value: "retirada", label: "Retirar no restaurante" },
      { value: "entrega", label: "Entrega" }
    ]);
    form.querySelector('input[name="mode"][value="retirada"]').checked = true;
    renderChips("opt-area", "area", "radio", C.delivery.areas.map(function (a, i) {
      return { value: String(i), label: a.name + " — " + feeText(a.fee) };
    }));

    fillPickupTimes();

    form.addEventListener("change", function (e) {
      var t = e.target;
      if (!t.name && !t.id) return;
      if (t.closest(".choice:not(.order-choice)")) showMsg(builderMsg, "");
      if (t.name === "mode" || t.name === "area") updateDeliveryFields();
      if (t.name === "area") clearMissing("area");
      if (t.id === "delivery-address" && t.value.trim()) t.removeAttribute("aria-invalid");
      if (t.name === "size") updateMeatFields();
      if (t.name === "size" || t.name === "feijao" || t.name === "fritura" || t.name === "salada") clearMissing(t.name);
      if (t === meat1 || t === meat2) {
        if (t.value) t.removeAttribute("aria-invalid");
        var allMeats = activeMeatSelects().every(function (s) { return s.value; });
        if (allMeats) clearMissing("meat");
      }
      if (t.id === "qty") qtyInput.value = getQty();
      if (t.id === "customer-name" || t.id === "pickup-time") t.removeAttribute("aria-invalid");
      updateBuilderPrice();
    });

    // −/+ buttons change the quantity box next to them (marmita or bebida)
    form.querySelectorAll(".qty__btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = btn.closest(".qty").querySelector("input");
        input.value = Math.min(20, Math.max(1, clampQty(input) + parseInt(btn.dataset.step, 10)));
        updateBuilderPrice();
      });
    });
    qtyInput.addEventListener("input", updateBuilderPrice);
    [qtyInput, drinkQty].forEach(function (input) {
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); input.blur(); }
      });
    });

    $("add-item").addEventListener("click", addItem);
    form.addEventListener("submit", onSubmit);

    updateMeatFields();
    updateBuilderPrice();
    renderCart();
  }

  /* ---------- Sticky "Faça seu pedido" button (mobile) ---------- */

  function setupSticky() {
    var sticky = $("sticky-order");
    if (!("IntersectionObserver" in window)) {
      sticky.classList.remove("is-hidden");
      return;
    }
    var visible = new Set();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      // Hide while the hero (has its own button) or the order form is on screen
      sticky.classList.toggle("is-hidden", visible.size > 0);
    });
    observer.observe(document.querySelector(".hero"));
    observer.observe($("pedido"));
  }

  function start() {
    fillPage();
    setupOrderForm();
    setupSticky();
  }

  // Use the content saved by the admin page (if any), then fill the page.
  // If loading fails, js/content.js is used as it is.
  if (window.loadSiteContent) window.loadSiteContent(3000).then(start);
  else start();
})();
