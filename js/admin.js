/* =========================================================
   لوحة التحكم — admin.js (مربوطة بـ Supabase + صلاحيات Admin / Editor)
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (n) => new Intl.NumberFormat("en-US").format(n) + " " + CURRENCY;
const safeImg = (url) => store.safeImageUrl(url);

const TYPE_BY_CAT = {
  iphone: "phone",
  ipad: "tablet",
  watch: "watch",
  audio: "buds",
  acc: "charger",
  mac: "laptop",
};
const STORAGES = ["32GB", "64GB", "128GB", "256GB", "512GB", "1TB", "2TB"];
const GRADES = ["M"];
const CONDITIONS = [
  { id: "new", label: "New" },
  { id: "used", label: "Used" },
  { id: "open", label: "Open box" },
];
const COND_LABEL = { new: "New", used: "Used", open: "Open box" };
const fmtStorage = (s) =>
  String(s || "")
    .replace(/(\d)(GB|TB)/i, "$1 $2")
    .toUpperCase();

/* ---------- استخراج الألوان وحالة الضريبة المحفوظة للمنتج ---------- */
function extractProductColors(p) {
  return QSSFormat.extractProductColors(p);
}

function extractTaxIncluded(p) {
  return QSSFormat.extractTaxIncluded(p);
}

/* ---------- تحليل وتجميع المساحات وأسعارها ---------- */
function parseStorageList(rawStr, fallbackPrice = "", fallbackOldPrice = "") {
  return QSSFormat.parseAdminStorageList(
    rawStr,
    fallbackPrice,
    fallbackOldPrice,
  );
}

function serializeStorageList(list) {
  return QSSFormat.serializeAdminStorageList(list);
}

/* ---------- الحالة والصلاحيات ---------- */
let user = null;
let products = [];
let cats = [];
let modelMedia = {};
let filterCat = "all";
let adminSubGen = "all";
const categoryModelCache = new Map();
let editingId = null;
let typeTouched = false;
const form = {
  cat: "",
  model: "",
  color: { name: "Silver", hex: "#e3e4e6" },
  colors: [{ name: "Silver", hex: "#e3e4e6" }],
  condition: "new",
  grade: "",
  storages: [],
};

const hasAdminPermissions = () =>
  user?.role === "admin";
const canDeleteProducts = () =>
  ["admin", "editor"].includes(user?.role);
const can = {
  delete: canDeleteProducts,
  categories: hasAdminPermissions,
  media: hasAdminPermissions,
};

let currentAdminView = "products";
const ADMIN_VIEWS = ["products", "models", "categories", "settings"];

function activateAdminView(view) {
  const allowedView =
    view === "models" && !can.media()
      ? "products"
      : (view === "categories" || view === "settings") && !can.categories()
        ? "products"
        : ADMIN_VIEWS.includes(view)
          ? view
          : "products";
  currentAdminView = allowedView;
  $$(".tab").forEach((tab) =>
    tab.classList.toggle("active", tab.dataset.tab === allowedView),
  );
  ADMIN_VIEWS.forEach((tab) => {
    const section = $(`#tab-${tab}`);
    if (section) section.hidden = tab !== allowedView;
  });
}

function resetAdminHistory() {
  const baseState = {
    qssAdmin: true,
    view: "products",
    modal: null,
    base: true,
  };
  history.replaceState(baseState, "");
  history.pushState({ ...baseState, base: false, guard: true }, "");
}

function pushAdminHistoryState(view, modal = null) {
  if (history.state?.qssAdmin && history.state.view === view &&
      history.state.modal === modal) {
    return;
  }
  history.pushState({ qssAdmin: true, view, modal }, "");
}

function restoreAdminHistoryState(state) {
  activateAdminView(state.view);
  let modal = state.modal;
  if (modal === "picker" && !pickerState) {
    modal = "product";
    history.replaceState({ ...state, modal }, "");
  }
  const productModalOpen = modal === "product" || modal === "picker";
  $("#modal").hidden = !productModalOpen;
  $("#picker").hidden = modal !== "picker";
  document.body.style.overflow = productModalOpen ? "hidden" : "";
  if (modal === "picker") drawPicker();
}

window.addEventListener("popstate", (event) => {
  if (event.state?.qssAdmin) {
    restoreAdminHistoryState(event.state);
    if (event.state.base) {
      history.pushState(
        {
          qssAdmin: true,
          view: currentAdminView,
          modal: null,
          guard: true,
        },
        "",
      );
    }
    return;
  }

  restoreAdminHistoryState({
    qssAdmin: true,
    view: currentAdminView,
    modal: null,
  });
  history.pushState(
    {
      qssAdmin: true,
      view: currentAdminView,
      modal: null,
      guard: true,
    },
    "",
  );
});

resetAdminHistory();

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, isErr) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "toast" + (isErr ? " err" : "");
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2800);
}

/* ---------- إلغاء Featured عن أي منتج آخر قبل تفعيل الجديد ---------- */
async function clearOtherFeatured(keepId) {
  const others = products.filter(
    (x) => x.featured && String(x.id) !== String(keepId),
  );
  for (const item of others) {
    await store.saveProduct({ ...item, featured: false });
  }
  return others.map((x) => x.name);
}

/* ---------- استخراج ألوان الموديل (من DB أو من APPLE_MODELS) ---------- */
function getModelColors(modelName, catId) {
  if (modelName && modelMedia[modelName]?.colors?.length) {
    return modelMedia[modelName].colors;
  }
  const catList = APPLE_MODELS[catId] || Object.values(APPLE_MODELS).flat();
  const found = catList.find(
    (m) => m.name.toLowerCase() === String(modelName || "").toLowerCase(),
  );
  if (found) {
    return found.colors.map((c) => ({ name: c.name, hex: c.hex, images: [] }));
  }
  return [{ name: "Silver", hex: "#e3e4e6", images: [] }];
}

function resolveProductThumb(p) {
  const c = extractProductColors(p)[0];
  if (p.model && c && modelMedia[p.model]?.colors) {
    const mColor = modelMedia[p.model].colors.find(
      (x) => x.name.toLowerCase() === c.name.toLowerCase(),
    );
    if (mColor?.images?.length) return safeImg(mColor.images[0]);
  }
  return safeImg(p.image);
}

/* ---------- تسجيل الدخول ---------- */
function setPasswordVisibility(isVisible) {
  const passwordInput = $("#l-pass");
  const toggleButton = $("#toggle-password");
  passwordInput.type = isVisible ? "text" : "password";
  toggleButton.setAttribute(
    "aria-label",
    isVisible ? "Hide password" : "Show password",
  );
  toggleButton.setAttribute("aria-pressed", String(isVisible));
  $(".password-eye", toggleButton).hidden = isVisible;
  $(".password-eye-off", toggleButton).hidden = !isVisible;
}

function resetPasswordVisibility() {
  setPasswordVisibility(false);
}

function showLogin() {
  $("#app").hidden = true;
  $("#login").hidden = false;
  resetPasswordVisibility();
  $("#modal").hidden = true;
  $("#picker").hidden = true;
  pickerState = null;
  document.body.style.overflow = "";
}

async function showApp() {
  if (!["admin", "editor"].includes(user?.role)) {
    user = null;
    resetAdminHistory();
    showLogin();
    return;
  }

  $("#login").hidden = true;
  $("#app").hidden = false;
  $("#who-email").textContent = user.email;
  $("#who-role").textContent = user.role;

  const modelsTabBtn = $('[data-tab="models"]');
  const catsTabBtn = $('[data-tab="categories"]');
  const settingsTabBtn = $('[data-tab="settings"]');
  if (modelsTabBtn) modelsTabBtn.hidden = !can.media();
  if (catsTabBtn) catsTabBtn.hidden = !can.categories();
  if (settingsTabBtn) settingsTabBtn.hidden = !can.categories();

  activateAdminView("products");
  await refresh();
  if (can.categories()) await loadStoreSettings();
}

$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("#login-err");
  const btn = $("#login-btn");
  err.hidden = true;
  btn.disabled = true;
  btn.textContent = "Signing in…";
  try {
    const authUser = await store.login(
      $("#l-email").value.trim(),
      $("#l-pass").value,
    );
    const role = await store.getRole();
    if (!["admin", "editor"].includes(role)) {
      user = null;
      try {
        await store.logout();
      } catch (logoutError) {
        console.warn(
          "Could not clear the unauthorized Admin session.",
          logoutError,
        );
      }
      resetAdminHistory();
      showLogin();
      err.textContent = "This account does not have Admin or Editor access.";
      err.hidden = false;
      return;
    }
    user = { email: authUser.email, role };
    $("#l-pass").value = "";
    resetPasswordVisibility();
    await showApp();
  } catch (ex) {
    err.textContent = ex.message || "Invalid email or password.";
    err.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Sign in";
  }
});

