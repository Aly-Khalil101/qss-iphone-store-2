/* =========================================================
   الربط السحابي مع Supabase — data.js
   ========================================================= */
const SUPABASE_URL = "https://mxziqdsttnukgcbrubdx.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_xhEjgzAK-Cs6IjERBzi6XQ_QvFb8NY7";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const BUCKET = "store-images";

window.store = {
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

  async getRole() {
    const { data } = await sb.auth.getUser();
    const role = data?.user?.app_metadata?.role;
    return role === "admin" ? "admin" : "editor";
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

  /* ---------- 3. المنتجات (Products) ---------- */
  async getProducts() {
    const { data, error } = await sb
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((r) => ({
      ...r,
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
      condition: p.condition || "new",
      grade: p.grade || "",
      storage: p.storage || "",
      battery: p.battery ? Number(p.battery) : null,
      price: Number(p.price) || 0,
      old_price: p.oldPrice ? Number(p.oldPrice) : null,
      stock: Math.max(0, Number(p.stock) || 0),
      type: p.type || "phone",
      color: p.color || { name: "Silver", hex: "#e3e4e6" },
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
