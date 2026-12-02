/* Danny Ripz shop demo (static GitHub Pages).
   Cart is {productId, qty} in localStorage. Prices come from the catalog below
   (sample placeholder prices only). Checkout never sends or stores buyer details:
   a confirmation is shown from sessionStorage and then cleared. */
(function () {
  "use strict";
  var CART_KEY = "drsite_shop_demo_cart_v1";
  var ORDER_KEY = "drsite_shop_demo_order";
  var CATALOG = [
    { id: 1, slug: "placeholder-card-a", name: "Placeholder Card A (example holo)", set: "Example Set — placeholder", condition: "Near Mint (example)",
      description: "Example listing for this demo shop. Sample price only — not a real card for sale. Replace with a real listing and your own photo before a real shop goes live.",
      priceCents: 1200, stock: 1, image: "assets/shop/placeholder-1.svg" },
    { id: 2, slug: "placeholder-card-b", name: "Placeholder Card B (example full art)", set: "Example Set — placeholder", condition: "Lightly Played (example)",
      description: "Example listing for this demo shop. Sample price only — not a real card for sale.",
      priceCents: 2500, stock: 1, image: "assets/shop/placeholder-2.svg" },
    { id: 3, slug: "placeholder-card-c", name: "Placeholder Card C (example reverse holo)", set: "Sample Set — placeholder", condition: "Near Mint (example)",
      description: "Example listing for this demo shop. Sample price only — not a real card for sale.",
      priceCents: 850, stock: 1, image: "assets/shop/placeholder-3.svg" },
    { id: 4, slug: "placeholder-graded-slab-d", name: "Placeholder Graded Slab D (example)", set: "Sample Set — placeholder", condition: "Graded 9 (example)",
      description: "Example graded-card listing (2 in stock) to try quantities. Sample price only — not a real card for sale.",
      priceCents: 4000, stock: 2, image: "assets/shop/placeholder-4.svg" }
  ];
  var MAX_QTY = 10;
  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
  var POSTAL_RE = /^[A-Za-z0-9][A-Za-z0-9 -]{1,18}$/;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  function money(c) {
    try { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format((c || 0) / 100); }
    catch (e) { return "$" + ((c || 0) / 100).toFixed(2); }
  }
  function byId(id) { return CATALOG.filter(function (p) { return p.id === id; })[0]; }
  function bySlug(slug) { return CATALOG.filter(function (p) { return p.slug === slug; })[0]; }

  var toastTimer;
  function toast(msg) {
    var t = $("[data-toast]"); if (!t) return;
    t.textContent = msg; t.hidden = false; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); t.hidden = true; }, 2600);
  }

  function sanitizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [], seen = {};
    raw.forEach(function (i) {
      var id = Number(i && i.productId), qty = Number(i && i.qty);
      if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1) return;
      var p = byId(id);
      if (!p) return;
      qty = Math.min(qty, p.stock, MAX_QTY);
      if (qty < 1) return;
      if (seen[id]) {
        out[seen[id] - 1].qty = Math.min(out[seen[id] - 1].qty + qty, p.stock, MAX_QTY);
      } else {
        seen[id] = out.push({ productId: id, qty: qty });
      }
    });
    return out;
  }
  function readCart() {
    try {
      var c = sanitizeCart(JSON.parse(localStorage.getItem(CART_KEY) || "[]"));
      return c;
    } catch (e) { return []; }
  }
  function writeCart(c) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(sanitizeCart(c))); } catch (e) { /* private mode / quota */ }
    updateCount();
  }
  function clearCheckoutData() {
    try { sessionStorage.removeItem(ORDER_KEY); } catch (e) { /* ignore */ }
  }
  function validDemoOrder(d) {
    if (!d || typeof d !== "object") return null;
    if (typeof d.number !== "string" || !/^DR-\d{8}-[A-HJ-NP-Z2-9]{6}$/.test(d.number)) return null;
    if (typeof d.firstName !== "string") return null;
    var first = d.firstName.replace(/[\u0000-\u001F\u007F<>]/g, "").trim().slice(0, 40);
    if (!first) return null;
    if (!Array.isArray(d.items) || !d.items.length || d.items.length > CATALOG.length) return null;
    var items = [];
    var i, it, prod, qty, line, sub = 0;
    for (i = 0; i < d.items.length; i++) {
      it = d.items[i];
      if (!it || typeof it.name !== "string") return null;
      prod = CATALOG.filter(function (p) { return p.name === it.name; })[0];
      if (!prod) return null;
      qty = Number(it.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > Math.min(prod.stock, MAX_QTY)) return null;
      line = Number(it.lineCents);
      if (!Number.isInteger(line) || line !== prod.priceCents * qty) return null;
      items.push({ name: prod.name, qty: qty, lineCents: line });
      sub += line;
    }
    if (!Number.isInteger(d.subtotalCents) || d.subtotalCents !== sub) return null;
    if (!Number.isInteger(d.totalCents) || d.totalCents !== sub) return null;
    return { number: d.number, firstName: first, items: items, subtotalCents: sub, totalCents: sub };
  }
  function cartQty(id) { var it = readCart().filter(function (i) { return i.productId === id; })[0]; return it ? it.qty : 0; }
  function setQty(id, qty) {
    var c = readCart().filter(function (i) { return i.productId !== id; });
    if (qty > 0) c.push({ productId: id, qty: qty });
    writeCart(c);
  }
  function addToCart(p, qty) {
    var have = cartQty(p.id);
    var max = Math.min(p.stock, MAX_QTY);
    if (have + qty > max) { toast(have >= max ? "You already have all available copies in your cart." : "Only " + max + " available."); return false; }
    var c = readCart(), found = false;
    c.forEach(function (i) { if (i.productId === p.id) { i.qty += qty; found = true; } });
    if (!found) c.push({ productId: p.id, qty: qty });
    writeCart(c);
    toast("Added to cart: " + p.name);
    return true;
  }
  function updateCount() {
    var n = readCart().reduce(function (s, i) { return s + i.qty; }, 0);
    document.querySelectorAll("[data-cart-count]").forEach(function (b) { b.textContent = String(n); b.hidden = n === 0; });
  }

  function stockText(p) { return p.stock <= 0 ? "Sold out" : (p.stock === 1 ? "1 in stock" : p.stock + " in stock"); }
  function art(p, cls) {
    return h("img", { class: cls, src: p.image, alt: "Original placeholder art for " + p.name + " — example only, not a real card", loading: "lazy", width: "250", height: "350" });
  }
  function addButton(p, getQty) {
    var b = h("button", { class: "btn btn-red btn-sm add-btn", type: "button" });
    function sync() {
      var full = p.stock <= 0 || cartQty(p.id) >= Math.min(p.stock, MAX_QTY);
      b.disabled = full;
      b.textContent = p.stock <= 0 ? "Sold out" : (full ? "In your cart" : "Add to cart");
    }
    b.addEventListener("click", function () { if (addToCart(p, getQty ? getQty() : 1)) sync(); });
    sync();
    return b;
  }
  function priced(p) {
    return h("span", { class: "price-wrap" }, [
      h("span", { class: "price", text: money(p.priceCents) }),
      h("span", { class: "price-note", text: "Sample price" })
    ]);
  }

  function quoted() {
    var lines = [], subtotal = 0;
    readCart().forEach(function (i) {
      var p = byId(i.productId);
      if (!p || p.stock <= 0) return;
      var qty = Math.min(i.qty, p.stock, MAX_QTY);
      if (qty < 1) return;
      lines.push({ product: p, qty: qty, lineCents: p.priceCents * qty });
      subtotal += p.priceCents * qty;
    });
    return { lines: lines, subtotalCents: subtotal, totalCents: subtotal };
  }

  function totalsList(q) {
    var dl = h("dl", { class: "totals" }, [
      h("div", null, [h("dt", { text: "Subtotal" }), h("dd", { text: money(q.subtotalCents) })]),
      h("div", { class: "grand" }, [h("dt", { text: "Total" }), h("dd", { text: money(q.totalCents) })])
    ]);
    return dl;
  }

  function renderList() {
    var grid = $("[data-products]");
    clear(grid);
    CATALOG.forEach(function (p) {
      var link = "shop-product.html?slug=" + encodeURIComponent(p.slug);
      grid.appendChild(h("article", { class: "pcard" + (p.stock <= 0 ? " is-sold" : "") }, [
        h("a", { class: "pcard-art", href: link, "aria-label": p.name }, [art(p, "pimg")]),
        h("div", { class: "pcard-body" }, [
          h("h2", { class: "pcard-name" }, [h("a", { href: link, text: p.name })]),
          h("p", { class: "pcard-meta", text: [p.set, p.condition].filter(Boolean).join(" · ") }),
          h("div", { class: "pcard-row" }, [priced(p), h("span", { class: "stock" + (p.stock <= 0 ? " out" : ""), text: stockText(p) })]),
          addButton(p)
        ])
      ]));
    });
  }

  function renderProduct() {
    var box = $("[data-product]");
    var p = bySlug(new URLSearchParams(location.search).get("slug") || "");
    clear(box);
    if (!p) {
      box.appendChild(h("div", { class: "panel" }, [
        h("h1", { class: "shop-h2", text: "Card not found" }),
        h("p", { class: "muted", text: "That placeholder listing isn't in this demo." }),
        h("a", { class: "btn btn-red", href: "shop.html", text: "All cards" })
      ]));
      return;
    }
    document.title = p.name + " | Demo shop | Danny Ripz";
    var max = Math.min(p.stock, MAX_QTY);
    var qtyInput = max > 1 ? h("input", { type: "number", min: "1", max: String(max), value: "1", class: "qty", "aria-label": "Quantity" }) : null;
    box.appendChild(h("div", { class: "pdetail" }, [
      h("div", { class: "pdetail-art" }, [art(p, "pimg")]),
      h("div", { class: "pdetail-info" }, [
        h("span", { class: "kicker", text: p.set || "Single" }),
        h("h1", { class: "shop-h2", text: p.name }),
        h("dl", { class: "specs" }, [
          h("div", null, [h("dt", { text: "Set" }), h("dd", { text: p.set || "—" })]),
          h("div", null, [h("dt", { text: "Condition" }), h("dd", { text: p.condition || "—" })]),
          h("div", null, [h("dt", { text: "Availability" }), h("dd", { text: stockText(p) })])
        ]),
        h("p", { class: "price big", text: money(p.priceCents) }),
        h("p", { class: "price-note", text: "Sample price — not a real listing." }),
        p.description ? h("p", { class: "muted", text: p.description }) : null,
        h("div", { class: "buy-row" }, [
          qtyInput,
          addButton(p, function () { return qtyInput ? Math.max(1, Math.min(max, parseInt(qtyInput.value, 10) || 1)) : 1; }),
          h("a", { class: "btn btn-ghost btn-sm", href: "shop-cart.html", text: "View cart" })
        ])
      ])
    ]));
  }

  function emptyCart() {
    return h("div", { class: "panel empty" }, [
      h("h2", { class: "h-sec", text: "Your cart is empty" }),
      h("p", { class: "muted", text: "Pick out a placeholder card or two to try the demo." }),
      h("a", { class: "btn btn-red", href: "shop.html", text: "Browse cards" })
    ]);
  }

  function renderCart() {
    var box = $("[data-cart]");
    var q = quoted();
    clear(box);
    if (!q.lines.length) { box.appendChild(emptyCart()); writeCart(q.lines.map(function (l) { return { productId: l.product.id, qty: l.qty }; })); return; }
    // clamp stored qty to stock
    writeCart(q.lines.map(function (l) { return { productId: l.product.id, qty: l.qty }; }));
    var list = h("ul", { class: "cart-list" });
    q.lines.forEach(function (l) {
      var p = l.product, max = Math.min(p.stock, MAX_QTY);
      var qty = h("input", { type: "number", class: "qty", min: "1", max: String(max), value: String(l.qty), "aria-label": "Quantity for " + p.name });
      qty.addEventListener("change", function () {
        setQty(p.id, Math.max(1, Math.min(max, parseInt(qty.value, 10) || 1)));
        renderCart();
      });
      list.appendChild(h("li", { class: "cart-line" }, [
        h("div", { class: "cl-name" }, [
          h("b", { text: p.name }),
          h("span", { class: "dim small", text: money(p.priceCents) + " each (sample) · " + (p.stock === 1 ? "only 1 available" : p.stock + " available") })
        ]),
        h("label", { class: "cl-qty" }, [h("span", { class: "sr-only", text: "Quantity" }), qty]),
        h("span", { class: "cl-total", text: money(l.lineCents) }),
        h("button", { class: "linklike remove", type: "button", text: "Remove", "aria-label": "Remove " + p.name, onclick: function () { setQty(p.id, 0); toast("Removed " + p.name); renderCart(); } })
      ]));
    });
    box.appendChild(h("div", { class: "cart-grid" }, [
      h("div", { class: "panel" }, [list]),
      h("aside", { class: "panel cart-side" }, [
        h("h2", { class: "h-sec", text: "Summary" }),
        totalsList(q),
        h("p", { class: "dim small", text: "Prices shown are samples for this demo." }),
        h("a", { class: "btn btn-red btn-block", href: "shop-checkout.html", text: "Checkout" }),
        h("p", { class: "dim small", text: "Demo shop — no payment taken, and this order will not be saved." })
      ])
    ]));
  }

  function renderSummary(aside) {
    var q = quoted();
    clear(aside);
    aside.appendChild(h("h2", { class: "h-sec", text: "Order summary" }));
    if (!q.lines.length) {
      aside.appendChild(h("p", { class: "muted", text: "Your cart is empty." }));
      aside.appendChild(h("a", { class: "btn btn-ghost btn-sm", href: "shop.html", text: "Browse cards" }));
      return q;
    }
    aside.appendChild(h("ul", { class: "sum-list" }, q.lines.map(function (l) {
      return h("li", null, [h("span", { text: l.qty + " × " + l.product.name }), h("b", { text: money(l.lineCents) })]);
    })));
    aside.appendChild(totalsList(q));
    aside.appendChild(h("p", { class: "dim small", text: "Sample prices. Nothing will be charged or stored." }));
    return q;
  }

  function fakeNumber() {
    var ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    var alpha = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var r = "", i, arr;
    if (window.crypto && crypto.getRandomValues) {
      arr = new Uint8Array(6); crypto.getRandomValues(arr);
      for (i = 0; i < 6; i++) r += alpha[arr[i] % alpha.length];
    } else {
      for (i = 0; i < 6; i++) r += alpha[Math.floor(Math.random() * alpha.length)];
    }
    return "DR-" + ymd + "-" + r;
  }

  function renderCheckout() {
    var form = $("[data-checkout]"), aside = $("[data-summary]");
    var btn = $("[data-place]"), err = $("[data-form-error]");
    var q = renderSummary(aside);
    if (!q.lines.length) btn.disabled = true;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      document.querySelectorAll("[data-err]").forEach(function (s) { s.textContent = ""; });
      form.querySelectorAll("[aria-invalid]").forEach(function (i) { i.removeAttribute("aria-invalid"); });
      err.hidden = true;
      var fd = new FormData(form);
      if (String(fd.get("website") || "")) return; // honeypot
      var fields = {
        name: String(fd.get("name") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        address1: String(fd.get("address1") || "").trim(),
        city: String(fd.get("city") || "").trim(),
        postal: String(fd.get("postal") || "").trim(),
        country: String(fd.get("country") || "").trim()
      };
      var errors = {};
      ["name", "email", "address1", "city", "postal", "country"].forEach(function (k) {
        if (!fields[k]) errors[k] = "Required.";
        else if (fields[k].length > (k === "email" ? 254 : 200)) errors[k] = "Too long.";
      });
      if (fields.email && !EMAIL_RE.test(fields.email)) errors.email = "Enter a valid email address.";
      if (fields.postal && !POSTAL_RE.test(fields.postal)) errors.postal = "Enter a valid ZIP / postal code.";
      if (Object.keys(errors).length) { showErrors(errors, "Please fix the highlighted fields."); return; }
      q = quoted();
      if (!q.lines.length) { showErrors({}, "Your cart is empty."); return; }
      var first = fields.name.split(/\s+/)[0] || "there";
      var demo = {
        number: fakeNumber(),
        firstName: first,
        items: q.lines.map(function (l) { return { name: l.product.name, qty: l.qty, lineCents: l.lineCents }; }),
        subtotalCents: q.subtotalCents,
        totalCents: q.totalCents
      };
      // Only a first name + line items + total go to sessionStorage for the next page, then that key is removed.
      // Only a first name + catalog-backed line items + total go to sessionStorage.
      // Email, address and other checkout fields are never written to storage.
      demo.firstName = String(demo.firstName || "").replace(/[\u0000-\u001F\u007F<>]/g, "").trim().slice(0, 40);
      if (!validDemoOrder(demo)) { showErrors({}, "Your cart could not be checked out. Please review it and try again."); return; }
      try { sessionStorage.setItem(ORDER_KEY, JSON.stringify(demo)); } catch (ex) { /* private mode */ }
      writeCart([]);
      form.reset();
      location.href = "shop-confirmation.html";
    });
    function showErrors(fields, msg) {
      Object.keys(fields).forEach(function (k) {
        var s = form.querySelector('[data-err="' + k + '"]'); if (s) s.textContent = fields[k];
        var i = form.querySelector('[name="' + k + '"]'); if (i) i.setAttribute("aria-invalid", "true");
      });
      err.textContent = msg; err.hidden = false;
      var first = form.querySelector('[aria-invalid="true"]');
      if (first && first.focus) first.focus();
      else err.scrollIntoView({ block: "center" });
    }
  }

  function renderConfirmation() {
    var box = $("[data-order]");
    var demo = null;
    try { demo = validDemoOrder(JSON.parse(sessionStorage.getItem(ORDER_KEY) || "null")); } catch (e) { demo = null; }
    clearCheckoutData();
    clear(box);
    if (!demo || !demo.number) {
      box.appendChild(h("div", { class: "panel" }, [
        h("h1", { class: "shop-h2", text: "No demo order to show" }),
        h("p", { class: "muted", text: "This confirmation is only shown right after you place a demo order, and the details are not saved." }),
        h("a", { class: "btn btn-red", href: "shop.html", text: "Back to the demo shop" })
      ]));
      return;
    }
    box.appendChild(h("div", { class: "panel confirm" }, [
      h("div", { class: "confirm-icon", "aria-hidden": "true", text: "✓" }),
      h("span", { class: "kicker", text: "Demo confirmation" }),
      h("h1", { class: "shop-h2", text: "Thanks, " + demo.firstName + "!" }),
      h("p", { class: "order-no" }, ["Demo order number ", h("b", { "data-order-number": "", text: demo.number })]),
      h("p", { class: "test-note" }, [h("b", { text: "Demo shop — no payment taken, and this order was not saved." }), " The number above is a sample. Your shipping details were not stored or sent anywhere."]),
      h("ul", { class: "sum-list" }, demo.items.map(function (i) {
        return h("li", null, [h("span", { text: i.qty + " × " + i.name }), h("b", { text: money(i.lineCents) })]);
      })),
      totalsList({ subtotalCents: demo.subtotalCents, totalCents: demo.totalCents }),
      h("p", { class: "muted small", text: "Sample prices. Refreshing this page will clear the confirmation." }),
      h("a", { class: "btn btn-ghost", href: "shop.html", text: "Back to the cards" })
    ]));
  }

  function boot() {
    document.querySelectorAll("[data-year]").forEach(function (e) { e.textContent = String(new Date().getFullYear()); });
    updateCount();
    window.addEventListener("storage", function (e) { if (e.key === CART_KEY) updateCount(); });
    var page = document.body.getAttribute("data-shop-page");
    var run = { list: renderList, product: renderProduct, cart: renderCart, checkout: renderCheckout, confirmation: renderConfirmation }[page];
    if (run) run();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