$("#toggle-password").addEventListener("click", () => {
  setPasswordVisibility($("#l-pass").type === "password");
});

$("#login-form").addEventListener("reset", resetPasswordVisibility);

$("#logout").addEventListener("click", async () => {
  try {
    await store.logout();
    handleSignedOut();
  } catch (ex) {
    toast(ex.message || "Sign out failed", true);
  }
});

function handleSignedOut() {
  if ($("#app").hidden) return;
  user = null;
  resetAdminHistory();
  showLogin();
}

store.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT" || session === null) handleSignedOut();
});

async function refresh() {
  try {
    [products, cats, modelMedia] = await Promise.all([
      store.getProducts(),
      store.getCategories(),
      store.getModelMedia(),
    ]);
  } catch (ex) {
    toast(ex.message || "Failed to load store data", true);
    return;
  }
  if (filterCat !== "all" && !cats.some((c) => c.id === filterCat))
    filterCat = "all";
  renderFilter();
  renderProducts();
  if (can.media()) renderModelsLibrary();
  if (can.categories()) renderCategories();
}

$$(".tab").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.dataset.tab === "models" && !can.media()) return;
    if (b.dataset.tab === "categories" && !can.categories()) return;
    if (b.dataset.tab === "settings" && !can.categories()) return;
    if (currentAdminView === b.dataset.tab) return;
    activateAdminView(b.dataset.tab);
    pushAdminHistoryState(currentAdminView);
  }),
);

async function loadStoreSettings() {
  const settings = await store.getStoreSettings();
  $("#store-whatsapp").value = settings.whatsapp;
  $("#owner-whatsapp").value = settings.ownerWhatsapp;
}

$("#store-settings-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!can.categories()) return;
  const error = $("#store-settings-error");
  const saveButton = $("#save-store-settings");
  error.hidden = true;
  saveButton.disabled = true;
  try {
    const settings = await store.saveStoreSettings({
      whatsapp: $("#store-whatsapp").value,
      ownerWhatsapp: $("#owner-whatsapp").value,
    });
    toast(
      settings.savedLocally
        ? "Could not save to Supabase; settings were saved locally."
        : "Store settings saved.",
    );
  } catch (exception) {
    error.textContent = exception.message || "Could not save store settings.";
    error.hidden = false;
  } finally {
    saveButton.disabled = false;
  }
});

/* ---------- Chips ---------- */
function renderChips(box, options, value, onPick, { toggle = false } = {}) {
  const isSelected = (id) =>
    Array.isArray(value) ? value.includes(id) : id === value;
  box.innerHTML = options
    .map(
      (o) =>
        `<button type="button" class="chip" role="radio" data-v="${esc(o.id)}" aria-pressed="${isSelected(o.id)}">${
          o.hex ? `<span class="cdot" style="--sw:${esc(o.hex)}"></span>` : ""
        }${esc(o.label)}${o.count != null ? `<small>${o.count}</small>` : ""}</button>`,
    )
    .join("");
  box.onclick = (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    const v = b.dataset.v;
    onPick(toggle && !Array.isArray(value) && v === value ? "" : v);
  };
}

/* ---------- Picker ---------- */
let pickerState = null;
function openPicker({ title, options, value, allowCustom, onPick }) {
  pickerState = { options, value, allowCustom, onPick };
  $("#picker-title").textContent = title;
  $("#picker-search").value = "";
  $("#picker").hidden = false;
  pushAdminHistoryState(currentAdminView, "picker");
  drawPicker();
  setTimeout(() => $("#picker-search").focus(), 60);
}
function closePicker() {
  $("#picker").hidden = true;
  if (history.state?.qssAdmin && history.state.modal === "picker") {
    history.back();
  } else {
    pickerState = null;
  }
}
function drawPicker() {
  if (!pickerState) return;
  const q = $("#picker-search").value.trim();
  const ql = q.toLowerCase();
  const list = pickerState.options.filter((o) => o.toLowerCase().includes(ql));
  let html = "";
  if (
    pickerState.allowCustom &&
    q &&
    !pickerState.options.some((o) => o.toLowerCase() === ql)
  ) {
    html += `<button type="button" class="picker-opt custom" role="option" data-v="${esc(q)}">Use “${esc(q)}”</button>`;
  }
  html += list
    .map(
      (o) =>
        `<button type="button" class="picker-opt" role="option" aria-selected="${o === pickerState.value}" data-v="${esc(o)}">${esc(o)}</button>`,
    )
    .join("");
  $("#picker-list").innerHTML =
    html || `<p class="picker-empty">No matches.</p>`;
}
$("#picker-search").addEventListener("input", drawPicker);
$("#picker-list").addEventListener("click", (e) => {
  const b = e.target.closest(".picker-opt");
  if (!b || !pickerState) return;
  const fn = pickerState.onPick;
  const v = b.dataset.v;
  closePicker();
  fn(v);
});
$("#picker-close").addEventListener("click", closePicker);
$("#picker").addEventListener(
  "mousedown",
  (e) => e.target === $("#picker") && closePicker(),
);

/* ---------- جدول المنتجات ---------- */
const catLabel = (id) => cats.find((c) => c.id === id)?.label || "—";
const levelOf = (n) => (n >= 85 ? "good" : n >= 70 ? "mid" : "low");

function batteryPillHTML(n) {
  return `<span class="bat" data-lvl="${levelOf(n)}">${batteryIcon(n)}<b>${n}%</b></span>`;
}

function renderFilter() {
  const opts = [
    { id: "all", label: "All", count: products.length },
    ...cats.map((c) => ({
      id: c.id,
      label: c.label,
      count: products.filter((p) => p.cat === c.id).length,
    })),
  ];
  renderChips($("#filter-pills"), opts, filterCat, (v) => {
    filterCat = v || "all";
    adminSubGen = "all";
    renderFilter();
    renderProducts();
  });

  const generationFilter = $("#admin-generation-filter");
  if (filterCat === "all") {
    adminSubGen = "all";
    generationFilter.hidden = true;
    generationFilter.innerHTML = "";
    return;
  }

  const categoryProducts = products.filter((p) => p.cat === filterCat);
  const groups = new Map();
  categoryProducts.forEach((product) => {
    const group = QSSFormat.getProductGenerationGroup(product);
    if (!group) return;
    const existing = groups.get(group.key);
    if (existing) existing.count += 1;
    else groups.set(group.key, { ...group, count: 1 });
  });

  if (!groups.size) {
    adminSubGen = "all";
    generationFilter.hidden = true;
    generationFilter.innerHTML = "";
    return;
  }

  if (!groups.has(adminSubGen)) adminSubGen = "all";
  const category = catLabel(filterCat);
  const pluralCategory =
    category === "Watch"
      ? "Watches"
      : category.endsWith("s")
        ? category
        : `${category}s`;
  const sortedGroups = [...groups.values()].sort(
    (a, b) =>
      b.gen - a.gen || QSSFormat.compareModelNames(a.label, b.label),
  );
  generationFilter.innerHTML =
    `<select id="admin-sub-generation" aria-label="Filter by model generation">` +
    `<option value="all"${adminSubGen === "all" ? " selected" : ""}>All ${esc(pluralCategory)} (${categoryProducts.length})</option>` +
    sortedGroups
      .map(
        (group) =>
          `<option value="${esc(group.key)}"${adminSubGen === group.key ? " selected" : ""}>${esc(group.label)} (${group.count})</option>`,
      )
      .join("") +
    `</select>`;
  generationFilter.hidden = false;
}

$("#admin-generation-filter").addEventListener("change", (e) => {
  if (e.target.id !== "admin-sub-generation") return;
  adminSubGen = e.target.value || "all";
  renderProducts();
});

