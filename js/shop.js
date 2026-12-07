/* =========================================================
   واجهة المتجر والتفاعل — shop.js
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const money = (n) =>
    new Intl.NumberFormat("en-US").format(n) + " " + CURRENCY;
  const safeImg = (url) => store.safeImageUrl(url);
  const productIdElements = (id) =>
    $$("[data-id]").filter((element) => element.dataset.id === String(id));
  const artWithLoading = (product, loading) =>
    artOf({ ...product, name: product.rawName ?? product.name }).replace(
      /loading="(?:eager|lazy)"/,
      `loading="${loading}"`,
    );
  const imageRevealSelector = ".art img, .pm-thumb img, .cart-thumb img";

  function revealLoadedImages(root) {
    const images = [];
    if (root instanceof Element && root.matches(imageRevealSelector)) {
      images.push(root);
    }
    images.push(...root.querySelectorAll(imageRevealSelector));
    images.forEach((image) => {
      if (image.complete) {
        image.classList.add(image.naturalWidth > 0 ? "is-loaded" : "is-failed");
      }
    });
  }

  function handleImageLoad(event) {
    const image = event.target;
    if (
      image instanceof HTMLImageElement &&
      image.matches(imageRevealSelector)
    ) {
      image.classList.add(event.type === "load" ? "is-loaded" : "is-failed");
    }
  }

  document.addEventListener("load", handleImageLoad, true);
  document.addEventListener("error", handleImageLoad, true);

  const fmtStorage = (s) =>
    String(s || "")
      .replace(/(\d)(GB|TB)/i, "$1 $2")
      .toUpperCase();
  const reduceMotionShop = matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const WHATSAPP_NUMBER = "201558655244"; // ←  رقم واتساب المتجر هنا (مثال: 201012345678)
  const t = (key, params) => window.QSSI18n.t(key, params);
  let storeSettings = { whatsapp: WHATSAPP_NUMBER, ownerWhatsapp: "" };

  function getCategoryLabel(id, fallback = "") {
    const key = `category.${id}`;
    const translated = t(key);
    return translated === key ? fallback : translated;
  }

  function getAllCategoryLabel(categoryInfo, count) {
    if (!categoryInfo) return t("category.all.other", { category: t("category.all"), count });
    const key = `category.all.${categoryInfo.id}`;
    const translated = t(key, { count });
    return translated === key
      ? t("category.all.other", {
          category: getCategoryLabel(categoryInfo.id, categoryInfo.label),
          count,
        })
      : translated;
  }

  const actionMenu = $("#store-actions");
  const actionTrigger = $("#store-actions-trigger");
  const ownerWhatsAppAction = $("#owner-whatsapp-action");

  function closeActionMenu() {
    if (!actionMenu || !actionTrigger) return;
    actionMenu.classList.remove("open");
    actionTrigger.setAttribute("aria-expanded", "false");
    actionTrigger.setAttribute("aria-label", t("fab.open"));
  }

  function updateFloatingActions() {
    const lang = window.QSSI18n.getLang();
    const languageLabel = $("#language-action-label");
    const complaintLabel = $("#owner-whatsapp-action-label");
    if (languageLabel) {
      languageLabel.textContent =
        lang === "en" ? t("fab.languageArabic") : t("fab.languageEnglish");
    }
    if (complaintLabel) complaintLabel.textContent = t("fab.complaints");
    if (ownerWhatsAppAction) {
      ownerWhatsAppAction.setAttribute("aria-label", t("fab.complaintsAria"));
      const phone = String(
        storeSettings.ownerWhatsapp ||
          storeSettings.whatsapp ||
          WHATSAPP_NUMBER,
      ).replace(/\D/g, "");
      ownerWhatsAppAction.href = `https://wa.me/${phone}?text=${encodeURIComponent(t("fab.greeting"))}`;
    }
    if (actionTrigger && !actionMenu?.classList.contains("open")) {
      actionTrigger.setAttribute("aria-label", t("fab.open"));
    }
  }

  actionTrigger?.addEventListener("click", () => {
    const open = !actionMenu.classList.contains("open");
    actionMenu.classList.toggle("open", open);
    actionTrigger.setAttribute("aria-expanded", String(open));
    actionTrigger.setAttribute("aria-label", t(open ? "fab.close" : "fab.open"));
  });
  $("#language-action")?.addEventListener("click", () => {
    window.QSSI18n.setLang(
      window.QSSI18n.getLang() === "en" ? "ar" : "en",
    );
    closeActionMenu();
  });
  ownerWhatsAppAction?.addEventListener("click", closeActionMenu);
  document.addEventListener("click", (event) => {
    if (actionMenu?.classList.contains("open") && !actionMenu.contains(event.target)) {
      closeActionMenu();
    }
  });
  updateFloatingActions();

  /* ---------- استخراج الألوان وحالة الضريبة المحفوظة من Supabase ---------- */
  function extractRawColors(p) {
    return QSSFormat.extractRawColors(p);
  }

  function extractTaxIncluded(p) {
    return QSSFormat.extractTaxIncluded(p);
  }

  /* ---------- تحليل المساحات وأسعارها ---------- */
  function parseStorages(rawStorage, fallbackPrice, fallbackOldPrice) {
    return QSSFormat.parseStoreStorages(
      rawStorage,
      fallbackPrice,
      fallbackOldPrice,
    ).map((storage) => ({
      ...storage,
      label: esc(storage.label),
    }));
  }

  /* ---------- سحب صور أي لون من مكتبة الموديلات بدقة ---------- */
  function getColorGallery(modelName, colorName, fallbackImg, mediaMap) {
    let modelImages = [];
    const cleanModel = String(modelName || "")
      .trim()
      .toLowerCase();
    const cleanColor = String(colorName || "")
      .trim()
      .toLowerCase();

    if (cleanModel && mediaMap) {
      const modelEntry = Object.entries(mediaMap).find(
        ([k]) => k.trim().toLowerCase() === cleanModel,
      )?.[1];

      if (modelEntry?.colors?.length) {
        const matched = modelEntry.colors.find(
          (c) =>
            String(c.name || "")
              .trim()
              .toLowerCase() === cleanColor,
        );
        if (matched?.images?.length) {
          modelImages = matched.images.map(safeImg).filter(Boolean);
        }
      }
    }
    const fb = safeImg(fallbackImg);
    return modelImages.length ? modelImages : fb ? [fb] : [];
  }

  /* ---------- تطبيع بيانات المنتج وربط صور كل لون ---------- */
  function normalize(p, catLabels, mediaMap) {
    const condition = ["new", "used", "open"].includes(p.condition)
      ? p.condition
      : /used/i.test(p.badge || "")
        ? "used"
        : "new";
    const grade =
      condition !== "new" && p.grade ? String(p.grade).toUpperCase() : "";
    const battery =
      condition !== "new" && Number(p.battery) > 0 && Number(p.battery) <= 100
        ? Math.round(Number(p.battery))
        : null;

    const rawColors = extractRawColors(p);

    const colors = rawColors.map((rc) => {
      const name = esc(rc?.name || "Default");
      const hex = /^#[0-9a-f]{3,8}$/i.test(rc?.hex || "") ? rc.hex : "#2a86d8";
      const gallery = getColorGallery(
        p.model,
        rc?.name,
        rc?.image || p.image,
        mediaMap,
      );
      return {
        name,
        hex,
        gallery,
        image: gallery[0] || "",
        price: rc?.price,
        oldPrice: QSSFormat.getColorOldPrice(rc, null),
      };
    });

    const primaryColor = colors[0];
    const basePrice = Number(p.price) || 0;
    const baseOldPrice =
      Number(p.oldPrice) > basePrice ? Number(p.oldPrice) : null;
    const storages = parseStorages(p.storage, basePrice, baseOldPrice);
    const taxIncluded = condition === "used" || extractTaxIncluded(p);

    const search = [
      p.name,
      p.tag,
      p.desc,
      p.desc_ar,
      p.model,
      ...colors.map((c) => c.name),
      ...storages.map((s) => s.label),
      COND[condition],
      grade ? "grade " + grade : "",
      catLabels[p.cat],
      battery ? battery + "%" : "",
    ]
      .join(" ")
      .toLowerCase();

    return {
      ...p,
      rawName: p.name,
      condition,
      grade,
      battery,
      search,
      color: primaryColor,
      colors,
      gallery: primaryColor.gallery,
      image: primaryColor.image,
      name: esc(p.name),
      tag: esc(p.tag),
      desc: esc(p.desc || ""),
      desc_ar: esc(p.desc_ar || ""),
      model: esc(p.model),
      catLabel: catLabels[p.cat] || "",
      storages,
      storage: storages[0]?.label || "",
      specs: (p.specs || []).map(esc),
      price: storages[0]?.price ?? basePrice,
      oldPrice: storages[0] ? storages[0].oldPrice : baseOldPrice,
      taxIncluded,
      stock: Number(p.stock) || 0,
      isSold: p.visible === false || (Number(p.stock) || 0) <= 0,
    };
  }

  function localizedProductDescription(product) {
    return window.QSSI18n.getLang() === "ar"
      ? product.desc_ar || product.desc || ""
      : product.desc || product.desc_ar || "";
  }

  /* ---------- الحالة ---------- */
  let PRODUCTS = [];
  let CATEGORIES = [{ id: "all", label: "All" }];
  let MODEL_MEDIA = {};
  let category = "all";
  let subModel = "all";
  let query = "";
  let sortBy = "default";
  let storefrontReady = false;
  const PAGE_SIZE = 8;
  let currentPage = 1;
  let layoutMode = "slides";
  try {
    const savedLayout = localStorage.getItem("qss-layout");
    if (savedLayout === "grid" || savedLayout === "slides") {
      layoutMode = savedLayout;
    }
  } catch (e) {}
  const selectedState = new Map();

  function replacePageHistory(page) {
    const state =
      window.history.state && typeof window.history.state === "object"
        ? window.history.state
        : {};
    window.history.replaceState({ ...state, qssPage: page }, "");
  }

  function resetPage() {
    currentPage = 1;
    replacePageHistory(currentPage);
  }

  function getSelection(p) {
    const s = selectedState.get(String(p.id)) || {};
    const defaultColorIdx = QSSFormat.getDefaultColorIndex(p.colors);
    const colorIdx =
      Number.isInteger(s.colorIdx) && s.colorIdx < p.colors.length
        ? s.colorIdx
        : defaultColorIdx;
    const storageIdx = s.storageIdx < p.storages.length ? s.storageIdx : 0;
    const stObj = p.storages[storageIdx] || null;
    return {
      colorIdx,
      storageIdx,
      color: p.colors[colorIdx] || p.color,
      storage: stObj ? stObj.label : "",
      price:
        p.storages.length > 1
          ? stObj?.price ?? p.price
          : QSSFormat.getColorPrice(p.colors[colorIdx], p.price),
      oldPrice:
        p.storages.length > 1
          ? (stObj ? stObj.oldPrice : p.oldPrice)
          : QSSFormat.getColorOldPrice(p.colors[colorIdx], p.oldPrice),
      taxIncluded: p.taxIncluded,
      condition: p.condition,
    };
  }

  function resetSort() {
    sortBy = "default";
    resetPage();
    const sel = $("#sort-select");
    if (sel) sel.value = "default";
  }
  const NO_BATTERY_CATS = new Set(["acc", "watch", "audio"]);

  function syncSortOptions() {
    const sel = $("#sort-select");
    if (!sel) return;
    const hideBattery = !query && NO_BATTERY_CATS.has(category);
    const existing = sel.querySelector('option[value="battery-desc"]');

    if (hideBattery) {
      if (sortBy === "battery-desc") {
        sortBy = "default";
          resetPage();
        sel.value = "default";
      }
      if (existing) existing.remove();
    } else if (!existing) {
      const opt = document.createElement("option");
      opt.value = "battery-desc";
      opt.textContent = t("sort.battery");
      sel.appendChild(opt);
    }
  }
  let openModalId = null;
  let modalViewerTimer = null;
  let modalCloseTimer = null;
  let shareCopiedTimer = null;
  let overlayHistoryBackPending = false;
  let modalOpenedFromProductUrl = false;
  let stripProductParamsAfterOverlayBack = false;

  function pushOverlayHistory(overlayName) {
    const state =
      window.history.state && typeof window.history.state === "object"
        ? window.history.state
        : {};
    window.history.pushState(
      { ...state, qssPage: currentPage, qssOverlay: overlayName },
      "",
    );
  }

  function returnFromOverlayHistory(overlayName) {
    if (window.history.state?.qssOverlay !== overlayName) return;
    overlayHistoryBackPending = true;
    window.history.back();
  }

  function stripProductQueryParams() {
    const url = new URL(window.location.href);
    const hasProductParams = ["product", "color", "storage"].some((key) =>
      url.searchParams.has(key),
    );
    if (!hasProductParams) return;

    url.searchParams.delete("product");
    url.searchParams.delete("color");
    url.searchParams.delete("storage");
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }

  function buildProductShare(p) {
    const selection = getSelection(p);
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("product", String(p.id));
    if (selection.color?.name) {
      url.searchParams.set("color", selection.color.name);
    }
    if (selection.storage) {
      url.searchParams.set("storage", selection.storage);
    }
    const productName = p.name.replace(/&amp;/g, "&");
    const details = [];
    if (selection.color?.name) {
      details.push(`${t("share.color")}: ${selection.color.name}`);
    }
    if (selection.storage) {
      details.push(`${t("share.storage")}: ${selection.storage}`);
    }
    details.push(`${t("share.price")}: ${money(selection.price)}`);
    return {
      title: productName,
      text: [productName, ...details].join("\n"),
      url: url.toString(),
    };
  }

  function closeSharePopover() {
    const menu = $("#pm-share-menu");
    if (!menu) return;
    menu.hidden = true;
    $("#pm-share-toggle")?.setAttribute("aria-expanded", "false");
    clearTimeout(shareCopiedTimer);
    const label = $("#pm-share-copy-label");
    if (label) label.textContent = t("share.copyLink");
  }

  async function copyShareUrl(url) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        return;
      }
    } catch (error) {
      // Continue with the legacy copy method when clipboard access is unavailable.
    }
    const input = document.createElement("textarea");
    input.value = url;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    if (!copied) throw new Error("Clipboard copy command was rejected.");
  }

  function openProductFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("product");
    const p = productId
      ? PRODUCTS.find((product) => String(product.id) === String(productId))
      : null;
    if (!p) {
      stripProductQueryParams();
      if ($("#product-modal").hidden) document.body.style.overflow = "";
      return;
    }

    const selection = getSelection(p);
    const colorName = params.get("color");
    if (colorName) {
      const colorIdx = p.colors.findIndex(
        (color) => color.name.toLowerCase() === colorName.trim().toLowerCase(),
      );
      if (colorIdx >= 0) selection.colorIdx = colorIdx;
    }
    const storage = params.get("storage");
    if (storage) {
      const normalizedStorage = storage.replace(/\s+/g, "").toLowerCase();
      const storageIdx = p.storages.findIndex(
        (item) =>
          item.label.replace(/\s+/g, "").toLowerCase() === normalizedStorage,
      );
      if (storageIdx >= 0) selection.storageIdx = storageIdx;
    }
    selectedState.set(String(p.id), selection);
    modalOpenedFromProductUrl = true;
    stripProductQueryParams();
    replacePageHistory(1);
    pushOverlayHistory("product");
    openProductModal(p.id, true);
  }

  let cart = [];
  try {
    const savedCart = localStorage.getItem("qss-cart");
    if (savedCart !== null) {
      const parsedCart = JSON.parse(savedCart);
      if (!Array.isArray(parsedCart)) {
        console.warn("Invalid qss-cart value: expected an array. Resetting cart.");
        cart = [];
        localStorage.removeItem("qss-cart");
      } else {
        cart = parsedCart.filter((item) => {
          if (
            !item ||
            typeof item !== "object" ||
            item.id == null ||
            String(item.id).trim() === ""
          )
            return false;
          const qty = Number(item.qty);
          if (!Number.isInteger(qty) || qty <= 0) return false;
          if (item.price !== undefined && item.price !== null) {
            const price =
              typeof item.price === "number"
                ? item.price
                : typeof item.price === "string" && item.price.trim() !== ""
                  ? Number(item.price)
                  : NaN;
            if (!Number.isFinite(price)) return false;
          }
          return true;
        });
        cart = cart.map((item) => ({ ...item, qty: Number(item.qty) }));
        if (cart.length !== parsedCart.length) {
          console.warn("Removed malformed entries from qss-cart.");
        }
      }
    }
  } catch (e) {
    console.warn("Could not parse qss-cart. Resetting cart.", e);
    cart = [];
    try {
      localStorage.removeItem("qss-cart");
    } catch (removeError) {}
  }
  const saveCart = () => {
    try {
      localStorage.setItem("qss-cart", JSON.stringify(cart));
    } catch (e) {}
  };
  const byId = (id) => PRODUCTS.find((p) => String(p.id) === String(id));
  const totalInCartForProduct = (id) =>
    cart
      .filter((x) => String(x.id) === String(id))
      .reduce((sum, x) => sum + x.qty, 0);

  const cleanCart = () => {
    const usedPerProd = new Map();
    cart = cart
      .filter((it) => {
        const p = byId(it.id);
        return !!p && !p.isSold && p.stock > 0;
      })
      .map((it) => {
        const p = byId(it.id);
        const validColor =
          p.colors.find((c) => c.name === it.color?.name) || p.colors[0];
        const matchedStorage =
          p.storages.find((s) => s.label === it.storage) ||
          p.storages[0] ||
          null;
        const used = usedPerProd.get(String(p.id)) || 0;
        const allowed = Math.max(
          0,
          Math.min(Math.max(1, it.qty), p.stock - used),
        );
        usedPerProd.set(String(p.id), used + allowed);
        return {
          ...it,
          color: { name: validColor.name, hex: validColor.hex },
          storage: matchedStorage ? matchedStorage.label : "",
          price: matchedStorage ? matchedStorage.price : p.price,
          oldPrice: matchedStorage ? matchedStorage.oldPrice : p.oldPrice,
          taxIncluded: p.taxIncluded,
          qty: allowed,
        };
      })
      .filter((it) => it.qty > 0);
    saveCart();
  };

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#store-toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------- التصنيفات الأساسية + الموديلات الفرعية الذكية ---------- */
  function renderPills() {
    const active = query ? null : category;
    $("#pills").innerHTML = CATEGORIES.map(
      (c) =>
        `<button class="pill" role="tab" data-cat="${esc(c.id)}" aria-selected="${c.id === active}">${esc(getCategoryLabel(c.id, c.label))}</button>`,
    ).join("");
    renderSubPills();
    syncSortOptions();
  }

  function renderSubPills() {
    const box = $("#sub-pills");
    if (!box) return;
    if (query || category === "all") {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    const catItems = PRODUCTS.filter((p) => p.cat === category);
    const counts = new Map();
    catItems.forEach((p) => {
      if (!p.model) return;
      counts.set(p.model, (counts.get(p.model) || 0) + 1);
    });

    if (counts.size < 1) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }

    const catObj = CATEGORIES.find((c) => c.id === category);
    const allLabel = getAllCategoryLabel(catObj, catItems.length);

    const sortedModels = [...counts.entries()].sort((a, b) =>
      QSSFormat.compareModelNames(a[0], b[0]),
    );

    if (counts.size <= 2) {
      box.innerHTML = [
        `<button class="pill sub" role="tab" data-model="all" aria-selected="${subModel === "all"}">${esc(allLabel)}</button>`,
        ...sortedModels.map(
          ([modelName, count]) =>
            `<button class="pill sub" role="tab" data-model="${esc(modelName)}" aria-selected="${subModel === modelName}">${esc(modelName)} <small>(${count})</small></button>`,
        ),
      ].join("");
    } else {
      box.innerHTML =
        `<select id="sub-model-select" class="sub-model-select" aria-label="${esc(t("shop.modelFilter"))}">` +
        `<option value="all"${subModel === "all" ? " selected" : ""}>${esc(allLabel)}</option>` +
        sortedModels
          .map(
            ([modelName, count]) =>
              `<option value="${esc(modelName)}"${subModel === modelName ? " selected" : ""}>${esc(modelName)} (${count})</option>`,
          )
          .join("") +
        `</select>`;
    }
    box.hidden = false;
  }

  $("#pills").addEventListener("click", (e) => {
    const b = e.target.closest(".pill");
    if (!b) return;
    if (query) clearSearch();
    if (b.dataset.cat === category && !query) return;
    category = b.dataset.cat;
    subModel = "all";
    resetPage();
    resetSort();
    renderPills();
    swapGrid();
  });

  $("#sub-pills")?.addEventListener("click", (e) => {
    const b = e.target.closest(".pill");
    if (!b) return;
    const nextModel = b.dataset.model;
    if (nextModel === subModel) return;
    subModel = nextModel;
    resetPage();
    renderSubPills();
    swapGrid();
  });

  $("#sub-pills")?.addEventListener("change", (e) => {
    const select = e.target.closest("#sub-model-select");
    if (!select) return;
    if (select.value === subModel) return;
    subModel = select.value;
    resetPage();
    renderSubPills();
    swapGrid();
  });

  function swapGrid() {
    const grid = $("#grid");
    grid.classList.add("swap");
    setTimeout(() => {
      renderGrid();
      grid.scrollLeft = 0;
      grid.classList.remove("swap");
    }, 180);
  }

  /* ---------- أيقونة البطارية + الشارات ---------- */
  function batteryPill(p) {
    return p.battery
      ? `<span class="bat" data-lvl="${batteryLevel(p.battery)}" title="${esc(t("product.batteryHealth", { percent: p.battery }))}">${batteryIcon(p.battery)}<b>${p.battery}%</b></span>`
      : "";
  }
  function condBadge(p) {
    if (p.isSold)
      return `<span class="badge sold-tag">${esc(t("product.outOfStock"))}</span>`;
    if (p.condition === "used") return "";
    return `<span class="badge cond-${p.condition}">${esc(t(`condition.${p.condition}`))}</span>`;
  }

  /* ---------- عرض الألوان والمساحات (سواء واحد أو متعدد) ---------- */
  function colorSelectorHTML(p, selectedIdx) {
    if (p.colors.length <= 1) {
      const c = p.colors[0];
      return `<div class="color-tag">
        <span class="color-dot" style="--sw:${c.hex}"></span>
        <span class="swatch-name">${c.name}</span>
      </div>`;
    }
    return `<div class="variant-swatches" role="radiogroup" aria-label="${esc(t("product.chooseColor"))}">
      ${p.colors
        .map(
          (c, idx) =>
            `<button type="button" class="v-swatch${idx === selectedIdx ? " active" : ""}" data-pick-color="${idx}" data-id="${esc(p.id)}" aria-pressed="${idx === selectedIdx}" title="${c.name}">
              <span class="color-dot" style="--sw:${c.hex}"></span>
              <span class="swatch-name">${c.name}</span>
            </button>`,
        )
        .join("")}
    </div>`;
  }

  function storageSelectorHTML(p, selectedIdx) {
    if (!p.storages.length) return "";
    if (p.storages.length === 1) {
      return `<span class="meta">${p.storages[0].label}</span>`;
    }
    return `<div class="variant-storages" role="radiogroup" aria-label="${esc(t("product.chooseStorage"))}">
      ${p.storages
        .map(
          (st, idx) =>
            `<button type="button" class="v-storage${idx === selectedIdx ? " active" : ""}" data-pick-storage="${idx}" data-id="${esc(p.id)}" aria-pressed="${idx === selectedIdx}">${st.label}</button>`,
        )
        .join("")}
    </div>`;
  }

  function priceHTML(item) {
    const taxBadge =
      item.taxIncluded === false
        ? `<span class="tax-note">${esc(t("product.exclTax"))}</span>`
        : "";
    if (item.oldPrice && item.oldPrice > item.price) {
      const pct = Math.round(
        ((item.oldPrice - item.price) / item.oldPrice) * 100,
      );
      return `<div class="price-box">
        <div class="price-old-row">
          <span class="old-price">${money(item.oldPrice)}</span>
          ${pct >= 1 ? `<span class="save-pill">-${pct}%</span>` : ""}
        </div>
        <div class="price-main-row">
          <span class="price">${money(item.price)}</span>
          ${taxBadge}
        </div>
      </div>`;
    }
    return `<div class="price-box">
      <div class="price-main-row">
        <span class="price">${money(item.price)}</span>
        ${taxBadge}
      </div>
    </div>`;
  }

  function cardHTML(p, index) {
    const out = p.isSold;
    const low = !out && p.stock <= 3;
    const sel = getSelection(p);
    const activeArtProd = { ...p, image: sel.color.image };
    const imageLoading = index < 4 ? "eager" : "lazy";

    const meta = [
      p.storages.length === 1
        ? `<span class="meta">${p.storages[0].label}</span>`
        : "",
      low
        ? `<span class="meta warn">${esc(t("product.onlyLeft", { count: p.stock }))}</span>`
        : "",
    ].join("");

    return `<article class="card reveal${out ? " sold-out" : ""}" data-id="${esc(p.id)}">
      <div class="card-visual" style="--c:${sel.color.hex}">
        ${out ? '<div class="sold-veil" aria-hidden="true"></div>' : ""}
        ${condBadge(p)}${batteryPill(p)}
        <div class="art${sel.color.image ? " has-photo" : ""}">${artWithLoading(activeArtProd, imageLoading)}</div>
        <div class="card-title"><small>${p.tag}</small><h3>${p.name}</h3></div>
      </div>
      <div class="card-body">
        ${meta ? `<div class="metas">${meta}</div>` : ""}
        ${p.storages.length > 1 ? storageSelectorHTML(p, sel.storageIdx) : ""}
        <p class="desc">${localizedProductDescription(p)}</p>
        ${colorSelectorHTML(p, sel.colorIdx)}
        <div class="card-foot">
          <div class="card-price-wrap">${priceHTML(sel)}</div>
          <button class="btn-pill add" data-id="${esc(p.id)}" ${out ? "disabled" : ""}>${esc(t(out ? "product.soldOut" : "product.addToCart"))}</button>
        </div>
      </div>
    </article>`;
  }

  /* ---------- البحث + الفلترة ---------- */
  function visibleList() {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const list = terms.length
      ? PRODUCTS.filter((p) => terms.every((t) => p.search.includes(t)))
      : PRODUCTS.filter((p) => {
          if (category !== "all" && p.cat !== category) return false;
          if (subModel !== "all" && p.model !== subModel) return false;
          return true;
        });

    if (sortBy === "default") {
      return QSSFormat.rankDefaultCatalog(
        list,
        category === "all" && !query.trim(),
      );
    }

    return [...list].sort((a, b) => {
      if (a.isSold !== b.isSold) return Number(a.isSold) - Number(b.isSold);
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "battery-desc")
        return (b.battery ?? -1) - (a.battery ?? -1);
      return 0;
    });
  }

  function renderGrid() {
    const allItems = visibleList();
    const totalPages = Math.max(1, Math.ceil(allItems.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const list = allItems.slice(startIndex, startIndex + PAGE_SIZE);
    const grid = $("#grid");
    grid.innerHTML = list.map(cardHTML).join("");
    revealLoadedImages(grid);
    grid.hidden = list.length === 0;
    $("#empty-state").hidden = list.length > 0;
    const n = allItems.length;
    $("#results-count").textContent = query
      ? t(n === 1 ? "shop.result" : "shop.results", {
          count: n,
          query: query.trim(),
        })
      : t(n === 1 ? "shop.device" : "shop.devices", { count: n });

    if (query) {
      $("#shop-heading").textContent = t("shop.searchResults");
    } else if (subModel !== "all") {
      $("#shop-heading").textContent = subModel;
    } else if (category !== "all") {
      const catObj = CATEGORIES.find((c) => c.id === category);
      $("#shop-heading").textContent = catObj
        ? getCategoryLabel(catObj.id, catObj.label)
        : t("shop.heading");
    } else {
      $("#shop-heading").textContent = t("shop.heading");
    }
    renderPagination(allItems.length);
    observeReveal();
  }

  function renderPagination(totalItems) {
    const pagination = $("#pagination");
    if (!pagination) return;
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    if (totalPages <= 1) {
      pagination.hidden = true;
      pagination.innerHTML = "";
      return;
    }

    pagination.hidden = false;
    const previousDisabled = currentPage === 1 ? " disabled" : "";
    const nextDisabled = currentPage === totalPages ? " disabled" : "";
    pagination.innerHTML =
      `<button type="button" class="pagination-arrow" data-page="${currentPage - 1}" aria-label="${esc(t("pagination.previous"))}" data-i18n-aria-label="pagination.previous"${previousDisabled}>‹</button>` +
      Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return `<button type="button" class="pagination-page${page === currentPage ? " active" : ""}" data-page="${page}"${page === currentPage ? ' aria-current="page"' : ""}>${page}</button>`;
      }).join("") +
      `<button type="button" class="pagination-arrow" data-page="${currentPage + 1}" aria-label="${esc(t("pagination.next"))}" data-i18n-aria-label="pagination.next"${nextDisabled}>›</button>`;
  }

  function clearSearch() {
    query = "";
    const input = $("#search-input");
    if (input && input.value) input.value = "";
    $("#featured").hidden = false;
  }

  let searchTimer;
  let scrolledForSearch = false;
  $("#search-input")?.addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      query = e.target.value.trim();
      resetPage();
      $("#featured").hidden = !!query;
      renderPills();
      renderGrid();
      if (query && !scrolledForSearch) {
        const top = $("#products").getBoundingClientRect().top;
        if (top > innerHeight * 0.6)
          $("#products").scrollIntoView({ behavior: "smooth" });
        scrolledForSearch = true;
      }
      if (!query) scrolledForSearch = false;
    }, 180);
  });

  $("#reset-filters")?.addEventListener("click", () => {
    clearSearch();
    category = "all";
    subModel = "all";
    resetPage();
    resetSort();
    scrolledForSearch = false;
    renderPills();
    renderGrid();
  });

  $("#sort-select")?.addEventListener("change", (e) => {
    sortBy = e.target.value || "default";
    resetPage();
    swapGrid();
  });

  function applyLayoutMode() {
    const grid = $("#grid");
    const toggle = $("#layout-toggle");
    if (!grid || !toggle) return;
    grid.classList.toggle("layout-slides", layoutMode === "slides");
    grid.classList.toggle("layout-grid", layoutMode === "grid");

    if (layoutMode === "slides") {
      toggle.innerHTML =
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="13" width="7" height="7" rx="1"/><rect x="14" y="13" width="7" height="7" rx="1"/></svg><span>${esc(t("layout.grid"))}</span>`;
      toggle.setAttribute("aria-label", t("layout.switchGrid"));
    } else {
      toggle.innerHTML =
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="14" height="16" rx="2"/><path d="M21 7v10"/></svg><span>${esc(t("layout.slides"))}</span>`;
      toggle.setAttribute("aria-label", t("layout.switchSlides"));
    }
  }

  $("#layout-toggle")?.addEventListener("click", () => {
    layoutMode = layoutMode === "slides" ? "grid" : "slides";
    try {
      localStorage.setItem("qss-layout", layoutMode);
    } catch (e) {}
    applyLayoutMode();
    const grid = $("#grid");
    if (grid) grid.scrollLeft = 0;
  });

  $("#pagination")?.addEventListener("click", (e) => {
    const button = e.target.closest("[data-page]");
    if (!button || button.disabled) return;
    const totalPages = Math.ceil(visibleList().length / PAGE_SIZE);
    const nextPage = Number(button.dataset.page);
    if (!Number.isInteger(nextPage) || nextPage < 1 || nextPage > totalPages)
      return;
    if (nextPage === currentPage) return;
    currentPage = nextPage;
    window.history.pushState({ qssPage: nextPage }, "");
    const grid = $("#grid");
    if (grid) grid.scrollLeft = 0;
    renderGrid();
    const productsSection = $("#products");
    productsSection?.scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- المنتج المميز ---------- */
  function renderFeatured() {
    const p =
      PRODUCTS.find((x) => x.featured && !x.isSold) ||
      PRODUCTS.find((x) => x.featured) ||
      PRODUCTS.find((x) => !x.isSold) ||
      PRODUCTS[0];
    if (!p) {
      $("#featured").innerHTML = "";
      return;
    }
    const out = p.isSold;
    const sel = getSelection(p);
    const chips = [...p.storages.map((s) => s.label), ...(p.specs || [])]
      .filter(Boolean)
      .map((s) => `<span>${s}</span>`)
      .join("");
    $("#featured").innerHTML = `<div class="feat-card reveal" data-id="${esc(p.id)}">
      <div class="feat-info">
        <span class="tag">${esc(t("product.featured"))} · ${p.tag}</span>
        <h2>${p.name}</h2>
        <p>${localizedProductDescription(p)}</p>
        <div class="chips">${p.battery ? `<span class="bat inline" data-lvl="${batteryLevel(p.battery)}">${batteryIcon(p.battery)}<b>${p.battery}%</b></span>` : ""}${p.condition !== "used" ? `<span class="cond-chip">${esc(t(`condition.${p.condition}`))}</span>` : ""}${chips}</div>
        ${p.storages.length > 1 ? `<div style="margin-top:.9rem">${storageSelectorHTML(p, sel.storageIdx)}</div>` : ""}
        <div style="margin-top:.85rem">${colorSelectorHTML(p, sel.colorIdx)}</div>
        <div class="feat-buy">
          <div class="feat-price-wrap">${priceHTML(sel)}</div>
          <button class="btn-pill add" data-id="${esc(p.id)}" ${out ? "disabled" : ""}>${esc(t(out ? "product.soldOut" : "product.addToCart"))}</button>
          <button class="btn-pill btn-ghost details-btn" type="button" data-id="${esc(p.id)}">${esc(t("product.viewDetails"))}</button>
        </div>
      </div>
      <div class="feat-visual card-visual-f" style="--c:${sel.color.hex}">
        <div class="glow"></div>
        <div class="art${sel.color.image ? " has-photo" : ""}">${artWithLoading({ ...p, image: sel.color.image }, "eager")}</div>
      </div>
    </div>`;
    revealLoadedImages($("#featured"));
  }

  /* ---------- بناء شريط صور الزوايا للون المختار ---------- */
  function buildThumbsHTML(p, colorObj) {
    const gallery = (colorObj?.gallery || []).map(safeImg).filter(Boolean);
    if (gallery.length <= 1) return "";
    return `<div class="pm-thumbs" role="tablist" aria-label="${esc(t("product.deviceViews"))}">
      ${gallery
        .map(
          (src, idx) =>
            `<button type="button" class="pm-thumb${idx === 0 ? " active" : ""}" data-src="${esc(src)}" aria-label="${esc(t("product.angle", { count: idx + 1 }))}"><img src="${esc(src)}" alt="${esc(t("product.viewAlt", { name: p.name, count: idx + 1 }))}" loading="lazy" decoding="async" /></button>`,
        )
        .join("")}
    </div>`;
  }

  /* ---------- نافذة تفاصيل الجهاز (Product Details Modal) ---------- */
  function openProductModal(id, historyAlreadyPushed = false) {
    const p = byId(id);
    if (!p) return;
    const modal = $("#product-modal");
    const wasOpen = !modal.hidden;
    openModalId = String(p.id);
    const out = p.isSold;
    const sel = getSelection(p);
    const c = sel.color;

    const specsHTML = [
      p.catLabel
        ? `<span class="pm-spec">${esc(getCategoryLabel(p.cat, p.catLabel))}</span>`
        : "",
      p.storages.length === 1
        ? `<span class="pm-spec">${esc(t("product.storage"))}: <b>${p.storages[0].label}</b></span>`
        : "",
      `<span class="pm-spec">${out ? esc(t("product.outOfStock")) : esc(t("product.inStock", { count: p.stock })).replace(String(p.stock), `<b>${p.stock}</b>`)}</span>`,
      ...(p.specs || []).map((s) => `<span class="pm-spec">${s}</span>`),
    ]
      .filter(Boolean)
      .join("");

    const initialViewers = Math.floor(Math.random() * 11) + 14;
    const stockNote =
      p.stock === 1
        ? `<span>${esc(t("product.onlyOneAvailable"))}</span>`
        : ` ${esc(t("product.rightNow"))}`;
    const viewerHTML = !out
      ? `<div class="pm-viewers" aria-live="polite">
          <span class="v-dot" aria-hidden="true"></span>
          <span><strong id="pm-vcount">${initialViewers}</strong> <span id="pm-vlabel">${esc(t(initialViewers === 1 ? "product.person" : "product.people"))}</span> ${esc(t("product.viewing"))}${stockNote}</span>
        </div>`
      : "";

    $("#pm-body").innerHTML = `
      <div class="pm-media">
        <div id="pm-stage" class="pm-stage${out ? " sold-out" : ""}" style="--c:${c.hex}">
          ${out ? '<div class="sold-veil" aria-hidden="true"></div>' : ""}
          <div class="glow"></div>
          <div id="pm-art" class="art${c.image ? " has-photo" : ""}">${artWithLoading({ ...p, image: c.image }, "eager")}</div>
        </div>
        <div id="pm-thumbs-wrap">${buildThumbsHTML(p, c)}</div>
      </div>

      <div class="pm-info" data-id="${esc(p.id)}">
        <div class="pm-top-badges">
          ${
            out
              ? `<span class="badge sold-tag" style="position:static">${esc(t("product.outOfStock"))}</span>`
              : p.condition === "used"
                ? ""
                : `<span class="badge cond-${p.condition}" style="position:static">${esc(t(`condition.${p.condition}`))}</span>`
          }
          ${p.battery ? `<span class="bat inline" data-lvl="${batteryLevel(p.battery)}">${batteryIcon(p.battery)}<b>${esc(t("product.battery", { percent: p.battery }))}</b></span>` : ""}
        </div>

        ${p.tag ? `<small class="pm-tag">${p.tag}</small>` : ""}
        <h2 id="pm-title">${p.name}</h2>
        <p class="pm-desc">${localizedProductDescription(p) || esc(t("product.defaultDescription"))}</p>

        <div class="pm-specs">${specsHTML}</div>

        ${
          p.storages.length > 1
            ? `<div class="pm-colors">
                <span class="pm-lbl">${esc(t("product.storage"))}</span>
                ${storageSelectorHTML(p, sel.storageIdx)}
              </div>`
            : ""
        }

        <div class="pm-colors">
          <span class="pm-lbl">${esc(t("product.color"))}</span>
          ${colorSelectorHTML(p, sel.colorIdx)}
        </div>

        ${viewerHTML}

        <div class="pm-foot">
          <div>
            <small class="pm-lbl">${esc(t("product.price"))}</small>
            <div id="pm-price-wrap">${priceHTML(sel)}</div>
          </div>
          <div class="pm-foot-actions">
            <div class="pm-share-control">
              <button
                id="pm-share-toggle"
                class="btn-pill btn-ghost pm-share-button"
                type="button"
                aria-expanded="false"
                aria-controls="pm-share-menu"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4" />
                </svg>
                <span>${esc(t("share.button"))}</span>
              </button>
              <div id="pm-share-menu" class="pm-share-menu" role="group" hidden>
                <a
                  class="pm-share-item"
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-share-action="whatsapp"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.25a9.75 9.75 0 0 0-8.43 14.64L2.25 21.75l5.02-1.32A9.75 9.75 0 1 0 12 2.25Zm0 1.5a8.25 8.25 0 1 1-4.19 15.36l-.25-.15-3.3.87.88-3.21-.16-.26A8.25 8.25 0 0 1 12 3.75Zm-3.8 3.6c-.2 0-.47.07-.72.34s-.94.92-.94 2.24.96 2.6 1.1 2.78c.14.18 1.89 2.88 4.58 4.03.64.28 1.14.44 1.53.57.64.2 1.22.17 1.68.1.51-.08 1.57-.64 1.79-1.27.22-.62.22-1.16.15-1.27-.06-.11-.25-.18-.52-.31s-1.57-.77-1.81-.85c-.24-.09-.42-.13-.59.13-.18.26-.68.84-.83 1.02-.15.17-.31.2-.57.07-.26-.13-1.1-.41-2.1-1.3-.78-.69-1.3-1.55-1.46-1.82-.15-.26-.02-.4.11-.53.12-.12.26-.31.39-.46.13-.16.17-.27.26-.45.09-.17.04-.33-.02-.46-.07-.13-.59-1.42-.81-1.94-.19-.5-.4-.5-.6-.51Z" />
                  </svg>
                  <span>${esc(t("share.whatsapp"))}</span>
                </a>
                <button class="pm-share-item" type="button" data-share-action="copy">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="13" rx="2" />
                    <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
                  </svg>
                  <span id="pm-share-copy-label" aria-live="polite">${esc(t("share.copyLink"))}</span>
                </button>
              </div>
            </div>
            <button class="btn-pill add" data-id="${esc(p.id)}" ${out ? "disabled" : ""}>
              ${esc(t(out ? "product.soldOut" : "product.addToCart"))}
            </button>
          </div>
        </div>
      </div>
    `;

    revealLoadedImages($("#pm-body"));
    clearTimeout(modalCloseTimer);
    modal.hidden = false;
    modal.classList.remove("is-closing");
    modal.setAttribute("aria-hidden", "false");
    if (!modal.classList.contains("is-open")) {
      modal.getBoundingClientRect();
      modal.classList.add("is-open");
    }
    if (modal.classList.contains("is-open")) {
      document.body.style.overflow = "hidden";
    }
    if (!wasOpen && !historyAlreadyPushed) {
      pushOverlayHistory("product");
    }

    clearTimeout(modalViewerTimer);
    if (!out) {
      let vCount = initialViewers;
      const tickViewers = () => {
        if (openModalId !== String(p.id)) return;
        const steps = [-2, -1, -1, 1, 1, 2, 3];
        const delta = steps[Math.floor(Math.random() * steps.length)];
        vCount = Math.min(30, Math.max(10, vCount + delta));
        const countEl = $("#pm-vcount");
        const labelEl = $("#pm-vlabel");
        if (countEl) countEl.textContent = vCount;
        if (labelEl) {
          labelEl.textContent = t(
            vCount === 1 ? "product.person" : "product.people",
          );
        }
        modalViewerTimer = setTimeout(
          tickViewers,
          Math.floor(Math.random() * 5000) + 4000,
        );
      };
      modalViewerTimer = setTimeout(tickViewers, 4500);
    }
  }

  function closeProductModal(fromPopstate = false) {
    const modal = $("#product-modal");
    if (modal.hidden || modal.classList.contains("is-closing")) return;
    clearTimeout(modalViewerTimer);
    closeSharePopover();
    modal.classList.remove("is-open");
    modal.classList.add("is-closing");
    modal.setAttribute("aria-hidden", "true");
    openModalId = null;
    document.body.style.overflow = "";
    if (modalOpenedFromProductUrl) {
      stripProductQueryParams();
      modalOpenedFromProductUrl = false;
      stripProductParamsAfterOverlayBack =
        !fromPopstate && window.history.state?.qssOverlay === "product";
    }
    modalCloseTimer = setTimeout(
      () => {
        if (!modal.classList.contains("is-closing")) return;
        modal.hidden = true;
        modal.classList.remove("is-closing");
      },
      reduceMotionShop ? 0 : 200,
    );
    if (!fromPopstate) returnFromOverlayHistory("product");
  }

  $("#pm-close")?.addEventListener("click", () => closeProductModal());
  $("#product-modal")?.addEventListener("mousedown", (e) => {
    if (e.target === $("#product-modal")) closeProductModal();
  });

  $("#pm-body")?.addEventListener("click", (e) => {
    const thumb = e.target.closest(".pm-thumb");
    if (!thumb || !openModalId) return;
    const p = byId(openModalId);
    if (!p) return;
    $$(".pm-thumb", $("#pm-body")).forEach((b) =>
      b.classList.toggle("active", b === thumb),
    );
    const artBox = $("#pm-art");
    artBox.className = "art has-photo";
    const imageSrc = safeImg(thumb.dataset.src);
    if (!imageSrc) return;
    artBox.innerHTML = `<img src="${esc(imageSrc)}" alt="${p.name}" loading="eager" decoding="async" />`;
    revealLoadedImages(artBox);
  });

  $("#pm-body")?.addEventListener("click", async (event) => {
    const toggle = event.target.closest("#pm-share-toggle");
    if (toggle && openModalId) {
      const p = byId(openModalId);
      if (!p) return;
      const share = buildProductShare(p);
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: share.title,
            text: share.text,
            url: share.url,
          });
        } catch (error) {
          if (error?.name !== "AbortError") toast(t("share.failed"));
        }
        return;
      }

      const menu = $("#pm-share-menu");
      if (!menu) return;
      if (menu.hidden) {
        menu.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        const whatsAppLink = $('[data-share-action="whatsapp"]', menu);
        if (whatsAppLink) {
          whatsAppLink.href = `https://wa.me/?text=${encodeURIComponent(
            `${share.text}\n${share.url}`,
          )}`;
        }
      } else {
        closeSharePopover();
      }
      return;
    }

    const action = event.target.closest("[data-share-action]");
    if (!action || !openModalId) return;
    const p = byId(openModalId);
    if (!p) return;
    const share = buildProductShare(p);
    if (action.dataset.shareAction === "whatsapp") {
      action.href = `https://wa.me/?text=${encodeURIComponent(
        `${share.text}\n${share.url}`,
      )}`;
      closeSharePopover();
      return;
    }
    if (action.dataset.shareAction === "copy") {
      event.preventDefault();
      const label = $("#pm-share-copy-label");
      try {
        await copyShareUrl(share.url);
        if (label) {
          label.textContent = t("share.copied");
          clearTimeout(shareCopiedTimer);
          shareCopiedTimer = setTimeout(() => {
            if (label.isConnected) label.textContent = t("share.copyLink");
          }, 1600);
        }
      } catch (error) {
        console.error("Could not copy the product link.", error);
        toast(t("share.copyFailed"));
      }
    }
  });

  document.addEventListener("click", (event) => {
    const menu = $("#pm-share-menu");
    if (
      menu &&
      !menu.hidden &&
      !event.target.closest(".pm-share-control")
    ) {
      closeSharePopover();
    }
  });

  /* ---------- التفاعل مع اختيار اللون أو المساحة على الكارت أو المودال ---------- */
  document.addEventListener("click", (e) => {
    // 1. اختيار لون
    const colorBtn = e.target.closest("[data-pick-color]");
    if (colorBtn) {
      const id = colorBtn.dataset.id;
      const p = byId(id);
      if (!p) return;
      const nextIdx = Number(colorBtn.dataset.pickColor);
      const prev = getSelection(p);
      selectedState.set(String(id), {
        ...prev,
        colorIdx: nextIdx,
      });
      const chosenColor = p.colors[nextIdx];
      const nextSelection = getSelection(p);

      productIdElements(p.id).forEach((container) => {
        $$("[data-pick-color]", container).forEach((b) => {
          const isAct = Number(b.dataset.pickColor) === nextIdx;
          b.classList.toggle("active", isAct);
          b.setAttribute("aria-pressed", String(isAct));
        });
        const stage = $(".card-visual, .card-visual-f", container);
        if (stage) stage.style.setProperty("--c", chosenColor.hex);
        const art = $(".art", container);
        if (art) {
          art.className = `art${chosenColor.image ? " has-photo" : ""}`;
          art.innerHTML = artWithLoading({ ...p, image: chosenColor.image }, "eager");
          revealLoadedImages(art);
        }
        const priceWrap = $(
          ".card-price-wrap, .feat-price-wrap, #pm-price-wrap",
          container,
        );
        if (priceWrap) priceWrap.innerHTML = priceHTML(nextSelection);
      });

      if (openModalId === String(id)) {
        const pmStage = $("#pm-stage");
        if (pmStage) pmStage.style.setProperty("--c", chosenColor.hex);
        const pmArt = $("#pm-art");
        if (pmArt) {
          pmArt.className = `art${chosenColor.image ? " has-photo" : ""}`;
          pmArt.innerHTML = artWithLoading({ ...p, image: chosenColor.image }, "eager");
          revealLoadedImages(pmArt);
        }
        const thumbsWrap = $("#pm-thumbs-wrap");
        if (thumbsWrap) {
          thumbsWrap.innerHTML = buildThumbsHTML(p, chosenColor);
          revealLoadedImages(thumbsWrap);
        }
      }
      return;
    }

    // 2. اختيار مساحة + تحديث السعر فورًا
    const storageBtn = e.target.closest("[data-pick-storage]");
    if (storageBtn) {
      const id = storageBtn.dataset.id;
      const p = byId(id);
      if (!p) return;
      const nextIdx = Number(storageBtn.dataset.pickStorage);
      const prev = getSelection(p);
      selectedState.set(String(id), { ...prev, storageIdx: nextIdx });
      const nextSel = getSelection(p);

      productIdElements(p.id).forEach((container) => {
        $$("[data-pick-storage]", container).forEach((b) => {
          const isAct = Number(b.dataset.pickStorage) === nextIdx;
          b.classList.toggle("active", isAct);
          b.setAttribute("aria-pressed", String(isAct));
        });
        const priceWrap = $(
          ".card-price-wrap, .feat-price-wrap, #pm-price-wrap",
          container,
        );
        if (priceWrap) priceWrap.innerHTML = priceHTML(nextSel);
      });
      return;
    }

    // 3. فتح نافذة التفاصيل
    const detailsTrigger = e.target.closest(".details-btn");
    if (detailsTrigger) {
      openProductModal(detailsTrigger.dataset.id);
      return;
    }
    const card = e.target.closest(".card");
    if (!card) return;
    if (e.target.closest("button, a")) return;
    openProductModal(card.dataset.id);
  });

  /* ---------- Tilt بسيط مع حركة الماوس ---------- */
  if (matchMedia("(hover:hover)").matches && !reduceMotionShop) {
    document.addEventListener("pointermove", (e) => {
      const v = e.target.closest?.(".card-visual, .card-visual-f");
      if (!v) return;
      const r = v.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const art = $(".art", v);
      if (art) {
        art.style.setProperty("--ry", x * 14 + "deg");
        art.style.setProperty("--rx", -y * 10 + "deg");
      }
    });
    document.addEventListener("pointerout", (e) => {
      const v = e.target.closest?.(".card-visual, .card-visual-f");
      if (v && !v.contains(e.relatedTarget)) {
        const art = $(".art", v);
        if (art) {
          art.style.setProperty("--ry", "0deg");
          art.style.setProperty("--rx", "0deg");
        }
      }
    });
  }

  /* ---------- السلة (تدعم تعدد الألوان والمساحات وأسعارها) ---------- */
  const cartEl = $("#cart");
  const overlay = $("#overlay");
  const countEl = $("#cart-count");
  const totalQty = () => cart.reduce((a, b) => a + b.qty, 0);

  function cartThumbHTML(p, colorObj) {
    const fullColor =
      p.colors.find((c) => c.name === colorObj?.name) || p.colors[0];
    const image = safeImg(fullColor?.image);
    if (image)
      return `<img src="${esc(image)}" alt="${p.name}" loading="lazy" decoding="async" />`;
    return ART[p.type] || ART.phone;
  }

  function renderCart() {
    const box = $("#cart-items");
    if (!cart.length) {
      box.innerHTML = `<p class="cart-empty">${esc(t("cart.empty"))}</p>`;
    } else {
      box.innerHTML = cart
        .map((it, idx) => {
          const p = byId(it.id);
          const c = it.color || p.color;
          const unitPrice = it.price ?? p.price;
          const details = [
            c.name,
            it.storage,
            p.battery ? t("product.battery", { percent: p.battery }) : "",
          ]
            .filter(Boolean)
            .join(" · ");
          const maxReached = totalInCartForProduct(p.id) >= p.stock;
          return `<div class="cart-item" data-idx="${idx}" data-id="${esc(p.id)}">
            <div class="cart-thumb" style="--c:${c.hex}">${cartThumbHTML(p, c)}</div>
            <div>
              <div class="ci-name">${p.name}</div>
              <div class="ci-sub">${details}</div>
              <div class="ci-price">${money(unitPrice * it.qty)}</div>
            </div>
            <div class="ci-side">
              <div class="qty"><button data-act="dec" aria-label="${esc(t("cart.less"))}">−</button><span>${it.qty}</span><button data-act="inc" aria-label="${esc(t("cart.more"))}" ${maxReached ? "disabled" : ""}>+</button></div>
              <button class="ci-remove" data-act="del">${esc(t("cart.remove"))}</button>
            </div></div>`;
        })
        .join("");
    }
    revealLoadedImages(box);
    const total = cart.reduce(
      (s, it) => s + (it.price ?? byId(it.id).price) * it.qty,
      0,
    );
    const q = totalQty();
    const totalEl = $("#cart-total");
    if (totalEl) totalEl.textContent = money(total);
    $$("#cart .tax-note, #cart-tax-note").forEach((el) => el.remove());
    countEl.textContent = q;
    countEl.hidden = q === 0;
    $("#checkout").disabled = q === 0;
    $("#checkout").style.opacity = q === 0 ? 0.45 : 1;
  }

  function openCart(open, fromPopstate = false) {
    const wasOpen = cartEl.classList.contains("open");
    if (wasOpen === open) return;
    cartEl.classList.toggle("open", open);
    overlay.classList.toggle("show", open);
    cartEl.setAttribute("aria-hidden", String(!open));
    if (open) {
      pushOverlayHistory("cart");
    } else if (!fromPopstate) {
      returnFromOverlayHistory("cart");
    }
  }

  $("#cart-btn").addEventListener("click", () => openCart(true));
  $("#cart-close").addEventListener("click", () => openCart(false));
  overlay.addEventListener("click", () => openCart(false));
  window.addEventListener("popstate", (event) => {
    if (overlayHistoryBackPending) {
      overlayHistoryBackPending = false;
      if (stripProductParamsAfterOverlayBack) {
        stripProductQueryParams();
        stripProductParamsAfterOverlayBack = false;
      }
      return;
    }
    if (!$("#product-modal").hidden) {
      closeProductModal(true);
    } else if (cartEl.classList.contains("open")) {
      openCart(false, true);
    } else {
      const targetPage = Number(event.state?.qssPage) || 1;
      if (targetPage !== currentPage) {
        currentPage = targetPage;
        const grid = $("#grid");
        if (grid) grid.scrollLeft = 0;
        renderGrid();
        requestAnimationFrame(() => {
          $("#products")?.scrollIntoView({ behavior: "smooth" });
        });
      }
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("#pm-share-menu") && !$("#pm-share-menu").hidden) {
        closeSharePopover();
        return;
      }
      closeActionMenu();
      if (!$("#product-modal").hidden) {
        closeProductModal();
      } else {
        openCart(false);
      }
    }
  });

  $("#cart-items").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const idx = Number(btn.closest(".cart-item").dataset.idx);
    const it = cart[idx];
    if (!it) return;
    const p = byId(it.id);
    if (!p) return;
    const act = btn.dataset.act;
    if (act === "inc") {
      if (totalInCartForProduct(p.id) >= p.stock) {
        toast(t("toast.onlyAvailable", { count: p.stock }));
        return;
      }
      it.qty++;
    }
    if (act === "dec") it.qty--;
    if (act === "del" || it.qty < 1) cart.splice(idx, 1);
    saveCart();
    renderCart();
  });

  function decodeEntities(str) {
    return String(str || "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  function buildWhatsAppOrderMessage() {
    const lines = [t("checkout.greeting"), ""];

    cart.forEach((it, idx) => {
      const p = byId(it.id);
      if (!p) return;

      const name = decodeEntities(p.name);
      const colorName = decodeEntities(it.color?.name || p.color?.name || "");
      const storage = decodeEntities(it.storage || "");
      const unitPrice = it.price ?? p.price;
      const lineTotal = unitPrice * it.qty;
      const taxLabel =
        p.condition === "used" || p.taxIncluded === true
          ? ""
          : t("checkout.taxExcluded");

      const condParts =
        p.condition === "used"
          ? []
          : [t(`condition.${p.condition}Name`)];
      if (p.condition !== "new") {
        if (p.battery) {
          condParts.push(t("product.battery", { percent: p.battery }));
        }
      }

      lines.push(`*${idx + 1}. ${name}*`);
      if (colorName) lines.push(`• ${t("checkout.color")}: ${colorName}`);
      if (storage) lines.push(`• ${t("checkout.storage")}: ${storage}`);
      if (condParts.length) {
        lines.push(`• ${t("checkout.condition")}: ${condParts.join(" · ")}`);
      }
      lines.push(
        it.qty > 1
          ? `• ${t("checkout.quantity")}: ${it.qty} (${money(unitPrice)} ${t("checkout.each")}) — ${t("checkout.price")}: ${money(lineTotal)}${taxLabel}`
          : `• ${t("checkout.quantity")}: 1 — ${t("checkout.price")}: ${money(lineTotal)}${taxLabel}`,
      );
      lines.push("");
    });

    const total = cart.reduce(
      (s, it) => s + (it.price ?? byId(it.id)?.price ?? 0) * it.qty,
      0,
    );

    lines.push("——————————");
    lines.push(`*${t("checkout.total")}: ${money(total)}*`);

    return lines.join("\n");
  }

  $("#checkout")?.addEventListener("click", () => {
    if (!cart.length) return;
    const phone = String(
      storeSettings.whatsapp || WHATSAPP_NUMBER || "",
    ).replace(/\D/g, "");
    if (!phone) {
      toast(t("toast.whatsappMissing"));
      return;
    }
    const text = buildWhatsAppOrderMessage();
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    cart = [];
    saveCart();
    renderCart();
    toast(t("toast.checkoutSent"));

    if (win) {
      openCart(false);
    } else {
      openCart(false, true);
      const state =
        window.history.state && typeof window.history.state === "object"
          ? { ...window.history.state }
          : {};
      if (state.qssOverlay === "cart") {
        delete state.qssOverlay;
        window.history.replaceState(state, "");
      }
      window.location.href = url;
    }
  });

  /* ---------- Add to cart + الطيران للسلة ---------- */
  function flyToCart(art, hex) {
    if (reduceMotionShop) return bump();
    const r = art.getBoundingClientRect();
    const t = $("#cart-btn").getBoundingClientRect();
    const clone = art.cloneNode(true);
    clone.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:300;pointer-events:none;transform-origin:top left;transition:transform .85s cubic-bezier(.65,0,.35,1),opacity .85s ease;animation:none;filter:none;--c:${hex}`;
    document.body.appendChild(clone);
    const s = 26 / Math.max(r.width, r.height);
    const dx = t.left + t.width / 2 - 13 - r.left;
    const dy = t.top + t.height / 2 - 13 - r.top;
    requestAnimationFrame(() => {
      clone.style.transform = `translate(${dx}px,${dy}px) scale(${s})`;
      clone.style.opacity = "0.35";
    });
    setTimeout(() => {
      clone.remove();
      bump();
    }, 880);
  }
  function bump() {
    countEl.classList.remove("bump");
    void countEl.offsetWidth;
    countEl.classList.add("bump");
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".add");
    if (!b || b.disabled) return;
    const id = b.dataset.id;
    const prod = byId(id);
    if (!prod || prod.isSold || prod.stock <= 0) return;

    if (totalInCartForProduct(id) >= prod.stock) {
      toast(t("toast.onlyAvailable", { count: prod.stock }));
      return;
    }

    const sel = getSelection(prod);
    const existing = cart.find(
      (x) =>
        String(x.id) === String(id) &&
        x.color?.name === sel.color.name &&
        (x.storage || "") === sel.storage,
    );

    if (existing) {
      existing.qty++;
      existing.price = sel.price;
      existing.oldPrice = sel.oldPrice;
      existing.taxIncluded = prod.taxIncluded;
    } else {
      cart.push({
        id: prod.id,
        color: { name: sel.color.name, hex: sel.color.hex },
        storage: sel.storage,
        price: sel.price,
        oldPrice: sel.oldPrice,
        taxIncluded: prod.taxIncluded,
        qty: 1,
      });
    }
    saveCart();
    renderCart();

    if (openModalId === String(id)) {
      const pmArt = $("#pm-art");
      if (pmArt) flyToCart(pmArt, sel.color.hex);
    } else {
      const root = b.closest("[data-id]");
      const art = $(".art", root);
      if (art) flyToCart(art, sel.color.hex);
    }

    const pickedSummary = [sel.color.name, sel.storage]
      .filter(Boolean)
      .join(" · ");
    toast(
      t("toast.added", {
        name: prod.name.replace(/&amp;/g, "&"),
        summary: pickedSummary ? ` (${pickedSummary})` : "",
      }),
    );
  });

  /* ---------- الثيم (Dark / Light) ---------- */
  $("#theme-toggle").addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme)
      metaTheme.setAttribute(
        "content",
        next === "dark" ? "#050b1c" : "#ffffff",
      );
    try {
      localStorage.setItem("qss-theme", next);
    } catch (e) {}
  });

  /* ---------- ظهور العناصر مع الـ scroll ---------- */
  let io;
  function observeReveal() {
    const slideCards = $$(".grid.layout-slides .card");
    slideCards.forEach((card) => {
      card.style.transitionDelay = "0ms";
      card.classList.add("in");
    });
    if (!("IntersectionObserver" in window))
      return $$(".reveal").forEach((el) => el.classList.add("in"));
    io =
      io ||
      new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("in");
              io.unobserve(en.target);
            }
          }),
        { threshold: 0.12 },
      );
    $$(".reveal:not(.in)").forEach((el, i) => {
      el.style.transitionDelay = Math.min(i * 60, 300) + "ms";
      io.observe(el);
    });
  }

  /* ---------- تشغيل ---------- */
  async function init() {
    let cats = [],
      prods = [],
      media = {},
      settings = {};
    try {
      [cats, prods, media, settings] = await Promise.all([
        store.getCategories(),
        store.getProducts(),
        store.getModelMedia(),
        store.getStoreSettings().catch((error) => {
          console.warn("Could not load storefront settings.", error);
          return {};
        }),
      ]);
    } catch (e) {
      console.error("Could not load storefront data.", e);
      const errorState = $("#store-load-error");
      if (errorState) errorState.hidden = false;
      return;
    }
    const errorState = $("#store-load-error");
    if (errorState) errorState.hidden = true;
    storeSettings = {
      whatsapp: String(settings.whatsapp || WHATSAPP_NUMBER),
      ownerWhatsapp: String(settings.ownerWhatsapp || ""),
    };
    updateFloatingActions();
    MODEL_MEDIA = media || {};
    const labels = Object.fromEntries(cats.map((c) => [c.id, c.label]));
    PRODUCTS = prods.map((p) => normalize(p, labels, MODEL_MEDIA));
    const used = new Set(PRODUCTS.map((p) => p.cat));
    CATEGORIES = [
      { id: "all", label: "All" },
      ...cats
        .filter((c) => c.visible !== false && used.has(c.id))
        .map((c) => ({ id: c.id, label: c.label })),
    ];
    storefrontReady = true;
    applyLayoutMode();
    cleanCart();
    renderPills();
    renderFeatured();
    renderGrid();
    renderCart();
    observeReveal();
    openProductFromQuery();
  }

  /* ---------- عداد المتصفحين المباشر (Live Shoppers: 150 - 350) ---------- */
  function startLiveCounter() {
    const el = $("#live-count");
    if (!el) return;
    let current = Math.floor(Math.random() * 91) + 190;
    el.textContent = current;

    function tick() {
      const steps = [-8, -5, -3, -2, 2, 3, 5, 7, 9];
      const delta = steps[Math.floor(Math.random() * steps.length)];
      current = Math.min(350, Math.max(150, current + delta));
      el.textContent = current;

      const nextDelay = Math.floor(Math.random() * 4500) + 3500;
      setTimeout(tick, nextDelay);
    }

    setTimeout(tick, 4000);
  }

  window.addEventListener("qss:languagechange", () => {
    updateFloatingActions();
    applyLayoutMode();
    if (!storefrontReady) return;
    renderPills();
    renderFeatured();
    renderGrid();
    renderCart();
    if (openModalId) openProductModal(openModalId);
  });

  startLiveCounter();
  applyLayoutMode();
  $("#store-load-retry")?.addEventListener("click", () => {
    const errorState = $("#store-load-error");
    if (errorState) errorState.hidden = true;
    init();
  });
  init();
})();
