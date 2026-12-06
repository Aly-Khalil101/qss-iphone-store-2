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
      "trust.founderTitle": "Founder of QSS Store: Ryad Mohamed",
      "trust.founderLink": "Meet the Founder",
      "footer.copyright": "© 2026 QSS Store. All rights reserved.",
      "footer.developedBy": "Developed by ",
      "footer.developerName": "Aly Khalil",
      "footer.developerAria": "Contact Aly Khalil on WhatsApp",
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
      "nav.about": "عننا",
      "nav.contact": "كلمنا",
      "nav.main": "القائمة الرئيسية",
      "nav.logoHome": "ارجع لمجموعة QSS",
      "nav.openSearch": "افتح البحث",
      "nav.closeSearch": "اقفل البحث",
      "nav.searchPlaceholder": "دوّر على أجهزة...",
      "nav.searchLabel": "دوّر على أجهزة",
      "nav.toggleTheme": "غيّر المظهر",
      "nav.openCart": "افتح السلة",
      "nav.menu": "القائمة",
      "hero.ready": "جاهز؟",
      "hero.title": "اختار جهازك الجديد.",
      "hero.lead": "اختار الجهاز اللي يناسبك.",
      "hero.shoppingNow": "بيتسوقوا دلوقتي",
      "store.errorTitle": "مش قادرين نحمّل المتجر",
      "store.errorMessage": "اتأكد من اتصالك بالإنترنت وجرب تاني.",
      "common.retry": "جرّب تاني",
      "common.loading": "بنحمّل...",
      "sort.label": "رتّب المنتجات",
      "sort.default": "الترتيب العادي",
      "sort.priceAsc": "السعر: من الأقل للأعلى",
      "sort.priceDesc": "السعر: من الأعلى للأقل",
      "sort.battery": "الأعلى في البطارية",
      "layout.grid": "شبكة",
      "layout.slides": "عرض الشرائح",
      "layout.switchGrid": "حوّل لعرض الشبكة",
      "layout.switchSlides": "حوّل لعرض الشرائح",
      "category.all": "الكل",
      "category.iphone": "آيفون",
      "category.ipad": "آيباد",
      "category.watch": "ساعات",
      "category.audio": "سماعات",
      "category.acc": "إكسسوارات",
      "category.accessories": "إكسسوارات",
      "category.mac": "ماك",
      "category.laptop": "لابتوبات",
      "category.all.iphone": "كل أجهزة آيفون ({{count}})",
      "category.all.ipad": "كل أجهزة آيباد ({{count}})",
      "category.all.watch": "كل الساعات ({{count}})",
      "category.all.audio": "كل السماعات ({{count}})",
      "category.all.acc": "كل الإكسسوارات ({{count}})",
      "category.all.accessories": "كل الإكسسوارات ({{count}})",
      "category.all.mac": "كل أجهزة ماك ({{count}})",
      "category.all.other": "كل {{category}} ({{count}})",
      "shop.heading": "كل المنتجات",
      "shop.searchResults": "نتايج البحث",
      "shop.results": "نتايج البحث عن «{{query}}» ({{count}})",
      "shop.result": "نتيجة واحدة عن «{{query}}»",
      "shop.devices": "{{count}} أجهزة",
      "shop.device": "جهاز واحد",
      "shop.categoriesLabel": "الأقسام",
      "shop.modelsLabel": "موديلات الأجهزة",
      "shop.modelFilter": "اختار موديل",
      "shop.pagesLabel": "صفحات المنتجات",
      "pagination.previous": "الصفحة اللي قبلها",
      "pagination.next": "الصفحة اللي بعدها",
      "shop.noResults": "مفيش أجهزة مطابقة.",
      "shop.showAll": "اعرض كل الأجهزة",
      "trust.original": "أجهزة أصلية",
      "trust.originalText": "أجهزة أصلية مقفولة ومتراجعة كويس.",
      "trust.warranty": "الضمان علينا",
      "trust.warrantyText": "ضمان من المتجر مع كل جهاز.",
      "trust.support": "دعم سريع",
      "trust.supportText": "معاك قبل ما تشتري وبعدها.",
      "trust.founderTitle": "مؤسس QSS Store: رياض محمد",
      "trust.founderLink": "تعرف على المؤسس",
      "footer.copyright": "© 2026 QSS Store. جميع الحقوق محفوظة.",
      "footer.developedBy": "تصميم وتطوير: ",
      "footer.developerName": "علي خليل",
      "footer.developerAria": "تواصل مع علي خليل على واتساب",
      "product.soldOut": "خلصان حالياً",
      "product.outOfStock": "خلصان حالياً",
      "product.addToCart": "ضيف للسلة",
      "product.onlyLeft": "فاضل {{count}} بس",
      "product.exclTax": "السعر مش شامل الضريبة",
      "product.chooseColor": "اختار اللون",
      "product.chooseStorage": "اختار المساحة",
      "product.batteryHealth": "البطارية حالتها {{percent}}٪",
      "product.storage": "المساحة",
      "product.inStock": "متاح: {{count}}",
      "product.color": "اللون",
      "product.price": "السعر",
      "product.featured": "اختيار مميز",
      "product.viewDetails": "شوف التفاصيل",
      "product.deviceViews": "صور الجهاز",
      "product.angle": "زاوية {{count}}",
      "product.viewAlt": "صورة {{count}} لـ {{name}}",
      "product.battery": "البطارية {{percent}}٪",
      "product.person": "شخص",
      "product.people": "أشخاص",
      "product.viewing": "بيشوفوا المنتج ده",
      "product.rightNow": "دلوقتي",
      "product.onlyOneAvailable": " · فاضل جهاز واحد بس",
      "product.defaultDescription":
        "جهاز أصلي فحصناه واتأكدنا منه في مجموعة QSS.",
      "condition.new": "جديد",
      "condition.open": "علبته مفتوحة",
      "cart.label": "سلة المشتريات",
      "cart.title": "سلة المشتريات",
      "cart.close": "اقفل السلة",
      "cart.empty": "السلة فاضية. ضيف جهاز وابدأ تسوق.",
      "cart.total": "الإجمالي",
      "cart.checkout": "كمل الطلب",
      "cart.less": "قلل الكمية",
      "cart.more": "زوّد الكمية",
      "cart.remove": "احذف",
      "toast.onlyAvailable": "فاضل {{count}} بس في المخزون",
      "toast.added": "اتضاف {{name}}{{summary}} للسلة",
      "toast.whatsappMissing": "رقم WhatsApp بتاع المتجر لسه مش متسجل.",
      "toast.checkoutSent": "طلبك اتبعت والسلة فضيت.",
      "modal.close": "اقفل التفاصيل",
      "share.button": "شارك المنتج",
      "share.whatsapp": "شارك على WhatsApp",
      "share.copyLink": "انسخ الرابط",
      "share.copied": "تم نسخ الرابط ✓",
      "share.copyFailed": "مش قادرين ننسخ الرابط.",
      "share.failed": "مش قادرين نشارك المنتج ده.",
      "share.color": "اللون",
      "share.storage": "المساحة",
      "share.price": "السعر",
      "checkout.greeting": "أهلاً، عايز أطلب المنتجات دي من المتجر:",
      "checkout.color": "اللون",
      "checkout.storage": "المساحة",
      "checkout.condition": "الحالة",
      "checkout.quantity": "الكمية",
      "checkout.each": "للقطعة",
      "checkout.price": "السعر",
      "checkout.taxExcluded": " (السعر مش شامل الضريبة)",
      "checkout.total": "الإجمالي",
      "condition.newName": "جديد",
      "condition.usedName": "مستعمل",
      "condition.openName": "علبته مفتوحة",
      "fab.open": "افتح الاختصارات",
      "fab.close": "اقفل الاختصارات",
      "fab.languageArabic": "عربي",
      "fab.languageEnglish": "English",
      "fab.complaints": "ابعت شكوى أو اقتراح",
      "fab.complaintsAria": "كلمنا لو عندك شكوى أو اقتراح",
      "fab.greeting": "أهلاً، عندي شكوى أو اقتراح بخصوص مجموعة QSS.",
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
