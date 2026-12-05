/* Storefront translations and locale direction. */
(function () {
  const dictionaries = {
    en: {
      "nav.home": "Home",
      "nav.products": "Products",
      "nav.about": "About",
      "nav.contact": "Contact",
      "nav.main": "Main",
      "nav.logoHome": "QSS Group Home",
      "nav.openSearch": "Open search",
      "nav.closeSearch": "Close search",
      "nav.searchPlaceholder": "Search devices...",
      "nav.searchLabel": "Search devices",
      "nav.toggleTheme": "Toggle theme",
      "nav.openCart": "Open cart",
      "nav.menu": "Menu",
      "hero.ready": "READY?",
      "hero.title": "Find your next.",
      "hero.lead": "Choose the device that fits your lifestyle.",
      "hero.shoppingNow": "shopping now",
      "store.errorTitle": "Could not load the store",
      "store.errorMessage": "Please check your connection and try again.",
      "common.retry": "Retry",
      "common.loading": "Loading",
      "sort.label": "Sort products",
      "sort.default": "Sort: Default",
      "sort.priceAsc": "Price: Low to High",
      "sort.priceDesc": "Price: High to Low",
      "sort.battery": "Battery: Highest",
      "layout.grid": "Grid",
      "layout.slides": "Slides",
      "layout.switchGrid": "Switch to grid layout",
      "layout.switchSlides": "Switch to slides layout",
      "category.all": "All",
      "category.iphone": "iPhone",
      "category.ipad": "iPad",
      "category.watch": "Watch",
      "category.audio": "Audio",
      "category.acc": "Accessories",
      "category.accessories": "Accessories",
      "category.mac": "Mac",
      "category.laptop": "Laptops",
      "category.all.iphone": "All iPhones ({{count}})",
      "category.all.ipad": "All iPads ({{count}})",
      "category.all.watch": "All Watches ({{count}})",
      "category.all.audio": "All Audio ({{count}})",
      "category.all.acc": "All Accessories ({{count}})",
      "category.all.accessories": "All Accessories ({{count}})",
      "category.all.mac": "All Macs ({{count}})",
      "category.all.other": "All {{category}} ({{count}})",
      "shop.heading": "All Products",
      "shop.searchResults": "Search results",
      "shop.results": "{{count}} results for “{{query}}”",
      "shop.result": "1 result for “{{query}}”",
      "shop.devices": "{{count}} devices",
      "shop.device": "1 device",
      "shop.categoriesLabel": "Categories",
      "shop.modelsLabel": "Device models",
      "shop.modelFilter": "Filter by model",
      "shop.pagesLabel": "Product pages",
      "pagination.previous": "Previous page",
      "pagination.next": "Next page",
      "shop.noResults": "No matching devices found.",
      "shop.showAll": "Show all devices",
      "trust.original": "Original devices",
      "trust.originalText": "Sealed & inspected authentic products only.",
      "trust.warranty": "Warranty included",
      "trust.warrantyText": "Store warranty on every device.",
      "trust.support": "Fast support",
      "trust.supportText": "We are here before and after you buy.",
      "footer.copyright": "© QSS Group. All rights reserved.",
      "product.soldOut": "Sold out",
      "product.outOfStock": "OUT OF STOCK",
      "product.addToCart": "Add to cart",
      "product.onlyLeft": "Only {{count}} left",
      "product.exclTax": "Excl. tax",
      "product.chooseColor": "Choose color",
      "product.chooseStorage": "Choose storage",
      "product.batteryHealth": "Battery health {{percent}}%",
      "product.storage": "Storage",
      "product.inStock": "In stock: {{count}}",
      "product.color": "Color",
      "product.price": "Price",
      "product.featured": "FEATURED",
      "product.viewDetails": "View details",
      "product.deviceViews": "Device views",
      "product.angle": "Angle {{count}}",
      "product.viewAlt": "{{name}} view {{count}}",
      "product.battery": "Battery {{percent}}%",
      "product.person": "person",
      "product.people": "people",
      "product.viewing": "viewing this",
      "product.rightNow": "right now",
      "product.onlyOneAvailable": " · Only 1 unit available",
      "product.defaultDescription":
        "Original device inspected and verified by QSS Group.",
      "condition.new": "NEW",
      "condition.open": "OPEN BOX",
      "cart.label": "Shopping cart",
      "cart.title": "Your Cart",
      "cart.close": "Close cart",
      "cart.empty": "Your cart is empty. Add a device to get started.",
      "cart.total": "Total",
      "cart.checkout": "Checkout",
      "cart.less": "Less",
      "cart.more": "More",
      "cart.remove": "Remove",
      "toast.onlyAvailable": "Only {{count}} available in stock",
      "toast.added": "{{name}}{{summary}} added to cart",
      "toast.whatsappMissing": "WhatsApp number is not configured yet.",
      "toast.checkoutSent": "Order sent — cart cleared.",
      "modal.close": "Close details",
      "share.button": "Share",
      "share.whatsapp": "Share via WhatsApp",
      "share.copyLink": "Copy Link",
      "share.copied": "Copied ✓",
      "share.copyFailed": "Could not copy link.",
      "share.failed": "Could not share this product.",
      "share.color": "Color",
      "share.storage": "Storage",
      "share.price": "Price",
      "checkout.greeting":
        "Hello, I would like to order these items from the store:",
      "checkout.color": "Color",
      "checkout.storage": "Storage",
      "checkout.condition": "Condition",
      "checkout.quantity": "Quantity",
      "checkout.each": "each",
      "checkout.price": "Price",
      "checkout.taxExcluded": " (Excl. tax)",
      "checkout.total": "Total",
      "condition.newName": "New",
      "condition.usedName": "Used",
      "condition.openName": "Open box",
      "fab.open": "Open quick actions",
      "fab.close": "Close quick actions",
      "fab.languageArabic": "عربي",
      "fab.languageEnglish": "English",
      "fab.complaints": "Complaints & Suggestions",
      "fab.complaintsAria": "Contact us for complaints and suggestions",
      "fab.greeting": "Hello, I have a complaint or suggestion for QSS Group.",
    },
    ar: {
      "nav.home": "الرئيسية",
      "nav.products": "المنتجات",
      "nav.about": "من نحن",
      "nav.contact": "تواصل معنا",
      "nav.main": "التنقل الرئيسي",
      "nav.logoHome": "العودة إلى مجموعة QSS",
      "nav.openSearch": "فتح البحث",
      "nav.closeSearch": "إغلاق البحث",
      "nav.searchPlaceholder": "ابحث عن الأجهزة...",
      "nav.searchLabel": "البحث عن الأجهزة",
      "nav.toggleTheme": "تغيير المظهر",
      "nav.openCart": "فتح السلة",
      "nav.menu": "القائمة",
      "hero.ready": "جاهز؟",
      "hero.title": "اكتشف جهازك القادم.",
      "hero.lead": "اختر الجهاز المناسب لأسلوب حياتك.",
      "hero.shoppingNow": "يتسوقون الآن",
      "store.errorTitle": "تعذر تحميل المتجر",
      "store.errorMessage": "تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.",
      "common.retry": "إعادة المحاولة",
      "common.loading": "جارٍ التحميل",
      "sort.label": "ترتيب المنتجات",
      "sort.default": "الترتيب الافتراضي",
      "sort.priceAsc": "السعر: من الأقل إلى الأعلى",
      "sort.priceDesc": "السعر: من الأعلى إلى الأقل",
      "sort.battery": "البطارية: الأعلى",
      "layout.grid": "شبكة",
      "layout.slides": "شرائح",
      "layout.switchGrid": "التبديل إلى عرض الشبكة",
      "layout.switchSlides": "التبديل إلى عرض الشرائح",
      "category.all": "الكل",
      "category.iphone": "آيفون",
      "category.ipad": "آيباد",
      "category.watch": "الساعات",
      "category.audio": "الصوتيات",
      "category.acc": "إكسسوارات",
      "category.accessories": "إكسسوارات",
      "category.mac": "ماك",
      "category.laptop": "أجهزة الكمبيوتر",
      "category.all.iphone": "كل أجهزة آيفون ({{count}})",
      "category.all.ipad": "كل أجهزة آيباد ({{count}})",
      "category.all.watch": "كل الساعات ({{count}})",
      "category.all.audio": "كل المنتجات الصوتية ({{count}})",
      "category.all.acc": "كل الإكسسوارات ({{count}})",
      "category.all.accessories": "كل الإكسسوارات ({{count}})",
      "category.all.mac": "كل أجهزة ماك ({{count}})",
      "category.all.other": "كل {{category}} ({{count}})",
      "shop.heading": "كل المنتجات",
      "shop.searchResults": "نتائج البحث",
      "shop.results": "{{count}} نتيجة للبحث عن «{{query}}»",
      "shop.result": "نتيجة واحدة للبحث عن «{{query}}»",
      "shop.devices": "{{count}} أجهزة",
      "shop.device": "جهاز واحد",
      "shop.categoriesLabel": "الفئات",
      "shop.modelsLabel": "موديلات الأجهزة",
      "shop.modelFilter": "التصفية حسب الموديل",
      "shop.pagesLabel": "صفحات المنتجات",
      "pagination.previous": "الصفحة السابقة",
      "pagination.next": "الصفحة التالية",
      "shop.noResults": "لم يتم العثور على أجهزة مطابقة.",
      "shop.showAll": "عرض كل الأجهزة",
      "trust.original": "أجهزة أصلية",
      "trust.originalText": "منتجات أصلية مختومة ومفحوصة فقط.",
      "trust.warranty": "ضمان مشمول",
      "trust.warrantyText": "ضمان المتجر على كل جهاز.",
      "trust.support": "دعم سريع",
      "trust.supportText": "نحن هنا لمساعدتك قبل الشراء وبعده.",
      "footer.copyright": "© مجموعة QSS. جميع الحقوق محفوظة.",
      "product.soldOut": "نفذت الكمية",
      "product.outOfStock": "نفذت الكمية",
      "product.addToCart": "أضف للسلة",
      "product.onlyLeft": "متبقي {{count}} فقط",
      "product.exclTax": "غير شامل الضريبة",
      "product.chooseColor": "اختر اللون",
      "product.chooseStorage": "اختر السعة",
      "product.batteryHealth": "صحة البطارية {{percent}}٪",
      "product.storage": "السعة",
      "product.inStock": "متوفر: {{count}}",
      "product.color": "اللون",
      "product.price": "السعر",
      "product.featured": "مميز",
      "product.viewDetails": "عرض التفاصيل",
      "product.deviceViews": "صور الجهاز",
      "product.angle": "زاوية {{count}}",
      "product.viewAlt": "صورة {{count}} من {{name}}",
      "product.battery": "البطارية {{percent}}٪",
      "product.person": "شخص",
      "product.people": "أشخاص",
      "product.viewing": "يشاهدون هذا المنتج",
      "product.rightNow": "الآن",
      "product.onlyOneAvailable": " · متوفر جهاز واحد فقط",
      "product.defaultDescription":
        "جهاز أصلي تم فحصه والتحقق منه بواسطة مجموعة QSS.",
      "condition.new": "جديد",
      "condition.open": "علبة مفتوحة",
      "cart.label": "سلة التسوق",
      "cart.title": "سلة التسوق",
      "cart.close": "إغلاق السلة",
      "cart.empty": "سلتك فارغة. أضف جهازًا للبدء.",
      "cart.total": "الإجمالي",
      "cart.checkout": "إتمام الطلب",
      "cart.less": "تقليل الكمية",
      "cart.more": "زيادة الكمية",
      "cart.remove": "إزالة",
      "toast.onlyAvailable": "المتاح في المخزون {{count}} فقط",
      "toast.added": "تمت إضافة {{name}}{{summary}} إلى السلة",
      "toast.whatsappMissing": "لم يتم إعداد رقم واتساب المتجر بعد.",
      "toast.checkoutSent": "تم إرسال الطلب وتفريغ السلة.",
      "modal.close": "إغلاق التفاصيل",
      "share.button": "مشاركة",
      "share.whatsapp": "مشاركة عبر واتساب",
      "share.copyLink": "نسخ الرابط",
      "share.copied": "تم النسخ ✓",
      "share.copyFailed": "تعذر نسخ الرابط.",
      "share.failed": "تعذر مشاركة هذا المنتج.",
      "share.color": "اللون",
      "share.storage": "السعة",
      "share.price": "السعر",
      "checkout.greeting": "مرحبًا، أود طلب المنتجات التالية من المتجر:",
      "checkout.color": "اللون",
      "checkout.storage": "السعة",
      "checkout.condition": "الحالة",
      "checkout.quantity": "الكمية",
      "checkout.each": "للقطعة",
      "checkout.price": "السعر",
      "checkout.taxExcluded": " (غير شامل الضريبة)",
      "checkout.total": "الإجمالي",
      "condition.newName": "جديد",
      "condition.usedName": "مستعمل",
      "condition.openName": "علبة مفتوحة",
      "fab.open": "فتح الإجراءات السريعة",
      "fab.close": "إغلاق الإجراءات السريعة",
      "fab.languageArabic": "عربي",
      "fab.languageEnglish": "English",
      "fab.complaints": "الشكاوى والمقترحات",
      "fab.complaintsAria": "تواصل معنا للشكاوى والمقترحات",
      "fab.greeting": "مرحبًا، لدي شكوى أو اقتراح بخصوص مجموعة QSS.",
    },
  };

  let lang = "en";
  try {
    const saved = localStorage.getItem("qss_lang");
    if (saved === "en" || saved === "ar") lang = saved;
  } catch (error) {
    console.warn("Could not read the saved storefront language.", error);
  }

  function t(key, params = {}) {
    const template = dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
    return String(template).replace(/\{\{(\w+)\}\}/g, (_, name) =>
      String(params[name] ?? ""),
    );
  }

  function applyTranslations(root = document) {
    const elements = [];
    if (
      root instanceof Element &&
      root.matches(
        "[data-i18n], [data-i18n-placeholder], [data-i18n-aria-label], [data-i18n-title]",
      )
    ) {
      elements.push(root);
    }
    elements.push(
      ...root.querySelectorAll(
        "[data-i18n], [data-i18n-placeholder], [data-i18n-aria-label], [data-i18n-title]",
      ),
    );
    elements.forEach((element) => {
      if (element.dataset.i18n) element.textContent = t(element.dataset.i18n);
      if (element.dataset.i18nPlaceholder) {
        element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
      }
      if (element.dataset.i18nAriaLabel) {
        element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
      }
      if (element.dataset.i18nTitle) {
        element.setAttribute("title", t(element.dataset.i18nTitle));
      }
    });
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    applyTranslations();
  }

  function setLang(nextLang) {
    if (nextLang !== "en" && nextLang !== "ar") {
      throw new RangeError(`Unsupported storefront language: ${nextLang}`);
    }
    lang = nextLang;
    try {
      localStorage.setItem("qss_lang", lang);
    } catch (error) {
      console.warn("Could not persist the storefront language.", error);
    }
    applyLanguage();
    window.dispatchEvent(
      new CustomEvent("qss:languagechange", { detail: { lang } }),
    );
  }

  window.QSSI18n = {
    getLang: () => lang,
    setLang,
    t,
    applyTranslations,
  };

  applyLanguage();
})();