function renderProducts() {
  const q = $("#search").value.trim().toLowerCase();
  const list = products.filter((p) => {
    const pColors = extractProductColors(p);
    const generation =
      adminSubGen === "all"
        ? null
        : QSSFormat.getProductGenerationGroup(p);
    return (
      (filterCat === "all" || p.cat === filterCat) &&
      (adminSubGen === "all" || generation?.key === adminSubGen) &&
      (!q ||
        [
          p.name,
          p.tag,
          p.model,
          p.storage,
          p.grade,
          ...pColors.map((c) => c.name),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q))
    );
  }).sort(QSSFormat.compareProductsByModelRank);
  $("#products-body").innerHTML = list
    .map((p) => {
      const pColors = extractProductColors(p);
      const c = pColors[0];
      const thumbImg = resolveProductThumb(p);
      const cond =
        p.condition || (/used/i.test(p.badge || "") ? "used" : "new");
      const bat = Number(p.battery) > 0 ? Number(p.battery) : null;
      const gradeTag = cond !== "new" && p.grade ? ` · ${esc(p.grade)}` : "";
      const colorsHTML = pColors
        .map(
          (col) =>
            `<span><span class="cdot" style="--sw:${esc(col.hex)};width:10px;height:10px;display:inline-block;vertical-align:middle;margin-right:4px"></span>${esc(col.name)}</span>`,
        )
        .join(" ");

      const parsedStorages = parseStorageList(p.storage, p.price, p.oldPrice);
      const storagesText = parsedStorages
        .map((st) =>
          parsedStorages.length > 1 && st.price !== ""
            ? `${fmtStorage(st.id)} (${new Intl.NumberFormat("en-US").format(Number(st.price))})`
            : fmtStorage(st.id),
        )
        .join(" · ");
      const taxIncluded = cond === "used" || extractTaxIncluded(p);

      return `<tr data-id="${esc(p.id)}">
        <td><div class="thumb" style="--c:${esc(c.hex)}">${artOf({ ...p, image: thumbImg })}</div></td>
        <td><strong>${esc(p.name)}</strong>
          <div class="meta-line">
            <span class="cond ${cond}">${COND_LABEL[cond] || "New"}${gradeTag}</span>
            ${colorsHTML}
            ${storagesText ? `<span>${esc(storagesText)}</span>` : ""}
            ${bat ? batteryPillHTML(bat) : ""}
          </div>
        </td>
        <td>${esc(catLabel(p.cat))}</td>
        <td>
          ${parsedStorages.length > 1 ? `<small style="opacity:.7">From </small>` : ""}${money(Number(p.price) || 0)}
          ${Number(p.oldPrice) > Number(p.price) ? `<small style="text-decoration:line-through;opacity:.7">${money(Number(p.oldPrice))}</small>` : ""}
          ${taxIncluded === false ? '<small style="display:block;opacity:.65;font-size:.75rem">Excl. tax</small>' : ""}
        </td>      
        <td>${p.visible !== false && p.stock > 0 ? p.stock : '<span class="sold">Sold out</span>'}</td>
        <td><label class="switch"><input type="checkbox" data-act="vis" ${p.visible !== false ? "checked" : ""} /><span></span></label></td>
        <td><button class="star ${p.featured ? "on" : ""}" data-act="star" aria-label="Toggle featured" title="Featured">★</button></td>
        <td><div class="row-actions">
          <button class="btn ghost" data-act="dup" title="Clone this device to add another unit fast">Duplicate</button>
          <button class="btn ghost" data-act="edit">Edit</button>
          ${can.delete() ? '<button class="btn ghost danger" data-act="del">Delete</button>' : ""}
        </div></td></tr>`;
    })
    .join("");
  $("#products-empty").hidden = list.length > 0;
}
$("#search").addEventListener("input", renderProducts);

$("#products-body").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const id = btn.closest("tr").dataset.id;
  const p = products.find((x) => x.id === id);
  const act = btn.dataset.act;
  try {
    if (act === "edit") return openModal(p, false);
    if (act === "dup") return openModal(p, true);
    if (act === "star") {
      const nextFeat = !p.featured;
      let switchedFrom = [];
      if (nextFeat) {
        switchedFrom = await clearOtherFeatured(p.id);
      }
      await store.saveProduct({ ...p, featured: nextFeat });
      toast(
        nextFeat
          ? switchedFrom.length
            ? `Set as featured (switched from ${switchedFrom.join(", ")})`
            : "Set as featured"
          : "Removed from featured",
      );
    }
    if (act === "del") {
      if (!can.delete()) return;
      if (
        !confirm(
          `Delete "${p.name}"? Model photos will stay saved in the library.`,
        )
      )
        return;
      await store.deleteProduct(id);
      toast("Product deleted");
    }
    if (act === "vis") {
      const nextVis = btn.checked;
      const nextStock = nextVis && Number(p.stock) <= 0 ? 1 : p.stock;
      await store.saveProduct({ ...p, visible: nextVis, stock: nextStock });
      toast(
        nextVis ? "Device marked as available" : "Device marked as Sold Out",
      );
    }
    await refresh();
  } catch (ex) {
    toast(ex.message, true);
    await refresh();
  }
});

/* ---------- تبويب مكتبة الموديلات والألوان (Admin فقط) ---------- */
let libUploadTarget = null;
let libAutoRemoveBg = true;

function renderModelsLibrary() {
  const box = $("#models-lib-list");
  if (!box || !can.media()) return;
  const q = ($("#model-lib-search")?.value || "").trim().toLowerCase();

  const allNames = new Set(Object.keys(modelMedia));
  Object.values(APPLE_MODELS)
    .flat()
    .forEach((m) => allNames.add(m.name));

  const filtered = [...allNames].filter(
    (name) => !q || name.toLowerCase().includes(q),
  );

  const toggleBar = `<div style="grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem;margin-bottom:.25rem">
    <label class="chk" style="cursor:pointer">
      <input type="checkbox" id="lib-autofit" ${libAutoRemoveBg ? "checked" : ""} />
      <span>Auto-remove plain background on upload</span>
    </label>
  </div>`;

  box.innerHTML =
    toggleBar +
    filtered
      .map((modelName) => {
        const colors = getModelColors(modelName);
        const activeUnits = products.filter(
          (p) => p.model === modelName,
        ).length;
        return `<div class="mcard" data-model="${esc(modelName)}">
          <div class="mcard-head">
            <h3>${esc(modelName)}</h3>
            <span class="muted small">${activeUnits} in store</span>
          </div>
          <div class="mcolor-list">
            ${colors
              .map(
                (c) => `<div class="mcolor-row" data-color="${esc(c.name)}">
                  <div class="mcolor-top">
                    <span class="mcolor-name"><span class="cdot" style="--sw:${esc(c.hex)}"></span>${esc(c.name)}</span>
                    <div style="display:flex;align-items:center;gap:.4rem">
                      <button type="button" class="btn ghost small" data-lib-upload="${esc(c.name)}" ${(c.images?.length || 0) >= 3 ? "disabled" : ""}>+ Photo (${c.images?.length || 0}/3)</button>
                      ${colors.length > 1 ? `<button type="button" class="btn ghost danger small" data-lib-del-color="${esc(c.name)}" title="Delete this color">✕</button>` : ""}
                    </div>
                  </div>
                  ${
                    c.images?.length
                      ? `<div class="real-grid">${c.images
                          .map(
                            (src, idx) => `<div class="real-item">
                              <img src="${esc(safeImg(src))}" alt="" />
                              <button type="button" data-lib-del="${idx}" data-lib-color="${esc(c.name)}" aria-label="Remove">✕</button>
                            </div>`,
                          )
                          .join("")}</div>`
                      : ""
                  }
                </div>`,
              )
              .join("")}
          </div>
        </div>`;
      })
      .join("");
}

$("#model-lib-search")?.addEventListener("input", renderModelsLibrary);

$("#models-lib-list")?.addEventListener("change", (e) => {
  if (e.target.id === "lib-autofit") {
    libAutoRemoveBg = e.target.checked;
  }
});

const libFileInput = document.createElement("input");
libFileInput.type = "file";
libFileInput.accept = "image/*";
libFileInput.multiple = true;
libFileInput.hidden = true;
document.body.appendChild(libFileInput);

