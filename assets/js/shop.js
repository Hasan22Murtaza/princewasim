/**
 * BECOMING MORE Shop — colour switcher, bag, checkout + shipping.
 */
(function () {
  "use strict";

  var CFG = window.SHOP_CONFIG;
  if (!CFG) return;

  var BAG_KEY = "bm_shop_bag";
  var state = {
    colourId: CFG.defaultColour || "black",
    bag: [],
    shippingZone: "uk",
  };

  function money(n) {
    return CFG.product.currencySymbol + Number(n).toFixed(2).replace(/\.00$/, "");
  }

  function moneyExact(n) {
    return CFG.product.currencySymbol + Number(n).toFixed(2);
  }

  function getColour(id) {
    return CFG.colours.find(function (c) {
      return c.id === id;
    }) || CFG.colours[0];
  }

  function loadBag() {
    try {
      var raw = localStorage.getItem(BAG_KEY);
      state.bag = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(state.bag)) state.bag = [];
    } catch (e) {
      state.bag = [];
    }
  }

  function saveBag() {
    localStorage.setItem(BAG_KEY, JSON.stringify(state.bag));
    updateBagCount();
  }

  function bagQty() {
    return state.bag.reduce(function (n, item) {
      return n + (item.qty || 1);
    }, 0);
  }

  function bagSubtotal() {
    return state.bag.reduce(function (n, item) {
      return n + CFG.product.price * (item.qty || 1);
    }, 0);
  }

  function shippingCost(subtotal, zone) {
    var ship = CFG.shipping;
    var threshold = ship.freeThreshold;
    if (threshold && threshold > 0 && subtotal >= threshold) {
      return { amount: 0, label: ship.labels.free, isFree: true };
    }
    if (zone === "international") {
      return { amount: ship.international, label: ship.labels.international, isFree: false };
    }
    return { amount: ship.uk, label: ship.labels.uk, isFree: false };
  }

  function updateBagCount() {
    var count = bagQty();
    document.querySelectorAll("[data-bag-count]").forEach(function (el) {
      el.textContent = String(count);
      if (count === 0) {
        el.classList.add("hidden");
        el.classList.remove("grid");
      } else {
        el.classList.remove("hidden");
        el.classList.add("grid");
      }
    });
  }

  function setColour(id) {
    var colour = getColour(id);
    state.colourId = colour.id;

    var img = document.querySelector("[data-product-image]");
    var fallback = document.querySelector("[data-product-fallback]");
    var hint = document.querySelector("[data-product-fallback-hint]");
    if (hint) hint.textContent = colour.image.split("/").pop();
    if (img) {
      img.style.opacity = "0";
      if (fallback) fallback.style.display = "grid";
      img.onload = function () {
        img.style.opacity = "1";
        if (fallback) fallback.style.display = "none";
      };
      img.onerror = function () {
        img.style.opacity = "0";
        if (fallback) fallback.style.display = "grid";
      };
      img.src = colour.image;
      img.alt = CFG.product.name + " — " + colour.label;
    }

    document.querySelectorAll("[data-colour]").forEach(function (btn) {
      var active = btn.getAttribute("data-colour") === colour.id;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("is-active", active);
    });

    var label = document.querySelector("[data-selected-colour-label]");
    if (label) label.textContent = colour.label;
  }

  function openPanel(name) {
    var backdrop = document.querySelector("[data-shop-backdrop]");
    var bag = document.querySelector("[data-bag-panel]");
    var checkout = document.querySelector("[data-checkout-panel]");
    if (backdrop) {
      backdrop.classList.remove("opacity-0", "pointer-events-none");
      backdrop.setAttribute("aria-hidden", "false");
    }
    if (bag) bag.classList.toggle("is-open", name === "bag");
    if (checkout) checkout.classList.toggle("is-open", name === "checkout");
    document.body.classList.add("overflow-hidden");
  }

  function closePanels() {
    var backdrop = document.querySelector("[data-shop-backdrop]");
    var bag = document.querySelector("[data-bag-panel]");
    var checkout = document.querySelector("[data-checkout-panel]");
    if (backdrop) {
      backdrop.classList.add("opacity-0", "pointer-events-none");
      backdrop.setAttribute("aria-hidden", "true");
    }
    if (bag) bag.classList.remove("is-open");
    if (checkout) checkout.classList.remove("is-open");
    document.body.classList.remove("overflow-hidden");
  }

  function renderBag() {
    var list = document.querySelector("[data-bag-list]");
    var empty = document.querySelector("[data-bag-empty]");
    var footer = document.querySelector("[data-bag-footer]");
    if (!list) return;

    list.innerHTML = "";
    if (!state.bag.length) {
      if (empty) empty.classList.remove("hidden");
      if (footer) footer.classList.add("hidden");
      return;
    }
    if (empty) empty.classList.add("hidden");
    if (footer) footer.classList.remove("hidden");

    state.bag.forEach(function (item, index) {
      var colour = getColour(item.colourId);
      var row = document.createElement("div");
      row.className = "shop-bag-item";
      row.innerHTML =
        '<div class="shop-bag-item__thumb" style="background:' + colour.swatch + '">' +
        '<img src="' + colour.image + '" alt="" width="72" height="72" class="shop-bag-item__img" onerror="this.style.display=\'none\'" />' +
        "</div>" +
        '<div class="min-w-0 flex-1">' +
        '<p class="font-display text-sm font-700 leading-snug">' + CFG.product.name + "</p>" +
        '<p class="mt-1 text-sm text-white/55">Colour: ' + colour.label + "</p>" +
        '<div class="mt-2 flex items-center gap-3">' +
        '<button type="button" class="shop-qty-btn" data-bag-dec="' + index + '" aria-label="Decrease quantity">−</button>' +
        '<span class="text-sm font-600 tabular-nums">' + item.qty + "</span>" +
        '<button type="button" class="shop-qty-btn" data-bag-inc="' + index + '" aria-label="Increase quantity">+</button>' +
        "</div></div>" +
        '<div class="text-right">' +
        '<p class="font-600 text-gold">' + money(CFG.product.price * item.qty) + "</p>" +
        '<button type="button" class="mt-2 text-xs text-white/45 underline hover:text-gold" data-bag-remove="' + index + '">Remove</button>' +
        "</div>";
      list.appendChild(row);
    });

    var sub = bagSubtotal();
    var subEl = document.querySelector("[data-bag-subtotal]");
    if (subEl) subEl.textContent = moneyExact(sub);
  }

  function renderCheckout() {
    var sub = bagSubtotal();
    var ship = shippingCost(sub, state.shippingZone);
    var total = sub + ship.amount;

    var lines = document.querySelector("[data-checkout-lines]");
    if (lines) {
      lines.innerHTML = "";
      state.bag.forEach(function (item) {
        var colour = getColour(item.colourId);
        var row = document.createElement("div");
        row.className = "flex items-start justify-between gap-3 text-sm";
        row.innerHTML =
          '<div><p class="font-600 text-white/90">' + CFG.product.name + "</p>" +
          '<p class="text-white/50">' + colour.label + " × " + item.qty + "</p></div>" +
          '<p class="shrink-0 font-600">' + moneyExact(CFG.product.price * item.qty) + "</p>";
        lines.appendChild(row);
      });
    }

    var subEl = document.querySelector("[data-checkout-subtotal]");
    var shipEl = document.querySelector("[data-checkout-shipping]");
    var shipLabel = document.querySelector("[data-checkout-shipping-label]");
    var totalEl = document.querySelector("[data-checkout-total]");
    if (subEl) subEl.textContent = moneyExact(sub);
    if (shipEl) shipEl.textContent = ship.isFree ? "FREE" : moneyExact(ship.amount);
    if (shipLabel) shipLabel.textContent = ship.label;
    if (totalEl) totalEl.textContent = moneyExact(total);

    document.querySelectorAll("[data-ship-zone]").forEach(function (btn) {
      var active = btn.getAttribute("data-ship-zone") === state.shippingZone;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("is-active", active);
    });

    var note = document.querySelector("[data-free-ship-note]");
    if (note) {
      var threshold = CFG.shipping.freeThreshold;
      if (threshold && threshold > 0 && sub < threshold) {
        note.classList.remove("hidden");
        note.textContent =
          "Add " + moneyExact(threshold - sub) + " more for free shipping.";
      } else {
        note.classList.add("hidden");
      }
    }
  }

  function addToBag() {
    var existing = state.bag.find(function (item) {
      return item.colourId === state.colourId;
    });
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ colourId: state.colourId, qty: 1 });
    }
    saveBag();
    renderBag();
    openPanel("bag");
  }

  function goCheckout() {
    if (!state.bag.length) return;
    renderCheckout();
    openPanel("checkout");
  }

  function handlePay(e) {
    e.preventDefault();
    var form = e.target;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var sub = bagSubtotal();
    var ship = shippingCost(sub, state.shippingZone);
    var total = sub + ship.amount;

    var order = {
      items: state.bag.map(function (item) {
        var c = getColour(item.colourId);
        return {
          product: CFG.product.name,
          colour: c.label,
          colourId: c.id,
          qty: item.qty,
          unitPrice: CFG.product.price,
          lineTotal: CFG.product.price * item.qty,
        };
      }),
      shippingZone: state.shippingZone,
      shippingLabel: ship.label,
      shippingAmount: ship.amount,
      subtotal: sub,
      total: total,
      customer: {
        email: form.email.value.trim(),
        name: form.name.value.trim(),
        phone: (form.phone && form.phone.value.trim()) || "",
        address: form.address.value.trim(),
        city: form.city.value.trim(),
        postcode: form.postcode.value.trim(),
        country: form.country.value.trim(),
      },
    };

    // Prefer Stripe Payment Link for the first bag colour when configured.
    var primary = getColour(state.bag[0].colourId);
    if (primary.paymentLink) {
      try {
        sessionStorage.setItem("bm_pending_order", JSON.stringify(order));
      } catch (err) {}
      window.location.href = primary.paymentLink;
      return;
    }

    // Demo / pre-Stripe mode: show confirmation with full totals (shipping included).
    showOrderConfirm(order);
  }

  function showOrderConfirm(order) {
    closePanels();
    var modal = document.querySelector("[data-order-confirm]");
    var summary = document.querySelector("[data-order-summary]");
    if (!modal || !summary) return;

    var html =
      '<p class="text-white/70">Order ready — shipping is shown separately below.</p>' +
      '<ul class="mt-4 space-y-2 text-sm">';
    order.items.forEach(function (item) {
      html +=
        "<li class='flex justify-between gap-3'><span>" +
        item.product +
        " · " +
        item.colour +
        " × " +
        item.qty +
        "</span><span class='font-600'>" +
        moneyExact(item.lineTotal) +
        "</span></li>";
    });
    html +=
      "</ul>" +
      '<div class="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">' +
      '<div class="flex justify-between"><span class="text-white/55">Subtotal</span><span>' +
      moneyExact(order.subtotal) +
      "</span></div>" +
      '<div class="flex justify-between"><span class="text-white/55">' +
      order.shippingLabel +
      '</span><span class="font-600 text-gold">' +
      (order.shippingAmount === 0 ? "FREE" : moneyExact(order.shippingAmount)) +
      "</span></div>" +
      '<div class="flex justify-between text-base font-700"><span>Total</span><span class="text-gold">' +
      moneyExact(order.total) +
      "</span></div>" +
      "</div>" +
      '<p class="mt-5 text-xs leading-relaxed text-white/45">Payment links are not connected yet. Add your Stripe Payment Link URLs in <code class="text-gold/80">assets/js/shop-config.js</code> for each colour to enable live checkout. Shipping rates (UK / International / free threshold) are already editable in that same file.</p>';

    summary.innerHTML = html;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("overflow-hidden");
  }

  function initAccordions() {
    document.querySelectorAll("[data-shop-acc]").forEach(function (root) {
      var trigger = root.querySelector("[data-shop-acc-trigger]");
      var panel = root.querySelector("[data-shop-acc-panel]");
      if (!trigger || !panel) return;
      trigger.addEventListener("click", function () {
        var open = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!open));
        root.classList.toggle("is-open", !open);
        if (open) {
          panel.style.maxHeight = null;
        } else {
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });
  }

  function onReady(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  function paintShipButtons() {
    var ukBtn = document.querySelector('[data-ship-zone="uk"]');
    var intBtn = document.querySelector('[data-ship-zone="international"]');
    if (ukBtn) {
      ukBtn.innerHTML =
        '<span class="font-600">UK</span><span class="mt-0.5 block text-xs text-white/55">' +
        moneyExact(CFG.shipping.uk) +
        "</span>";
    }
    if (intBtn) {
      intBtn.innerHTML =
        '<span class="font-600">International</span><span class="mt-0.5 block text-xs text-white/55">' +
        moneyExact(CFG.shipping.international) +
        "</span>";
    }
  }

  onReady(function () {
    loadBag();
    setColour(state.colourId);
    updateBagCount();
    renderBag();
    paintShipButtons();
    initAccordions();

    document.querySelectorAll("[data-colour]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setColour(btn.getAttribute("data-colour"));
      });
    });

    var addBtn = document.querySelector("[data-add-to-bag]");
    if (addBtn) addBtn.addEventListener("click", addToBag);

    document.querySelectorAll("[data-open-bag]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderBag();
        openPanel("bag");
      });
    });

    document.querySelectorAll("[data-close-shop-panels]").forEach(function (btn) {
      btn.addEventListener("click", closePanels);
    });

    var backdrop = document.querySelector("[data-shop-backdrop]");
    if (backdrop) backdrop.addEventListener("click", closePanels);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var confirm = document.querySelector("[data-order-confirm]");
        if (confirm && !confirm.classList.contains("hidden")) {
          confirm.classList.add("hidden");
          confirm.classList.remove("flex");
          document.body.classList.remove("overflow-hidden");
          return;
        }
        closePanels();
      }
    });

    var checkoutBtn = document.querySelector("[data-go-checkout]");
    if (checkoutBtn) checkoutBtn.addEventListener("click", goCheckout);

    var backToBag = document.querySelector("[data-back-to-bag]");
    if (backToBag) {
      backToBag.addEventListener("click", function () {
        renderBag();
        openPanel("bag");
      });
    }

    document.querySelectorAll("[data-ship-zone]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.shippingZone = btn.getAttribute("data-ship-zone");
        renderCheckout();
      });
    });

    var form = document.querySelector("[data-checkout-form]");
    if (form) {
      form.addEventListener("submit", handlePay);
      var countryInput = form.querySelector('[name="country"]');
      if (countryInput) {
        countryInput.addEventListener("change", function () {
          var v = countryInput.value.trim().toLowerCase();
          var isUk =
            v === "united kingdom" ||
            v === "uk" ||
            v === "great britain" ||
            v === "england" ||
            v === "scotland" ||
            v === "wales" ||
            v === "northern ireland";
          state.shippingZone = isUk ? "uk" : "international";
          renderCheckout();
        });
      }
    }

    var bagList = document.querySelector("[data-bag-list]");
    if (bagList) {
      bagList.addEventListener("click", function (e) {
        var t = e.target.closest("[data-bag-inc],[data-bag-dec],[data-bag-remove]");
        if (!t) return;
        var idx;
        if (t.hasAttribute("data-bag-inc")) {
          idx = parseInt(t.getAttribute("data-bag-inc"), 10);
          state.bag[idx].qty += 1;
        } else if (t.hasAttribute("data-bag-dec")) {
          idx = parseInt(t.getAttribute("data-bag-dec"), 10);
          state.bag[idx].qty -= 1;
          if (state.bag[idx].qty < 1) state.bag.splice(idx, 1);
        } else if (t.hasAttribute("data-bag-remove")) {
          idx = parseInt(t.getAttribute("data-bag-remove"), 10);
          state.bag.splice(idx, 1);
        }
        saveBag();
        renderBag();
        if (!state.bag.length) closePanels();
      });
    }

    var closeConfirm = document.querySelector("[data-close-order-confirm]");
    if (closeConfirm) {
      closeConfirm.addEventListener("click", function () {
        var modal = document.querySelector("[data-order-confirm]");
        if (modal) {
          modal.classList.add("hidden");
          modal.classList.remove("flex");
        }
        document.body.classList.remove("overflow-hidden");
        state.bag = [];
        saveBag();
        renderBag();
      });
    }

    // Deep-link support: /shop.html#buy scrolls to product (SHOP NOW uses #buy).
  });
})();
