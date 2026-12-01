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
  const safeImg = (u) =>
    /^(data:image\/(png|jpe?g|webp|gif);base64,|https:\/\/|\.{0,2}\/)/i.test(
      u || "",
    )
      ? u
      : "";
  const fmtStorage = (s) =>
    String(s || "")
      .replace(/(\d)(GB|TB)/i, "$1 $2")
      .toUpperCase();
  const reduceMotionShop = matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const WHATSAPP_NUMBER = "201558655244"; // ←  رقم واتساب المتجر هنا (مثال: 201012345678)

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
      const gallery = getColorGallery(p.model, rc?.name, p.image, mediaMap);
      return {
        name,
        hex,
        gallery,
        image: gallery[0] || "",
      };
    });

    const primaryColor = colors[0];
    const basePrice = Number(p.price) || 0;
    const baseOldPrice =
      Number(p.oldPrice) > basePrice ? Number(p.oldPrice) : null;
    const storages = parseStorages(p.storage, basePrice, baseOldPrice);
    const taxIncluded = extractTaxIncluded(p);

    const search = [
      p.name,
      p.tag,
      p.desc,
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
      desc: esc(p.desc),
      model: esc(p.model),
      catLabel: esc(catLabels[p.cat] || ""),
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

  /* ---------- الحالة ---------- */
  let PRODUCTS = [];
  let CATEGORIES = [{ id: "all", label: "All" }];
  let MODEL_MEDIA = {};
  let category = "all";
  let subModel = "all";
  let query = "";
  let sortBy = "default";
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

  function resetPage() {
    currentPage = 1;
  }

  function getSelection(p) {
    const s = selectedState.get(String(p.id)) || { colorIdx: 0, storageIdx: 0 };
    const colorIdx = s.colorIdx < p.colors.length ? s.colorIdx : 0;
    const storageIdx = s.storageIdx < p.storages.length ? s.storageIdx : 0;
    const stObj = p.storages[storageIdx] || null;
    return {
      colorIdx,
      storageIdx,
      color: p.colors[colorIdx] || p.color,
      storage: stObj ? stObj.label : "",
      price: stObj ? stObj.price : p.price,
      oldPrice: stObj ? stObj.oldPrice : p.oldPrice,
      taxIncluded: p.taxIncluded,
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
      opt.textContent = "Battery: Highest";
      sel.appendChild(opt);
    }
  }
  let openModalId = null;
  let modalViewerTimer = null;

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
        `<button class="pill" role="tab" data-cat="${esc(c.id)}" aria-selected="${c.id === active}">${c.label}</button>`,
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
    const allLabel = catObj
      ? `All ${catObj.label}s (${catItems.length})`
      : `All (${catItems.length})`;

    const sortedModels = [...counts.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );

    if (counts.size <= 2) {
      box.innerHTML = [
        `<button class="pill sub" role="tab" data-model="all" aria-selected="${subModel === "all"}">${allLabel}</button>`,
        ...sortedModels.map(
          ([modelName, count]) =>
            `<button class="pill sub" role="tab" data-model="${esc(modelName)}" aria-selected="${subModel === modelName}">${modelName} <small>(${count})</small></button>`,
        ),
      ].join("");
    } else {
      box.innerHTML =
        `<select id="sub-model-select" class="sub-model-select" aria-label="Filter by model">` +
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
      ? `<span class="bat" data-lvl="${batteryLevel(p.battery)}" title="Battery health ${p.battery}%">${batteryIcon(p.battery)}<b>${p.battery}%</b></span>`
      : "";
  }
  function condBadge(p) {
    if (p.isSold) return `<span class="badge sold-tag">OUT OF STOCK</span>`;
    const label =
      COND[p.condition].toUpperCase() + (p.grade ? ` · ${p.grade}` : "");
    return `<span class="badge cond-${p.condition}">${label}</span>`;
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
    return `<div class="variant-swatches" role="radiogroup" aria-label="Choose color">
      ${p.colors
        .map(
          (c, idx) =>
            `<button type="button" class="v-swatch${idx === selectedIdx ? " active" : ""}" data-pick-color="${idx}" data-id="${p.id}" aria-pressed="${idx === selectedIdx}" title="${c.name}">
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
    return `<div class="variant-storages" role="radiogroup" aria-label="Choose storage">
      ${p.storages
        .map(
          (st, idx) =>
            `<button type="button" class="v-storage${idx === selectedIdx ? " active" : ""}" data-pick-storage="${idx}" data-id="${p.id}" aria-pressed="${idx === selectedIdx}">${st.label}</button>`,
        )
        .join("")}
    </div>`;
  }

  function priceHTML(item) {
    const taxBadge = item.taxIncluded
      ? ""
      : `<span class="tax-note" dir="rtl">غير شامل الضريبة</span>`;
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

  function cardHTML(p) {
    const out = p.isSold;
    const low = !out && p.stock <= 3;
    const sel = getSelection(p);
    const activeArtProd = { ...p, image: sel.color.image };

    const meta = [
      p.storages.length === 1
        ? `<span class="meta">${p.storages[0].label}</span>`
        : "",
      p.grade ? `<span class="meta grade">Grade ${p.grade}</span>` : "",
      low ? `<span class="meta warn">Only ${p.stock} left</span>` : "",
    ].join("");

    return `<article class="card reveal${out ? " sold-out" : ""}" data-id="${p.id}">
      <div class="card-visual" style="--c:${sel.color.hex}">
        ${out ? '<div class="sold-veil" aria-hidden="true"></div>' : ""}
        ${condBadge(p)}${batteryPill(p)}
        <div class="art${sel.color.image ? " has-photo" : ""}">${artOf(activeArtProd)}</div>
        <div class="card-title"><small>${p.tag}</small><h3>${p.name}</h3></div>
      </div>
      <div class="card-body">
        ${meta ? `<div class="metas">${meta}</div>` : ""}
        ${p.storages.length > 1 ? storageSelectorHTML(p, sel.storageIdx) : ""}
        <p class="desc">${p.desc}</p>
        ${colorSelectorHTML(p, sel.colorIdx)}
        <div class="card-foot">
          <div class="card-price-wrap">${priceHTML(sel)}</div>
          <button class="btn-pill add" data-id="${p.id}" ${out ? "disabled" : ""}>${out ? "Sold out" : "Add to cart"}</button>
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
    grid.hidden = list.length === 0;
    $("#empty-state").hidden = list.length > 0;
    const n = allItems.length;
    const noun = n === 1 ? "device" : "devices";
    $("#results-count").textContent = query
      ? `${n} ${n === 1 ? "result" : "results"} for “${query.trim()}”`
      : `${n} ${noun}`;

    if (query) {
      $("#shop-heading").textContent = "Search results";
    } else if (subModel !== "all") {
      $("#shop-heading").textContent = subModel;
    } else if (category !== "all") {
      const catObj = CATEGORIES.find((c) => c.id === category);
      $("#shop-heading").textContent = catObj ? catObj.label : "All Products";
    } else {
      $("#shop-heading").textContent = "All Products";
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
      `<button type="button" class="pagination-arrow" data-page="${currentPage - 1}" aria-label="Previous page"${previousDisabled}>‹</button>` +
      Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return `<button type="button" class="pagination-page${page === currentPage ? " active" : ""}" data-page="${page}"${page === currentPage ? ' aria-current="page"' : ""}>${page}</button>`;
      }).join("") +
      `<button type="button" class="pagination-arrow" data-page="${currentPage + 1}" aria-label="Next page"${nextDisabled}>›</button>`;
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
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="13" width="7" height="7" rx="1"/><rect x="14" y="13" width="7" height="7" rx="1"/></svg><span>Grid</span>`;
      toggle.setAttribute("aria-label", "Switch to grid layout");
    } else {
      toggle.innerHTML =
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="14" height="16" rx="2"/><path d="M21 7v10"/></svg><span>Slides</span>`;
      toggle.setAttribute("aria-label", "Switch to slides layout");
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
    const grid = $("#grid");
    if (grid) grid.scrollLeft = 0;
    renderGrid();
    const productsSection = $("#products");
    if (productsSection && productsSection.getBoundingClientRect().top < 0) {
      productsSection.scrollIntoView({ behavior: "smooth" });
    }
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
    $("#featured").innerHTML = `<div class="feat-card reveal" data-id="${p.id}">
      <div class="feat-info">
        <span class="tag">FEATURED · ${p.tag}</span>
        <h2>${p.name}</h2>
        <p>${p.desc}</p>
        <div class="chips">${p.battery ? `<span class="bat inline" data-lvl="${batteryLevel(p.battery)}">${batteryIcon(p.battery)}<b>${p.battery}%</b></span>` : ""}<span class="cond-chip">${COND[p.condition]}${p.grade ? " · Grade " + p.grade : ""}</span>${chips}</div>
        ${p.storages.length > 1 ? `<div style="margin-top:.9rem">${storageSelectorHTML(p, sel.storageIdx)}</div>` : ""}
        <div style="margin-top:.85rem">${colorSelectorHTML(p, sel.colorIdx)}</div>
        <div class="feat-buy">
          <div class="feat-price-wrap">${priceHTML(sel)}</div>
          <button class="btn-pill add" data-id="${p.id}" ${out ? "disabled" : ""}>${out ? "Sold out" : "Add to cart"}</button>
          <button class="btn-pill btn-ghost details-btn" type="button" data-id="${p.id}">View details</button>
        </div>
      </div>
      <div class="feat-visual card-visual-f" style="--c:${sel.color.hex}">
        <div class="glow"></div>
        <div class="art${sel.color.image ? " has-photo" : ""}">${artOf({ ...p, image: sel.color.image })}</div>
      </div>
    </div>`;
  }

  /* ---------- بناء شريط صور الزوايا للون المختار ---------- */
  function buildThumbsHTML(p, colorObj) {
    const gallery = colorObj?.gallery || [];
    if (gallery.length <= 1) return "";
    return `<div class="pm-thumbs" role="tablist" aria-label="Device views">
      ${gallery
        .map(
          (src, idx) =>
            `<button type="button" class="pm-thumb${idx === 0 ? " active" : ""}" data-src="${src}" aria-label="Angle ${idx + 1}"><img src="${src}" alt="${p.name} view ${idx + 1}" /></button>`,
        )
        .join("")}
    </div>`;
  }

  /* ---------- نافذة تفاصيل الجهاز (Product Details Modal) ---------- */
  function openProductModal(id) {
    const p = byId(id);
    if (!p) return;
    openModalId = String(p.id);
    const out = p.isSold;
    const sel = getSelection(p);
    const c = sel.color;

    const specsHTML = [
      p.catLabel ? `<span class="pm-spec">${p.catLabel}</span>` : "",
      p.storages.length === 1
        ? `<span class="pm-spec">Storage: <b>${p.storages[0].label}</b></span>`
        : "",
      p.grade
        ? `<span class="pm-spec grade">Grade: <b>${p.grade}</b></span>`
        : "",
      `<span class="pm-spec">${out ? "Out of stock" : `In stock: <b>${p.stock}</b>`}</span>`,
      ...(p.specs || []).map((s) => `<span class="pm-spec">${s}</span>`),
    ]
      .filter(Boolean)
      .join("");

    const initialViewers = Math.floor(Math.random() * 11) + 14;
    const stockNote =
      p.stock === 1 ? " · <span>Only 1 unit available</span>" : " right now";
    const viewerHTML = !out
      ? `<div class="pm-viewers" aria-live="polite">
          <span class="v-dot" aria-hidden="true"></span>
          <span><strong id="pm-vcount">${initialViewers}</strong> <span id="pm-vlabel">${initialViewers === 1 ? "person" : "people"}</span> viewing this${stockNote}</span>
        </div>`
      : "";

    $("#pm-body").innerHTML = `
      <div class="pm-media">
        <div id="pm-stage" class="pm-stage${out ? " sold-out" : ""}" style="--c:${c.hex}">
          ${out ? '<div class="sold-veil" aria-hidden="true"></div>' : ""}
          <div class="glow"></div>
          <div id="pm-art" class="art${c.image ? " has-photo" : ""}">${artOf({ ...p, image: c.image })}</div>
        </div>
        <div id="pm-thumbs-wrap">${buildThumbsHTML(p, c)}</div>
      </div>

      <div class="pm-info" data-id="${p.id}">
        <div class="pm-top-badges">
          ${
            out
              ? `<span class="badge sold-tag" style="position:static">OUT OF STOCK</span>`
              : `<span class="badge cond-${p.condition}" style="position:static">${COND[p.condition].toUpperCase()}${p.grade ? ` · GRADE ${p.grade}` : ""}</span>`
          }
          ${p.battery ? `<span class="bat inline" data-lvl="${batteryLevel(p.battery)}">${batteryIcon(p.battery)}<b>Battery ${p.battery}%</b></span>` : ""}
        </div>

        ${p.tag ? `<small class="pm-tag">${p.tag}</small>` : ""}
        <h2 id="pm-title">${p.name}</h2>
        <p class="pm-desc">${p.desc || "Original device inspected and verified by QSS Group."}</p>

        <div class="pm-specs">${specsHTML}</div>

        ${
          p.storages.length > 1
            ? `<div class="pm-colors">
                <span class="pm-lbl">Storage</span>
                ${storageSelectorHTML(p, sel.storageIdx)}
              </div>`
            : ""
        }

        <div class="pm-colors">
          <span class="pm-lbl">Color</span>
          ${colorSelectorHTML(p, sel.colorIdx)}
        </div>

        ${viewerHTML}

        <div class="pm-foot">
          <div>
            <small class="pm-lbl">Price</small>
            <div id="pm-price-wrap">${priceHTML(sel)}</div>
          </div>
          <button class="btn-pill add" data-id="${p.id}" ${out ? "disabled" : ""}>
            ${out ? "Sold out" : "Add to cart"}
          </button>
        </div>
      </div>
    `;

    $("#product-modal").hidden = false;
    document.body.style.overflow = "hidden";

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
        if (labelEl) labelEl.textContent = vCount === 1 ? "person" : "people";
        modalViewerTimer = setTimeout(
          tickViewers,
          Math.floor(Math.random() * 5000) + 4000,
        );
      };
      modalViewerTimer = setTimeout(tickViewers, 4500);
    }
  }

  function closeProductModal() {
    if ($("#product-modal").hidden) return;
    clearTimeout(modalViewerTimer);
    $("#product-modal").hidden = true;
    openModalId = null;
    document.body.style.overflow = "";
  }

  $("#pm-close")?.addEventListener("click", closeProductModal);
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
    artBox.innerHTML = `<img src="${thumb.dataset.src}" alt="${p.name}" />`;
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
      selectedState.set(String(id), { ...prev, colorIdx: nextIdx });
      const chosenColor = p.colors[nextIdx];

      $$(`[data-id="${p.id}"]`).forEach((container) => {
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
          art.innerHTML = artOf({ ...p, image: chosenColor.image });
        }
      });

      if (openModalId === String(id)) {
        const pmStage = $("#pm-stage");
        if (pmStage) pmStage.style.setProperty("--c", chosenColor.hex);
        const pmArt = $("#pm-art");
        if (pmArt) {
          pmArt.className = `art${chosenColor.image ? " has-photo" : ""}`;
          pmArt.innerHTML = artOf({ ...p, image: chosenColor.image });
        }
        const thumbsWrap = $("#pm-thumbs-wrap");
        if (thumbsWrap) thumbsWrap.innerHTML = buildThumbsHTML(p, chosenColor);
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

      $$(`[data-id="${p.id}"]`).forEach((container) => {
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
    if (fullColor?.image)
      return `<img src="${fullColor.image}" alt="${p.name}" decoding="async" />`;
    return ART[p.type] || ART.phone;
  }

  function renderCart() {
    const box = $("#cart-items");
    if (!cart.length) {
      box.innerHTML = `<p class="cart-empty">Your cart is empty. Add a device to get started.</p>`;
    } else {
      box.innerHTML = cart
        .map((it, idx) => {
          const p = byId(it.id);
          const c = it.color || p.color;
          const unitPrice = it.price ?? p.price;
          const details = [
            c.name,
            it.storage,
            p.battery ? `Battery ${p.battery}%` : "",
          ]
            .filter(Boolean)
            .join(" · ");
          const maxReached = totalInCartForProduct(p.id) >= p.stock;
          return `<div class="cart-item" data-idx="${idx}" data-id="${p.id}">
            <div class="cart-thumb" style="--c:${c.hex}">${cartThumbHTML(p, c)}</div>
            <div>
              <div class="ci-name">${p.name}</div>
              <div class="ci-sub">${details}</div>
              <div class="ci-price">${money(unitPrice * it.qty)}</div>
            </div>
            <div class="ci-side">
              <div class="qty"><button data-act="dec" aria-label="Less">−</button><span>${it.qty}</span><button data-act="inc" aria-label="More" ${maxReached ? "disabled" : ""}>+</button></div>
              <button class="ci-remove" data-act="del">Remove</button>
            </div></div>`;
        })
        .join("");
    }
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

  function openCart(open) {
    cartEl.classList.toggle("open", open);
    overlay.classList.toggle("show", open);
    cartEl.setAttribute("aria-hidden", String(!open));
  }

  $("#cart-btn").addEventListener("click", () => openCart(true));
  $("#cart-close").addEventListener("click", () => openCart(false));
  overlay.addEventListener("click", () => openCart(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProductModal();
      openCart(false);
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
        toast(`Only ${p.stock} available in stock`);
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
    const condMap =
      typeof COND !== "undefined"
        ? COND
        : { new: "New", used: "Used", open: "Open box" };

    const lines = ["السلام عليكم، حابب أطلب الأجهزة دي من المتجر:", ""];

    cart.forEach((it, idx) => {
      const p = byId(it.id);
      if (!p) return;

      const name = decodeEntities(p.name);
      const colorName = decodeEntities(it.color?.name || p.color?.name || "");
      const storage = decodeEntities(it.storage || "");
      const unitPrice = it.price ?? p.price;
      const lineTotal = unitPrice * it.qty;
      const isTaxIncl = p ? p.taxIncluded : it.taxIncluded;
      const taxLabel = isTaxIncl ? "شامل الضريبة" : "غير شامل الضريبة";

      const condParts = [condMap[p.condition] || "New"];
      if (p.condition !== "new") {
        if (p.grade) condParts.push(`Grade ${decodeEntities(p.grade)}`);
        if (p.battery) condParts.push(`Battery ${p.battery}%`);
      }

      lines.push(`*${idx + 1}. ${name}*`);
      if (colorName) lines.push(`• اللون: ${colorName}`);
      if (storage) lines.push(`• المساحة: ${storage}`);
      lines.push(`• الحالة: ${condParts.join(" · ")}`);
      lines.push(
        it.qty > 1
          ? `• الكمية: ${it.qty} (${money(unitPrice)} للقطعة) — السعر: ${money(lineTotal)} (${taxLabel})`
          : `• الكمية: 1 — السعر: ${money(lineTotal)} (${taxLabel})`,
      );
      lines.push("");
    });

    const total = cart.reduce(
      (s, it) => s + (it.price ?? byId(it.id)?.price ?? 0) * it.qty,
      0,
    );

    lines.push("——————————");
    lines.push(`*الإجمالي: ${money(total)}*`);

    return lines.join("\n");
  }

  $("#checkout")?.addEventListener("click", () => {
    if (!cart.length) return;
    const phone = String(WHATSAPP_NUMBER || "").replace(/\D/g, "");
    if (!phone) {
      toast("WhatsApp number is not configured yet.");
      return;
    }
    const text = buildWhatsAppOrderMessage();
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) window.location.href = url;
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
      toast(`Only ${prod.stock} available in stock`);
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
      `${prod.name.replace(/&amp;/g, "&")}${pickedSummary ? ` (${pickedSummary})` : ""} added to cart`,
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
      media = {};
    try {
      [cats, prods, media] = await Promise.all([
        store.getCategories(),
        store.getProducts(),
        store.getModelMedia(),
      ]);
    } catch (e) {
      console.error("Could not load storefront data.", e);
      const errorState = $("#store-load-error");
      if (errorState) errorState.hidden = false;
      return;
    }
    const errorState = $("#store-load-error");
    if (errorState) errorState.hidden = true;
    MODEL_MEDIA = media || {};
    const labels = Object.fromEntries(cats.map((c) => [c.id, c.label]));
    PRODUCTS = prods.map((p) => normalize(p, labels, MODEL_MEDIA));
    const used = new Set(PRODUCTS.map((p) => p.cat));
    CATEGORIES = [
      { id: "all", label: "All" },
      ...cats
        .filter((c) => c.visible !== false && used.has(c.id))
        .map((c) => ({ id: c.id, label: esc(c.label) })),
    ];
    applyLayoutMode();
    cleanCart();
    renderPills();
    renderFeatured();
    renderGrid();
    renderCart();
    observeReveal();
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
  startLiveCounter();
  applyLayoutMode();
  $("#store-load-retry")?.addEventListener("click", () => {
    const errorState = $("#store-load-error");
    if (errorState) errorState.hidden = true;
    init();
  });
  init();
})();