$("#models-lib-list")?.addEventListener("click", async (e) => {
  if (!can.media()) return;
  const card = e.target.closest(".mcard");
  if (!card) return;
  const modelName = card.dataset.model;

  const upBtn = e.target.closest("[data-lib-upload]");
  if (upBtn) {
    libUploadTarget = { modelName, colorName: upBtn.dataset.libUpload };
    libFileInput.click();
    return;
  }

  const delColorBtn = e.target.closest("[data-lib-del-color]");
  if (delColorBtn) {
    const colorName = delColorBtn.dataset.libDelColor;
    const colors = getModelColors(modelName);
    if (colors.length <= 1) {
      return toast("At least one color must remain for this model", true);
    }
    if (!confirm(`Remove "${colorName}" from ${modelName}?`)) return;
    const nextColors = colors.filter(
      (c) => c.name.toLowerCase() !== colorName.toLowerCase(),
    );
    try {
      await store.saveModelMedia(modelName, nextColors);
      toast(`Removed ${colorName} from ${modelName}`);
      await refresh();
    } catch (ex) {
      toast(ex.message, true);
    }
    return;
  }

  const delBtn = e.target.closest("[data-lib-del]");
  if (delBtn) {
    const colorName = delBtn.dataset.libColor;
    const idx = Number(delBtn.dataset.libDel);
    const colors = getModelColors(modelName);
    const target = colors.find((c) => c.name === colorName);
    if (target) {
      target.images.splice(idx, 1);
      await store.saveModelMedia(modelName, colors);
      toast("Photo removed from model");
      await refresh();
    }
  }
});

libFileInput.addEventListener("change", async (e) => {
  if (!can.media()) return;
  const files = [...(e.target.files || [])];
  if (!files.length || !libUploadTarget) return;
  const { modelName, colorName } = libUploadTarget;
  const colors = getModelColors(modelName);
  const target = colors.find((c) => c.name === colorName);
  if (target) {
    const slots = Math.max(0, 3 - (target.images?.length || 0));
    toast("Uploading photos to cloud…");
    try {
      for (const file of files.slice(0, slots)) {
        const url = await uploadProcessedImage(file, libAutoRemoveBg, "models");
        target.images = target.images || [];
        target.images.push(url);
      }
      await store.saveModelMedia(modelName, colors);
      toast(`Saved photos for ${modelName} (${colorName})`);
      await refresh();
    } catch (ex) {
      toast(ex.message, true);
    }
  }
  e.target.value = "";
  libUploadTarget = null;
});

/* ---------- نموذج إضافة / تعديل منتج ---------- */
function ensureTaxCheckbox() {
  let cb = $("#f-tax-included");
  if (!cb) {
    const featInput = $("#f-featured");
    if (!featInput) return null;
    const featLabel = featInput.closest("label") || featInput.parentElement;
    if (!featLabel) return null;
    const label = document.createElement("label");
    label.className = featLabel.className || "check";
    label.style.cursor = "pointer";
    label.innerHTML = `<input type="checkbox" id="f-tax-included" /><span>Price includes tax (شامل الضريبة)</span>`;
    featLabel.after(label);
    cb = $("#f-tax-included");
  }
  if (!$("#f-tax-note")) {
    const note = document.createElement("small");
    note.id = "f-tax-note";
    note.className = "tax-lock-note";
    note.textContent = "Used devices are automatically tax-included";
    note.hidden = true;
    cb.closest("label").after(note);
  }
  return cb;
}

function updateTaxControl() {
  const taxCb = ensureTaxCheckbox();
  if (!taxCb) return;
  const isUsed = form.condition === "used";
  if (isUsed) taxCb.checked = true;
  taxCb.disabled = isUsed;
  $("#f-tax-note").hidden = !isUsed;
}

function updateModelField() {
  const list = APPLE_MODELS[form.cat] || [];
  $("#model-field").hidden = !form.cat;
  $("#model-text").textContent =
    form.model || (list.length ? "Choose model…" : "Enter or pick model…");
  $("#model-text").classList.toggle("muted", !form.model);
  updateCategoryModelSaveControl();
}

function updateBatteryAndGrade() {
  const show = form.condition !== "new";
  $("#battery-field").hidden = !show;
  $("#grade-field").hidden = !show;
  if (!show) form.grade = "";
  updateTaxControl();
  const n = Number($("#f-battery").value);
  $("#battery-preview").innerHTML =
    n > 0 && n <= 100 ? batteryPillHTML(Math.round(n)) : "";
}

function toggleMainPriceFields(show, hideOldPrice = !show) {
  const priceInp = $("#f-price");
  const oldInp = $("#f-old-price");
  if (!priceInp) return;
  priceInp.required = show;
  const priceField = priceInp.closest(".field") || priceInp.parentElement;
  const oldField = oldInp?.closest(".field") || oldInp?.parentElement;
  if (priceField) priceField.hidden = !show;
  if (oldField) oldField.hidden = hideOldPrice;

  const row = priceField?.parentElement;
  if (row && row !== $("#product-form") && !row.matches("form, fieldset")) {
    row.hidden = Boolean(priceField?.hidden && oldField?.hidden);
  }
}

function updateMainPriceVisibility() {
  const hasStoragePrices = form.cat !== "acc" && form.storages.length > 0;
  const hasAccessoryColorPrices =
    form.cat === "acc" && form.colors.length >= 1;
  toggleMainPriceFields(
    !hasStoragePrices && !hasAccessoryColorPrices,
    hasStoragePrices || hasAccessoryColorPrices,
  );
}

function syncMainPriceFromStorages() {
  if (!form.storages.length) return;
  const valid = form.storages
    .filter((s) => s.price !== "" && Number(s.price) >= 0)
    .sort((a, b) => Number(a.price) - Number(b.price));
  if (!valid.length) return;
  $("#f-price").value = valid[0].price;
  $("#f-old-price").value =
    valid[0].oldPrice !== "" &&
    Number(valid[0].oldPrice) > Number(valid[0].price)
      ? valid[0].oldPrice
      : "";
}

function renderStoragePrices() {
  const chipsBox = $("#c-storage");
  if (!chipsBox) return;
  const storageField = $("#storage-field");
  let box = $("#storage-prices-box");
  if (form.cat === "acc") {
    storageField.hidden = true;
    chipsBox.innerHTML = "";
    if (box) {
      box.hidden = true;
      box.innerHTML = "";
    }
    updateMainPriceVisibility();
    return;
  }
  storageField.hidden = false;
  if (!box) {
    box = document.createElement("div");
    box.id = "storage-prices-box";
    box.style.cssText =
      "display:flex;flex-direction:column;gap:.5rem;margin-top:.75rem";
    chipsBox.after(box);
  }

  const hasStorages = form.storages.length > 0;
  updateMainPriceVisibility();

  if (!hasStorages) {
    box.hidden = true;
    box.innerHTML = "";
    return;
  }

  box.hidden = false;
  box.innerHTML =
    `<small class="muted" style="display:block;margin-bottom:.1rem">Enter price for each selected storage:</small>` +
    form.storages
      .map(
        (
          st,
          idx,
        ) => `<div data-st-row="${idx}" style="display:grid;grid-template-columns:82px 1fr 1fr auto;gap:.45rem;align-items:center">
          <span class="chip" aria-pressed="true" style="justify-content:center;cursor:default">${esc(fmtStorage(st.id))}</span>
          <input type="number" min="0" step="any" data-st-idx="${idx}" data-st-field="price" value="${esc(st.price)}" placeholder="Price *" aria-label="Price for ${esc(st.id)}" />
          <input type="number" min="0" step="any" data-st-idx="${idx}" data-st-field="oldPrice" value="${esc(st.oldPrice)}" placeholder="Instead of" aria-label="Instead of price for ${esc(st.id)}" />
          <button type="button" class="btn ghost danger small" data-st-del="${idx}" title="Remove ${esc(st.id)}">✕</button>
        </div>`,
      )
      .join("");

  box.oninput = (e) => {
    const inp = e.target.closest("[data-st-idx]");
    if (!inp) return;
    const idx = Number(inp.dataset.stIdx);
    const field = inp.dataset.stField;
    if (!form.storages[idx]) return;
    form.storages[idx][field] = inp.value;
    syncMainPriceFromStorages();
  };

  box.onclick = (e) => {
    const del = e.target.closest("[data-st-del]");
    if (!del) return;
    const idx = Number(del.dataset.stDel);
    form.storages.splice(idx, 1);
    syncMainPriceFromStorages();
    drawFormChips();
  };
}

