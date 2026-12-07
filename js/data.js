/* =========================================================
   الربط السحابي مع Supabase — data.js
   ========================================================= */
const SUPABASE_URL = "https://mxziqdsttnukgcbrubdx.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_xhEjgzAK-Cs6IjERBzi6XQ_QvFb8NY7";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const BUCKET = "store-images";
const STORE_SETTINGS_KEY = "qss-store-settings";
const DEFAULT_CHECKOUT_WHATSAPP = "201558655244";

function normalizeStoreSettings(settings = {}) {
  return {
    whatsapp: String(
      settings.whatsapp ?? DEFAULT_CHECKOUT_WHATSAPP,
    ).trim(),
    ownerWhatsapp: String(
      settings.ownerWhatsapp ?? settings.owner_whatsapp ?? "",
    ).trim(),
  };
}

function readLocalStoreSettings() {
  try {
    const raw = localStorage.getItem(STORE_SETTINGS_KEY);
    return raw ? normalizeStoreSettings(JSON.parse(raw)) : normalizeStoreSettings();
  } catch (error) {
    console.warn("Could not read locally saved store settings.", error);
    return normalizeStoreSettings();
  }
}

function cacheStoreSettings(settings) {
  localStorage.setItem(STORE_SETTINGS_KEY, JSON.stringify(settings));
}

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function safeImageUrl(value) {
  const input = String(value ?? "").trim();
  if (!input) return "";

  try {
    if (/^https:\/\//i.test(input)) {
      const url = new URL(input);
      if (url.protocol !== "https:" || url.username || url.password) return "";
      return url.href;
    }

    if (
      /^[a-z][a-z\d+.-]*:/i.test(input) ||
      input.startsWith("//") ||
      input.startsWith("\\")
    ) {
      return "";
    }

    const url = new URL(input, window.location.href);
    if (url.origin !== window.location.origin) return "";
    return input;
  } catch {
    return "";
  }
}