function renderModelColorsAndPhotos() {
  const isAdmin = can.media();
  const modelKey = form.model || $("#f-name").value.trim();
  const colors = [...getModelColors(modelKey, form.cat)];
  form.colors.forEach((selectedColor) => {
    if (
      !colors.some(
        (color) =>
          color.name.toLowerCase() === selectedColor.name.toLowerCase(),
      )
    ) {
      colors.push({
        ...selectedColor,
        images: selectedColor.image ? [selectedColor.image] : [],
      });
    }
  });

  form.colors = form.colors.filter((fc) =>
    colors.some((c) => c.name.toLowerCase() === fc.name.toLowerCase()),
  );
  if (!form.colors.length && form.cat !== "acc") {
    form.colors = [{ name: colors[0].name, hex: colors[0].hex }];
  }
  if (!form.colors.length && colors[0]) {
    form.color = { ...colors[0] };
  } else if (
    form.colors.length &&
    !form.colors.some(
      (c) => c.name.toLowerCase() === form.color.name.toLowerCase(),
    )
  ) {
    form.color = { ...form.colors[0] };
  }

  $("#add-model-color-btn").hidden = !isAdmin;
  let delColorBtn = $("#del-model-color-btn");
  if (!delColorBtn && $("#add-model-color-btn")) {
    delColorBtn = document.createElement("button");
    delColorBtn.id = "del-model-color-btn";
    delColorBtn.type = "button";
    delColorBtn.className = "btn ghost danger small";
    delColorBtn.style.marginLeft = "0.4rem";
    $("#add-model-color-btn").after(delColorBtn);
    delColorBtn.addEventListener("click", async () => {
      if (!can.media()) return;
      const mKey = form.model || $("#f-name").value.trim();
      const list = getModelColors(mKey, form.cat);
      if (list.length <= 1) return;
      const targetName = form.color.name;
      if (!confirm(`Remove "${targetName}" from ${mKey}?`)) return;
      const nextColors = list.filter(
        (c) => c.name.toLowerCase() !== targetName.toLowerCase(),
      );
      try {
        await store.saveModelMedia(mKey, nextColors);
        modelMedia = await store.getModelMedia();
        form.colors = form.colors.filter(
          (c) => c.name.toLowerCase() !== targetName.toLowerCase(),
        );
        if (!form.colors.length) {
          form.colors = [{ name: nextColors[0].name, hex: nextColors[0].hex }];
        }
        form.color = { ...form.colors[0] };
        renderModelColorsAndPhotos();
        renderModelsLibrary();
        toast(`Removed ${targetName} from ${mKey}`);
      } catch (ex) {
        toast(ex.message, true);
      }
    });
  }
  if (delColorBtn) {
    delColorBtn.hidden = !isAdmin || colors.length <= 1;
    delColorBtn.textContent = `Delete "${form.color.name}"`;
  }
  $("#autofit-wrap").hidden = !isAdmin;
  $("#mps-upload-wrap").hidden = !isAdmin;

  renderChips(
    $("#c-color"),
    colors.map((c) => ({
      id: c.name,
      label: c.name,
      hex: c.hex,
      count: c.images?.length ? `📷 ${c.images.length}` : null,
    })),
    form.colors.map((c) => c.name),
    (pickedName) => {
      const found = colors.find((c) => c.name === pickedName);
      if (!found) return;
      const alreadyPicked = form.colors.some(
        (c) => c.name.toLowerCase() === found.name.toLowerCase(),
      );
      if (!alreadyPicked) {
        form.colors.push({
          name: found.name,
          hex: found.hex,
          price: found.price ?? "",
          oldPrice: found.oldPrice ?? "",
          image: found.image || found.images?.[0] || "",
        });
        form.color = { name: found.name, hex: found.hex };
      } else if (form.color.name.toLowerCase() !== found.name.toLowerCase()) {
        form.color = { name: found.name, hex: found.hex };
      } else if (form.colors.length > (form.cat === "acc" ? 0 : 1)) {
        form.colors = form.colors.filter(
          (c) => c.name.toLowerCase() !== found.name.toLowerCase(),
        );
        if (form.colors.length) form.color = { ...form.colors[0] };
      }
      renderModelColorsAndPhotos();
    },
  );
  renderColorPrices();

  const activeColorObj =
    colors.find(
      (c) => c.name.toLowerCase() === form.color.name.toLowerCase(),
    ) || colors[0];
  const imgs = activeColorObj?.images || [];
  const selectedNames = form.colors.map((c) => c.name).join(", ");
  $("#mps-label").textContent = modelKey
    ? `Selected: [${selectedNames}] · Photos for ${activeColorObj.name} (${imgs.length}/3):`
    : `Photos for ${activeColorObj.name} (${imgs.length}/3):`;
  $("#pick-color-photos").disabled = !isAdmin || !modelKey || imgs.length >= 3;

  $("#mps-list").innerHTML = imgs
    .map(
      (src, idx) => `<div class="real-item">
        <img src="${esc(safeImg(src))}" alt="" />
        ${isAdmin ? `<button type="button" data-del-mphoto="${idx}" aria-label="Remove photo">✕</button>` : ""}
      </div>`,
    )
    .join("");
}

function renderColorPrices() {
  const box = $("#color-prices");
  if (!box) return;
  updateMainPriceVisibility();
  const enabled = form.cat === "acc" || form.storages.length <= 1;
  const isAccessory = form.cat === "acc";
  box.classList.toggle("has-old-price", isAccessory);
  box.hidden = !enabled || !form.colors.length;
  if (box.hidden) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML =
    `<small class="color-prices-hint">${isAccessory ? "Set a price per color; old prices are optional." : "Optional: leave blank to use the base product price."}</small>` +
    form.colors
      .map(
        (color, index) =>
          `<div class="color-price-row"><span class="color-price-name"><span class="cdot" style="--sw:${esc(color.hex)}"></span>${esc(color.name)}</span><label class="color-price-field">Price (EGP)<input type="number" min="${isAccessory ? "1" : "0"}" step="1" inputmode="numeric" placeholder="${isAccessory ? "Required" : "Use base price"}" value="${esc(color.price ?? "")}" data-color-price="${index}" aria-label="Price for ${esc(color.name)} in EGP" /></label>${isAccessory ? `<label class="color-price-field">Instead of / Old Price (EGP)<input type="number" min="0" step="1" inputmode="numeric" placeholder="Optional" value="${esc(color.oldPrice ?? "")}" data-color-old-price="${index}" aria-label="Old price for ${esc(color.name)} in EGP" /></label>` : ""}</div>`,
      )
      .join("");
  box.oninput = (e) => {
    const input = e.target.closest("[data-color-price], [data-color-old-price]");
    if (!input) return;
    const colorIndex = Number(
      input.dataset.colorPrice ?? input.dataset.colorOldPrice,
    );
    const selectedColor = form.colors[colorIndex];
    if (!selectedColor) return;
    if (input.hasAttribute("data-color-price")) {
      selectedColor.price = input.value;
    } else {
      selectedColor.oldPrice = input.value;
    }
  };
}

function drawFormChips() {
  renderChips(
    $("#c-cat"),
    cats.map((c) => ({ id: c.id, label: c.label })),
    form.cat,
    async (v) => {
      form.cat = v;
      if (!typeTouched) $("#f-type").value = TYPE_BY_CAT[v] || "phone";
      await loadCategoryModels(v);
      if (form.cat !== v) return;
      const list = getCategoryModelNames(v);
      if (list.length && !list.includes(form.model)) {
        form.model = list[0];
        $("#f-name").value = form.model;
      }
      drawFormChips();
      updateModelField();
      renderModelColorsAndPhotos();
    },
  );
  renderChips($("#c-cond"), CONDITIONS, form.condition, (v) => {
    form.condition = v || "new";
    drawFormChips();
    updateBatteryAndGrade();
  });
  renderChips(
    $("#c-grade"),
    GRADES.map((g) => ({ id: g, label: `Grade ${g}` })),
    form.grade,
    (v) => {
      form.grade = v;
      drawFormChips();
    },
    { toggle: true },
  );
  if (form.cat !== "acc") {
    renderChips(
      $("#c-storage"),
      STORAGES.map((s) => ({ id: s, label: fmtStorage(s) })),
      form.storages.map((s) => s.id),
      (v) => {
        const exists = form.storages.some((x) => x.id === v);
        if (exists) {
          form.storages = form.storages.filter((x) => x.id !== v);
        } else {
          const isFirst = form.storages.length === 0;
          form.storages = [
            ...form.storages,
            {
              id: v,
              price: isFirst ? $("#f-price")?.value || "" : "",
              oldPrice: isFirst ? $("#f-old-price")?.value || "" : "",
            },
          ];
        }
        syncMainPriceFromStorages();
        drawFormChips();
      },
    );
  }
  renderStoragePrices();
  renderColorPrices();
}

$("#model-btn").addEventListener("click", async () => {
  await loadCategoryModels(form.cat);
  const options = getCategoryModelNames(form.cat);
  openPicker({
    title: "Device model",
    options,
    value: form.model,
    allowCustom: true,
    onPick: (v) => {
      const prevAuto = form.model;
      form.model = v;
      const nameEl = $("#f-name");
      if (!nameEl.value.trim() || nameEl.value.trim() === prevAuto)
        nameEl.value = v;
      const colors = getModelColors(v, form.cat);
      form.colors = [{
        name: colors[0].name,
        hex: colors[0].hex,
        price: colors[0].price ?? "",
        oldPrice: colors[0].oldPrice ?? "",
        image: colors[0].image || colors[0].images?.[0] || "",
      }];
      form.color = { ...form.colors[0] };
      updateModelField();
      updateCategoryModelSaveControl();
      renderModelColorsAndPhotos();
    },
  });
});

function normalizeCategoryModelName(name) {
  return String(name || "").trim().replace(/\s+/g, " ").toLowerCase();
}

function readLocalCategoryModels(category) {
  try {
    const saved = JSON.parse(localStorage.getItem("qss-category-models") || "{}");
    return saved &&
      typeof saved === "object" &&
      !Array.isArray(saved) &&
      Array.isArray(saved[category])
      ? saved[category].filter((name) => typeof name === "string")
      : [];
  } catch (error) {
    console.warn("Could not read locally saved category models.", error);
    return [];
  }
}

function writeLocalCategoryModels(category, names) {
  const parsed = JSON.parse(localStorage.getItem("qss-category-models") || "{}");
  const saved =
    parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  saved[category] = names;
  localStorage.setItem("qss-category-models", JSON.stringify(saved));
}

async function loadCategoryModels(category) {
  if (!category) return [];
  const localNames = readLocalCategoryModels(category);
  try {
    const remoteNames = await store.getCategoryModels(category);
    const names = [...remoteNames, ...localNames];
    categoryModelCache.set(category, names);
    return names;
  } catch (error) {
    console.warn(
      `Could not load category models for "${category}"; using local fallback.`,
      error,
    );
    categoryModelCache.set(category, localNames);
    return localNames;
  }
}

function getCategoryModelNames(category) {
  const names = [
    ...(APPLE_MODELS[category] || []).map((model) => model.name),
    ...(categoryModelCache.get(category) || []),
  ];
  const unique = new Map();
  names.forEach((name) => {
    const normalized = normalizeCategoryModelName(name);
    if (normalized && !unique.has(normalized)) {
      unique.set(normalized, name.trim().replace(/\s+/g, " "));
    }
  });
  return [...unique.values()].sort(QSSFormat.compareModelNames);
}

function updateCategoryModelSaveControl() {
  const button = $("#save-category-model");
  const status = $("#category-model-status");
  if (!button || !status) return;
  const name = (form.model || $("#f-name").value).trim().replace(/\s+/g, " ");
  const key = normalizeCategoryModelName(name);
  const exists =
    key &&
    getCategoryModelNames(form.cat).some(
      (modelName) => normalizeCategoryModelName(modelName) === key,
    );
  button.disabled = !form.cat || !key || Boolean(exists);
  status.textContent = exists ? "Already in category models" : "";
}

$("#save-category-model").addEventListener("click", async () => {
  const category = form.cat;
  const name = (form.model || $("#f-name").value).trim().replace(/\s+/g, " ");
  if (!category || !name) return;
  await loadCategoryModels(category);
  if (
    getCategoryModelNames(category).some(
      (modelName) =>
        normalizeCategoryModelName(modelName) ===
        normalizeCategoryModelName(name),
    )
  ) {
    updateCategoryModelSaveControl();
    return;
  }

  const names = categoryModelCache.get(category) || [];
  names.push(name);
  categoryModelCache.set(category, names);
  let savedRemotely = true;
  try {
    await store.saveCategoryModel(category, name);
  } catch (error) {
    savedRemotely = false;
    console.warn(
      `Could not save category model "${name}" to Supabase; using local fallback.`,
      error,
    );
  }
  try {
    writeLocalCategoryModels(category, names);
  } catch (error) {
    if (!savedRemotely) {
      names.pop();
      categoryModelCache.set(category, names);
      return toast("Could not save this category model locally.", true);
    }
    console.warn("Could not cache the saved category model locally.", error);
  }

  const options = getCategoryModelNames(category);
  if (pickerState) {
    pickerState.options = options;
    drawPicker();
  }
  updateCategoryModelSaveControl();
  $("#category-model-status").textContent = savedRemotely
    ? "Saved to category models"
    : "Saved locally (category_models unavailable)";
});

$("#f-name").addEventListener("input", updateCategoryModelSaveControl);

/* إضافة لون جديد للموديل (Admin فقط) */
$("#add-model-color-btn").addEventListener("click", () => {
  if (!can.media()) return;
  const modelKey = form.model || $("#f-name").value.trim();
  if (!modelKey) return toast("Select a device model first", true);
  $("#new-color-form").hidden = false;
  $("#nc-name").value = "";
  $("#nc-name").focus();
});
$("#nc-cancel").addEventListener(
  "click",
  () => ($("#new-color-form").hidden = true),
);
$("#nc-save").addEventListener("click", async () => {
  if (!can.media()) return;
  const modelKey = form.model || $("#f-name").value.trim();
  const cName = $("#nc-name").value.trim();
  const cHex = $("#nc-hex").value;
  if (!modelKey || !cName) return;
  const colors = getModelColors(modelKey, form.cat);
  if (!colors.some((c) => c.name.toLowerCase() === cName.toLowerCase())) {
    colors.push({ name: cName, hex: cHex, images: [] });
    try {
      await store.saveModelMedia(modelKey, colors);
      modelMedia = await store.getModelMedia();
    } catch (ex) {
      return toast(ex.message, true);
    }
  }
  if (!form.colors.some((c) => c.name.toLowerCase() === cName.toLowerCase())) {
    form.colors.push({ name: cName, hex: cHex, price: "", oldPrice: "" });
  }
  form.color = { name: cName, hex: cHex };
  $("#new-color-form").hidden = true;
  renderModelColorsAndPhotos();
  renderModelsLibrary();
  toast(`Added ${cName} to ${modelKey}`);
});

/* رفع وحذف صور اللون المرتبطة بالموديل (Admin فقط) */
$("#pick-color-photos").addEventListener("click", () => {
  if (!can.media()) return;
  $("#f-color-photos").click();
});
$("#f-color-photos").addEventListener("change", async (e) => {
  if (!can.media()) return;
  const files = [...(e.target.files || [])];
  const modelKey = form.model || $("#f-name").value.trim();
  if (!files.length || !modelKey) return;

  const colors = getModelColors(modelKey, form.cat);
  const target = colors.find(
    (c) => c.name.toLowerCase() === form.color.name.toLowerCase(),
  );
  if (target) {
    const slots = Math.max(0, 3 - (target.images?.length || 0));
    const pickBtn = $("#pick-color-photos");
    pickBtn.disabled = true;
    toast("Uploading photos to cloud…");
    try {
      for (const file of files.slice(0, slots)) {
        const url = await uploadProcessedImage(
          file,
          $("#f-autofit").checked,
          "models",
        );
        target.images = target.images || [];
        target.images.push(url);
      }
      await store.saveModelMedia(modelKey, colors);
      modelMedia = await store.getModelMedia();
      renderModelColorsAndPhotos();
      renderModelsLibrary();
      toast(`Saved photos for ${modelKey} (${target.name})`);
    } catch (ex) {
      toast(ex.message, true);
    } finally {
      pickBtn.disabled = false;
    }
  }
  e.target.value = "";
});

$("#mps-list").addEventListener("click", async (e) => {
  if (!can.media()) return;
  const btn = e.target.closest("[data-del-mphoto]");
  const modelKey = form.model || $("#f-name").value.trim();
  if (!btn || !modelKey) return;
  const idx = Number(btn.dataset.delMphoto);
  const colors = getModelColors(modelKey, form.cat);
  const target = colors.find(
    (c) => c.name.toLowerCase() === form.color.name.toLowerCase(),
  );
  if (target) {
    target.images.splice(idx, 1);
    try {
      await store.saveModelMedia(modelKey, colors);
      modelMedia = await store.getModelMedia();
      renderModelColorsAndPhotos();
      renderModelsLibrary();
      toast("Photo removed");
    } catch (ex) {
      toast(ex.message, true);
    }
  }
});

$("#f-battery").addEventListener("input", updateBatteryAndGrade);
$("#f-type").addEventListener("change", () => (typeTouched = true));