window.store = {
  escapeHTML,
  safeImageUrl,
  /* ---------- 1. تسجيل الدخول والصلاحيات ---------- */
  async login(email, password) {
    const { data, error } = await sb.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data.user;
  },

  async logout() {
    const { error } = await sb.auth.signOut();
    if (error) throw error;
  },

  async getSession() {
    const { data } = await sb.auth.getSession();
    return data?.session || null;
  },

  onAuthStateChange(callback) {
    return sb.auth.onAuthStateChange(callback).data.subscription;
  },

  async getRole() {
    try {
      const { data, error } = await sb.auth.getUser();
      if (error) {
        console.error(
          "Could not resolve the authenticated user's role.",
          error,
        );
        return null;
      }

      const role = data?.user?.app_metadata?.role;
      return role === "admin" || role === "editor" ? role : null;
    } catch (error) {
      console.error(
        "Could not resolve the authenticated user's role.",
        error,
      );
      return null;
    }
  },

  async getStoreSettings() {
    const localSettings = readLocalStoreSettings();
    try {
      const { data, error } = await sb
        .from("store_settings")
        .select("whatsapp,owner_whatsapp")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!data) return localSettings;

      const settings = normalizeStoreSettings({
        whatsapp: data.whatsapp ?? localSettings.whatsapp,
        owner_whatsapp:
          data.owner_whatsapp ?? localSettings.ownerWhatsapp,
      });
      try {
        cacheStoreSettings(settings);
      } catch (cacheError) {
        console.warn("Could not cache store settings locally.", cacheError);
      }
      return settings;
    } catch (error) {
      console.warn("Could not load store settings from Supabase; using local settings.", error);
      return localSettings;
    }
  },

  async saveStoreSettings(rawSettings) {
    const settings = normalizeStoreSettings(rawSettings);
    const payload = {
      whatsapp: settings.whatsapp,
      owner_whatsapp: settings.ownerWhatsapp,
    };
    let savedRemotely = false;
    try {
      const { data, error: loadError } = await sb
        .from("store_settings")
        .select("id")
        .limit(1)
        .maybeSingle();
      if (loadError) throw loadError;

      let saveQuery;
      if (data) {
        if (data.id == null) {
          throw new Error("The store_settings row does not expose an id.");
        }
        saveQuery = sb
          .from("store_settings")
          .update(payload)
          .eq("id", data.id);
      } else {
        saveQuery = sb.from("store_settings").insert(payload);
      }
      const { data: savedRow, error: saveError } = await saveQuery
        .select("id")
        .maybeSingle();
      if (saveError) throw saveError;
      if (!savedRow) {
        throw new Error("Supabase did not confirm the store settings update.");
      }
      savedRemotely = true;
    } catch (error) {
      console.warn("Could not save store settings to Supabase; using local fallback.", error);
    }

    try {
      cacheStoreSettings(settings);
    } catch (error) {
      if (!savedRemotely) {
        console.error("Could not save store settings locally.", error);
        throw new Error(
          "Could not save store settings to Supabase or local storage.",
        );
      }
      console.warn("Store settings were saved remotely but could not be cached locally.", error);
    }
    return { ...settings, savedLocally: !savedRemotely };
  },

  /* ---------- 2. التصنيفات (Categories) ---------- */
  async getCategories() {
    const { data, error } = await sb
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async saveCategory(cat) {
    const payload = {
      id: cat.id,
      label: cat.label,
      visible: cat.visible !== false,
      sort_order: Number(cat.sort_order) || 0,
    };
    const { error } = await sb.from("categories").upsert(payload);
    if (error) throw error;
  },

  async deleteCategory(id) {
    const { error } = await sb.from("categories").delete().eq("id", id);
    if (error) throw error;
  },

  async getCategoryModels(category) {
    const { data, error } = await sb
      .from("category_models")
      .select("model_name")
      .eq("category", category)
      .order("model_name", { ascending: true });
    if (error) throw error;
    return (data || []).map((row) => row.model_name).filter(Boolean);
  },

  async saveCategoryModel(category, modelName) {
    const { error } = await sb.from("category_models").upsert(
      { category, model_name: modelName },
      { onConflict: "category,model_name" },
    );
    if (error) throw error;
  },

  /* ---------- 3. المنتجات (Products) ---------- */
  async getProducts() {
    const { data, error } = await sb
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((r) => ({
      ...r,
      desc_ar: r.desc_ar || "",
      oldPrice: r.old_price ?? null,
    }));
  },

  async saveProduct(p) {
    const payload = {
      id: p.id,
      cat: p.cat,
      model: p.model,
      name: p.name,
      tag: p.tag || "",
      desc: p.desc || "",
      desc_ar: p.desc_ar || "",
      condition: p.condition || "new",
      grade: p.grade || "",
      storage: p.storage || "",
      battery: p.battery ? Number(p.battery) : null,
      price: Number(p.price) || 0,
      old_price: p.oldPrice ? Number(p.oldPrice) : null,
      stock: Math.max(0, Number(p.stock) || 0),
      type: p.type || "phone",
      color: p.color || { name: "Silver", hex: "#e3e4e6" },
      colors: Array.isArray(p.colors) ? p.colors : [],
      specs: Array.isArray(p.specs) ? p.specs : [],
      visible: p.visible !== false,
      featured: Boolean(p.featured),
    };
    const { error } = await sb.from("products").upsert(payload);
    if (error) throw error;
  },

  async deleteProduct(id) {
    const { error } = await sb.from("products").delete().eq("id", id);
    if (error) throw error;
  },

  /* ---------- 4. مكتبة صور الموديلات والألوان (Admin فقط) ---------- */
  async getModelMedia() {
    const { data, error } = await sb.from("model_media").select("*");
    if (error) throw error;
    const map = {};
    (data || []).forEach((row) => {
      map[row.model_name] = { colors: row.colors || [] };
    });
    return map;
  },

  async saveModelMedia(modelName, colors) {
    const { error } = await sb.from("model_media").upsert({
      model_name: modelName,
      colors: colors || [],
    });
    if (error) throw error;
  },

  /* ---------- 5. رفع الصور إلى Supabase Storage (Admin فقط) ---------- */
  async uploadImage(file, folder = "devices") {
    const ext = (file.name?.split(".").pop() || "png").toLowerCase();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sb.storage.from(BUCKET).upload(fileName, file, {
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) throw error;
    const { data } = sb.storage.from(BUCKET).getPublicUrl(fileName);
    return data.publicUrl;
  },
};