function openModal(p, isDuplicate = false) {
  editingId = p && !isDuplicate ? p.id : null;
  typeTouched = !!p;
  $("#modal-title").textContent = isDuplicate
    ? "Duplicate device"
    : p
      ? "Edit product"
      : "Add product";
  $("#form-err").hidden = true;
  $("#new-color-form").hidden = true;

  form.cat =
    p?.cat || (filterCat !== "all" ? filterCat : cats[0]?.id) || "iphone";
  const defaultModel = APPLE_MODELS[form.cat]?.[0]?.name || "";
  form.model = p?.model || defaultModel;

  const initColors = getModelColors(form.model, form.cat);
  const rawColors = p ? extractProductColors(p) : [];
  form.colors = rawColors.length
    ? rawColors.map((c) => {
        const hasColorPrice =
          c.price != null && String(c.price).trim() !== "";
        return {
          ...c,
          price:
            hasColorPrice || form.cat !== "acc"
              ? c.price ?? ""
              : p?.price ?? "",
          oldPrice:
            QSSFormat.getColorOldPrice(
              c,
              form.cat === "acc" && !hasColorPrice ? p?.oldPrice : null,
            ) ?? "",
        };
      })
    : [{
        name: initColors[0].name,
        hex: initColors[0].hex,
        price:
          form.cat === "acc" && p
            ? p.price ?? ""
            : initColors[0].price ?? "",
        oldPrice:
          form.cat === "acc" && p
            ? p.oldPrice ?? ""
            : QSSFormat.getColorOldPrice(initColors[0], null) ?? "",
        image: initColors[0].image || initColors[0].images?.[0] || "",
      }];
  form.color = { ...form.colors[0] };

  form.condition =
    p?.condition ||
    (/used/i.test(p?.badge || "")
      ? "used"
      : /open/i.test(p?.badge || "")
        ? "open"
        : "new");
  form.grade = form.condition !== "new" ? p?.grade || "" : "";
  form.storages = parseStorageList(p?.storage, p?.price, p?.oldPrice);

  $("#f-name").value = p?.name || form.model || "";
  $("#f-tag").value = p?.tag || "";
  $("#f-desc").value = p?.desc || "";
  $("#f-desc-ar").value = p?.desc_ar || "";
  $("#f-price").value = p?.price ?? "";
  $("#f-old-price").value = p?.oldPrice > 0 ? p.oldPrice : "";
  $("#f-stock").value = p?.stock ?? 1;
  $("#f-battery").value = p?.battery || "";
  $("#f-type").value =
    p?.type === "labtop"
      ? "laptop"
      : p?.type || TYPE_BY_CAT[form.cat] || "phone";
  $("#f-visible").checked = p ? p.visible !== false : true;
  $("#f-featured").checked = isDuplicate ? false : !!p?.featured;
  $("#f-autofit").checked = true;

  const taxCb = ensureTaxCheckbox();
  if (taxCb) taxCb.checked = p ? extractTaxIncluded(p) : false;
  void loadCategoryModels(form.cat).then(() => {
    updateCategoryModelSaveControl();
  });

  drawFormChips();
  updateModelField();
  updateBatteryAndGrade();
  renderModelColorsAndPhotos();

  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
  pushAdminHistoryState(currentAdminView, "product");
  setTimeout(() => $("#f-name").focus(), 50);
}
function closeModal() {
  if (!$("#picker").hidden) {
    closePicker();
    return;
  }
  $("#modal").hidden = true;
  document.body.style.overflow = "";
  if (history.state?.qssAdmin && history.state.modal === "product") {
    history.back();
  }
}

$("#add-product").addEventListener("click", () => {
  if (!cats.length) return toast("Create a category first", true);
  openModal(null, false);
});
$("#modal-close").addEventListener("click", closeModal);
$("#cancel").addEventListener("click", closeModal);
$("#modal").addEventListener(
  "mousedown",
  (e) => e.target === $("#modal") && closeModal(),
);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("#picker").hidden) closePicker();
  else if (!$("#modal").hidden) closeModal();
});

/* =========================================================
   معالجة الصورة (1000×1000 + تفريغ الخلفية) ورفعها على Supabase Storage
   ========================================================= */
const OUT = 1000;
const FILL = 0.94;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_IMAGE_SIZE)
      return reject(
        new Error("Image is too large. Please choose a file smaller than 5 MB."),
      );
    if (!file.type.startsWith("image/"))
      return reject(new Error("Please choose an image file."));
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => reject(new Error("Could not read this image."));
    img.src = url;
  });
}

function removePlainBackground(d, W, H) {
  for (let x = 0; x < W; x++)
    if (d[x * 4 + 3] < 250 || d[((H - 1) * W + x) * 4 + 3] < 250) return;
  for (let y = 0; y < H; y++)
    if (d[y * W * 4 + 3] < 250 || d[(y * W + W - 1) * 4 + 3] < 250) return;

  const corners = [
    [0, 0],
    [Math.max(0, W - 6), 0],
    [0, Math.max(0, H - 6)],
    [Math.max(0, W - 6), Math.max(0, H - 6)],
  ];

  let r = 0,
    g = 0,
    b = 0,
    n = 0;
  const cornerAvgs = [];

  for (const [cx, cy] of corners) {
    let cr = 0,
      cg = 0,
      cb = 0,
      cn = 0;
    for (let y = cy; y < Math.min(H, cy + 6); y++) {
      for (let x = cx; x < Math.min(W, cx + 6); x++) {
        const i = (y * W + x) * 4;
        cr += d[i];
        cg += d[i + 1];
        cb += d[i + 2];
        cn++;
      }
    }
    cr /= cn;
    cg /= cn;
    cb /= cn;
    cornerAvgs.push([cr, cg, cb]);
    r += cr;
    g += cg;
    b += cb;
    n++;
  }
  r /= n;
  g /= n;
  b /= n;

  const maxCornerDiff = Math.max(
    ...cornerAvgs.map(([cr, cg, cb]) => Math.hypot(cr - r, cg - g, cb - b)),
  );
  if (maxCornerDiff > 28) return;

  const T1 = 16,
    T2 = 34;
  const dist = (i) => Math.hypot(d[i] - r, d[i + 1] - g, d[i + 2] - b);
  const seen = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  let head = 0,
    tail = 0;
  const push = (p) => {
    seen[p] = 1;
    q[tail++] = p;
  };
  const edge = (p) => {
    const dd = dist(p * 4);
    if (dd < T1) {
      push(p);
      return;
    }
    if (dd < T2) {
      seen[p] = 1;
      d[p * 4 + 3] = Math.min(
        d[p * 4 + 3],
        Math.round((255 * (dd - T1)) / (T2 - T1)),
      );
    }
  };
  for (let x = 0; x < W; x++) {
    if (!seen[x]) edge(x);
    const p = (H - 1) * W + x;
    if (!seen[p]) edge(p);
  }
  for (let y = 0; y < H; y++) {
    const p = y * W;
    if (!seen[p]) edge(p);
    const p2 = p + W - 1;
    if (!seen[p2]) edge(p2);
  }
  while (head < tail) {
    const p = q[head++];
    d[p * 4 + 3] = 0;
    const x = p % W;
    if (x > 0 && !seen[p - 1]) edge(p - 1);
    if (x < W - 1 && !seen[p + 1]) edge(p + 1);
    if (p >= W && !seen[p - W]) edge(p - W);
    if (p < W * (H - 1) && !seen[p + W]) edge(p + W);
  }
}

async function processImage(file, removeBg) {
  const img = await loadImage(file);
  const k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const W = Math.max(1, Math.round(img.width * k));
  const H = Math.max(1, Math.round(img.height * k));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H);
  if (removeBg) removePlainBackground(data.data, W, H);
  ctx.putImageData(data, 0, 0);

  const d = data.data;
  let minX = W,
    minY = H,
    maxX = -1,
    maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) {
    minX = 0;
    minY = 0;
    maxX = W - 1;
    maxY = H - 1;
  }
  const bw = maxX - minX + 1,
    bh = maxY - minY + 1;
  const s = (OUT * FILL) / Math.max(bw, bh);
  const out = document.createElement("canvas");
  out.width = OUT;
  out.height = OUT;
  const o = out.getContext("2d");
  o.imageSmoothingQuality = "high";
  const dw = bw * s,
    dh = bh * s;
  o.drawImage(c, minX, minY, bw, bh, (OUT - dw) / 2, (OUT - dh) / 2, dw, dh);
  let url = out.toDataURL("image/webp", 0.88);
  if (!url.startsWith("data:image/webp")) url = out.toDataURL("image/png");
  return url;
}
window.processImage = processImage;

async function uploadProcessedImage(file, removeBg, folder = "models") {
  const dataUrl = await processImage(file, removeBg);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const ext = blob.type === "image/webp" ? "webp" : "png";
  const uploadFile = new File([blob], `device.${ext}`, { type: blob.type });
  return await store.uploadImage(uploadFile, folder);
}

/* الحفظ */
$("#product-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("#form-err");
  const saveBtn = $("#save-product-btn");
  const showErr = (m) => {
    err.textContent = m;
    err.hidden = false;
  };
  err.hidden = true;
  const name = $("#f-name").value.trim();
  if (!form.cat) return showErr("Please choose a category.");
  if (!name) return showErr("Please enter a product name.");

  const modelColors = getModelColors(form.model, form.cat);
  const colorsToSave = form.colors.length
    ? form.colors
    : form.cat === "acc"
      ? []
      : [{ name: form.color.name, hex: form.color.hex }];
  const finalColors = colorsToSave.map((color) => {
    const modelColor = modelColors.find(
      (item) => item.name.toLowerCase() === color.name.toLowerCase(),
    );
    const colorPrice =
      color.price != null &&
      String(color.price).trim() !== "" &&
      Number.isFinite(Number(color.price))
        ? Number(color.price)
        : null;
    return {
      name: color.name,
      hex: color.hex,
      image: color.image || modelColor?.images?.[0] || "",
      price: colorPrice,
      oldPrice: QSSFormat.getColorOldPrice(color, null),
    };
  });
  const hasAccessoryColorPrices =
    form.cat === "acc" && finalColors.length >= 1;

  let price = Number($("#f-price").value);
  const rawOld = $("#f-old-price").value.trim();
  let oldPrice = rawOld !== "" ? Number(rawOld) : null;
  let storageValue = "";

  if (form.cat !== "acc" && form.storages.length > 0) {
    for (const st of form.storages) {
      const label = fmtStorage(st.id);
      const stPrice = Number(st.price);
      if (st.price === "" || !(stPrice >= 0)) {
        return showErr(`Please enter a valid price for ${label}.`);
      }
      const stOld =
        st.oldPrice !== "" && st.oldPrice != null ? Number(st.oldPrice) : null;
      if (stOld !== null && (!(stOld >= 0) || stOld <= stPrice)) {
        return showErr(
          `Old price (Instead of) for ${label} must be higher than its price.`,
        );
      }
    }
    const sorted = [...form.storages].sort(
      (a, b) => Number(a.price) - Number(b.price),
    );
    price = Number(sorted[0].price);
    const baseOld =
      sorted[0].oldPrice !== "" && sorted[0].oldPrice != null
        ? Number(sorted[0].oldPrice)
        : null;
    oldPrice = baseOld && baseOld > price ? baseOld : null;
    storageValue = serializeStorageList(form.storages);
  } else if (!hasAccessoryColorPrices) {
    if ($("#f-price").value === "" || !(price >= 0))
      return showErr("Please enter a valid price.");
    if (oldPrice !== null && (!(oldPrice >= 0) || oldPrice <= price)) {
      return showErr(
        "Old price (Instead of) must be higher than the current price.",
      );
    }
  }

  if (hasAccessoryColorPrices) {
    for (const color of finalColors) {
      if (!Number.isFinite(color.price) || color.price <= 0) {
        return showErr(
          `Please enter a valid positive price for ${color.name}.`,
        );
      }
    }
    const primaryPriceColor =
      finalColors.find((color) =>
        /black|أسود|اسود/i.test(String(color.name || "")),
      ) || finalColors[0];
    price = primaryPriceColor.price;
    oldPrice = primaryPriceColor.oldPrice;
  }

  if (form.cat === "acc") {
    for (const [index, color] of finalColors.entries()) {
      const rawColorOldPrice =
        form.colors[index]?.oldPrice ?? form.colors[index]?.old_price;
      if (rawColorOldPrice != null && String(rawColorOldPrice).trim() !== "") {
        const colorOldPrice = Number(rawColorOldPrice);
        const colorPrice = color.price ?? price;
        if (
          !Number.isFinite(colorOldPrice) ||
          colorOldPrice <= 0 ||
          colorOldPrice <= colorPrice
        ) {
          return showErr(
            `Old price for ${color.name} must be higher than its color price.`,
          );
        }
      }
    }
  }

  let battery = null;
  if (form.condition !== "new" && $("#f-battery").value !== "") {
    battery = Math.round(Number($("#f-battery").value));
    if (!(battery >= 1 && battery <= 100))
      return showErr("Battery health must be between 1 and 100.");
  }

  const primaryColor = finalColors[0] || form.color;
  const isFeatured = $("#f-featured").checked;
  const taxIncluded =
    form.condition === "used" || $("#f-tax-included")?.checked || false;

  const old = editingId ? products.find((x) => x.id === editingId) : null;
  const p = {
    ...(old || {}),
    id: editingId || "p" + Date.now(),
    cat: form.cat,
    model: form.model || name,
    name,
    tag: $("#f-tag").value.trim().toUpperCase(),
    desc: $("#f-desc").value.trim(),
    desc_ar: $("#f-desc-ar").value.trim(),
    condition: form.condition,
    grade: form.condition !== "new" ? form.grade : "",
    badge: COND_LABEL[form.condition],
    storage: storageValue,
    battery,
    price,
    oldPrice: oldPrice && oldPrice > price ? oldPrice : null,
    stock: Math.max(0, parseInt($("#f-stock").value, 10) || 0),
    type: $("#f-type").value,
    color: {
      name: primaryColor.name,
      hex: primaryColor.hex,
      variants: finalColors,
      taxIncluded,
    },
    colors: finalColors,
    taxIncluded,
    visible: $("#f-visible").checked,
    featured: isFeatured,
  };
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";
  try {
    if (isFeatured) {
      await clearOtherFeatured(p.id);
    }
    await store.saveProduct(p);
    closeModal();
    toast(editingId ? "Product updated" : "Product added");
    await refresh();
  } catch (ex) {
    showErr(ex.message);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save product";
  }
});

/* ---------- التصنيفات (Admin فقط) ---------- */
function renderCategories() {
  const isAdmin = can.categories();
  $("#cat-form").hidden = !isAdmin;
  $("#cats-body").innerHTML = cats
    .map((c) => {
      const n = products.filter((p) => p.cat === c.id).length;
      return `<tr data-id="${esc(c.id)}">
        <td><strong>${esc(c.label)}</strong><small>${esc(c.id)}</small></td>
        <td>${n}</td>
        <td><label class="switch"><input type="checkbox" data-act="cvis" ${c.visible !== false ? "checked" : ""} ${isAdmin ? "" : "disabled"} /><span></span></label></td>
        <td><div class="row-actions"><button class="btn ghost danger" data-act="cdel" ${isAdmin && n === 0 ? "" : "disabled"} title="${n ? "Move or delete its products first" : ""}">Delete</button></div></td>
      </tr>`;
    })
    .join("");
}

$("#cat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!can.categories()) return;
  const label = $("#cat-label").value.trim();
  if (!label) return;
  let id =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "c" + Date.now();
  if (cats.some((c) => c.id === id))
    id += "-" + Date.now().toString(36).slice(-3);
  try {
    await store.saveCategory({
      id,
      label,
      visible: true,
      sort_order: cats.length + 1,
    });
    $("#cat-label").value = "";
    toast("Category added");
    await refresh();
  } catch (ex) {
    toast(ex.message, true);
  }
});

$("#cats-body").addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]");
  if (!el || !can.categories()) return;
  const id = el.closest("tr").dataset.id;
  const existingCat = cats.find((c) => c.id === id);
  try {
    if (el.dataset.act === "cvis" && existingCat) {
      await store.saveCategory({ ...existingCat, visible: el.checked });
      toast(el.checked ? "Category visible" : "Category hidden");
    }
    if (el.dataset.act === "cdel") {
      if (!confirm("Delete this category?")) return;
      await store.deleteCategory(id);
      toast("Category deleted");
    }
    await refresh();
  } catch (ex) {
    toast(ex.message, true);
    await refresh();
  }
});

/* ---------- تشغيل وفحص الجلسة الحالية ---------- */
(async function initAuth() {
  try {
    const session = await store.getSession();
    if (session?.user) {
      const role = await store.getRole();
      if (["admin", "editor"].includes(role)) {
        user = { email: session.user.email, role };
        await showApp();
        return;
      }
    }
  } catch (e) {
    console.error(e);
  }
  showLogin();
})();
