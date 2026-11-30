/* =========================================================
   بيانات المتجر وموسوعة ألوان Apple الرسمية — products.js
   ========================================================= */
const CURRENCY = "EGP";

const COND = {
  new: "New",
  used: "Used",
  open: "Open box",
};

const APPLE_MODELS = {
  iphone: [
    // جيل X / XS / XR
    {
      name: "iPhone X",
      colors: [
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Silver", hex: "#e3e4e6" },
      ],
    },
    {
      name: "iPhone XR",
      colors: [
        { name: "Black", hex: "#1f2020" },
        { name: "White", hex: "#f5f5f0" },
        { name: "Blue", hex: "#4895d9" },
        { name: "Yellow", hex: "#f3d04e" },
        { name: "Coral", hex: "#ee6c56" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone XS",
      colors: [
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#f3dfc1" },
      ],
    },
    {
      name: "iPhone XS Max",
      colors: [
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#f3dfc1" },
      ],
    },

    // جيل 11 و SE 2
    {
      name: "iPhone 11",
      colors: [
        { name: "Black", hex: "#1f2020" },
        { name: "White", hex: "#f5f5f0" },
        { name: "Green", hex: "#aee1cd" },
        { name: "Yellow", hex: "#ffe681" },
        { name: "Purple", hex: "#d1cdda" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone 11 Pro",
      colors: [
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#f3dfc1" },
        { name: "Midnight Green", hex: "#4e5851" },
      ],
    },
    {
      name: "iPhone 11 Pro Max",
      colors: [
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#f3dfc1" },
        { name: "Midnight Green", hex: "#4e5851" },
      ],
    },
    {
      name: "iPhone SE (2nd gen)",
      colors: [
        { name: "Black", hex: "#1f2020" },
        { name: "White", hex: "#f5f5f0" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },

    // جيل 12
    {
      name: "iPhone 12",
      colors: [
        { name: "Black", hex: "#1f2020" },
        { name: "White", hex: "#f5f5f0" },
        { name: "Blue", hex: "#023e73" },
        { name: "Green", hex: "#d8efd3" },
        { name: "Purple", hex: "#b8afe6" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone 12 mini",
      colors: [
        { name: "Black", hex: "#1f2020" },
        { name: "White", hex: "#f5f5f0" },
        { name: "Blue", hex: "#023e73" },
        { name: "Green", hex: "#d8efd3" },
        { name: "Purple", hex: "#b8afe6" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone 12 Pro",
      colors: [
        { name: "Graphite", hex: "#4a4946" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#fcebd3" },
        { name: "Pacific Blue", hex: "#2d4e5c" },
      ],
    },
    {
      name: "iPhone 12 Pro Max",
      colors: [
        { name: "Graphite", hex: "#4a4946" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#fcebd3" },
        { name: "Pacific Blue", hex: "#2d4e5c" },
      ],
    },

    // جيل 13 و SE 3
    {
      name: "iPhone 13",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Blue", hex: "#39729b" },
        { name: "Pink", hex: "#faddd7" },
        { name: "Green", hex: "#394c38" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone 13 mini",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Blue", hex: "#39729b" },
        { name: "Pink", hex: "#faddd7" },
        { name: "Green", hex: "#394c38" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone 13 Pro",
      colors: [
        { name: "Graphite", hex: "#4a4946" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#fae7cf" },
        { name: "Sierra Blue", hex: "#9bb5ce" },
        { name: "Alpine Green", hex: "#576856" },
      ],
    },
    {
      name: "iPhone 13 Pro Max",
      colors: [
        { name: "Graphite", hex: "#4a4946" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#fae7cf" },
        { name: "Sierra Blue", hex: "#9bb5ce" },
        { name: "Alpine Green", hex: "#576856" },
      ],
    },
    {
      name: "iPhone SE (3rd gen)",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },

    // جيل 14
    {
      name: "iPhone 14",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Blue", hex: "#9bb5ce" },
        { name: "Purple", hex: "#e5ddea" },
        { name: "Yellow", hex: "#f9e479" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone 14 Plus",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Blue", hex: "#9bb5ce" },
        { name: "Purple", hex: "#e5ddea" },
        { name: "Yellow", hex: "#f9e479" },
        { name: "(PRODUCT)RED", hex: "#ba0c2f" },
      ],
    },
    {
      name: "iPhone 14 Pro",
      colors: [
        { name: "Space Black", hex: "#2e2d32" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#f4e8ce" },
        { name: "Deep Purple", hex: "#594f63" },
      ],
    },
    {
      name: "iPhone 14 Pro Max",
      colors: [
        { name: "Space Black", hex: "#2e2d32" },
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Gold", hex: "#f4e8ce" },
        { name: "Deep Purple", hex: "#594f63" },
      ],
    },

    // جيل 15
    {
      name: "iPhone 15",
      colors: [
        { name: "Black", hex: "#262729" },
        { name: "Blue", hex: "#d5e0e8" },
        { name: "Green", hex: "#d8e2d7" },
        { name: "Yellow", hex: "#f3eed8" },
        { name: "Pink", hex: "#f2d5da" },
      ],
    },
    {
      name: "iPhone 15 Plus",
      colors: [
        { name: "Black", hex: "#262729" },
        { name: "Blue", hex: "#d5e0e8" },
        { name: "Green", hex: "#d8e2d7" },
        { name: "Yellow", hex: "#f3eed8" },
        { name: "Pink", hex: "#f2d5da" },
      ],
    },
    {
      name: "iPhone 15 Pro",
      colors: [
        { name: "Black Titanium", hex: "#2f3033" },
        { name: "White Titanium", hex: "#e9e8e4" },
        { name: "Natural Titanium", hex: "#bab4a9" },
        { name: "Blue Titanium", hex: "#2f3948" },
      ],
    },
    {
      name: "iPhone 15 Pro Max",
      colors: [
        { name: "Black Titanium", hex: "#2f3033" },
        { name: "White Titanium", hex: "#e9e8e4" },
        { name: "Natural Titanium", hex: "#bab4a9" },
        { name: "Blue Titanium", hex: "#2f3948" },
      ],
    },

    // جيل 16 (بما فيها 16e)
    {
      name: "iPhone 16",
      colors: [
        { name: "Black", hex: "#262729" },
        { name: "White", hex: "#f4f4f2" },
        { name: "Pink", hex: "#f1a8c5" },
        { name: "Teal", hex: "#84b4b1" },
        { name: "Ultramarine", hex: "#6c82d6" },
      ],
    },
    {
      name: "iPhone 16 Plus",
      colors: [
        { name: "Black", hex: "#262729" },
        { name: "White", hex: "#f4f4f2" },
        { name: "Pink", hex: "#f1a8c5" },
        { name: "Teal", hex: "#84b4b1" },
        { name: "Ultramarine", hex: "#6c82d6" },
      ],
    },
    {
      name: "iPhone 16 Pro",
      colors: [
        { name: "Black Titanium", hex: "#2b2b2d" },
        { name: "White Titanium", hex: "#ecebe7" },
        { name: "Natural Titanium", hex: "#bfb9ae" },
        { name: "Desert Titanium", hex: "#cbb49f" },
      ],
    },
    {
      name: "iPhone 16 Pro Max",
      colors: [
        { name: "Black Titanium", hex: "#2b2b2d" },
        { name: "White Titanium", hex: "#ecebe7" },
        { name: "Natural Titanium", hex: "#bfb9ae" },
        { name: "Desert Titanium", hex: "#cbb49f" },
      ],
    },
    {
      name: "iPhone 16e",
      colors: [
        { name: "Black", hex: "#262729" },
        { name: "White", hex: "#f4f4f2" },
      ],
    },

    // جيل 17 + iPhone Air
    {
      name: "iPhone 17",
      colors: [
        { name: "Black", hex: "#262729" },
        { name: "White", hex: "#f4f4f2" },
        { name: "Mist Blue", hex: "#a7bfd4" },
        { name: "Sage", hex: "#a8b8a3" },
        { name: "Lavender", hex: "#c8bfd9" },
      ],
    },
    {
      name: "iPhone Air",
      colors: [
        { name: "Space Black", hex: "#252629" },
        { name: "Cloud White", hex: "#f3f3f0" },
        { name: "Light Gold", hex: "#e9decb" },
        { name: "Sky Blue", hex: "#b8d2e6" },
      ],
    },
    {
      name: "iPhone 17 Pro",
      colors: [
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Cosmic Orange", hex: "#d96b38" },
        { name: "Deep Blue", hex: "#243954" },
      ],
    },
    {
      name: "iPhone 17 Pro Max",
      colors: [
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Cosmic Orange", hex: "#d96b38" },
        { name: "Deep Blue", hex: "#243954" },
      ],
    },

    // جيل 18 (قابل للتعديل وإضافة ألوان جديدة من الداشبورد)
    {
      name: "iPhone 18",
      colors: [
        { name: "Black", hex: "#262729" },
        { name: "White", hex: "#f4f4f2" },
        { name: "Sky Blue", hex: "#9cbcd9" },
        { name: "Sage", hex: "#9fb59e" },
        { name: "Pink", hex: "#f0c4d1" },
      ],
    },
    {
      name: "iPhone 18 Pro",
      colors: [
        { name: "Black Titanium", hex: "#2b2b2d" },
        { name: "Silver Titanium", hex: "#e4e5e7" },
        { name: "Natural Titanium", hex: "#bfb9ae" },
        { name: "Deep Blue", hex: "#243954" },
      ],
    },
    {
      name: "iPhone 18 Pro Max",
      colors: [
        { name: "Black Titanium", hex: "#2b2b2d" },
        { name: "Silver Titanium", hex: "#e4e5e7" },
        { name: "Natural Titanium", hex: "#bfb9ae" },
        { name: "Deep Blue", hex: "#243954" },
      ],
    },
  ],

  ipad: [
    {
      name: "iPad Pro M4",
      colors: [
        { name: "Space Black", hex: "#2a2b2e" },
        { name: "Silver", hex: "#e3e4e6" },
      ],
    },
    {
      name: "iPad Air M2",
      colors: [
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Purple", hex: "#d1cdda" },
        { name: "Blue", hex: "#9bb5ce" },
      ],
    },
    {
      name: "iPad (10th gen)",
      colors: [
        { name: "Silver", hex: "#e3e4e6" },
        { name: "Blue", hex: "#4895d9" },
        { name: "Pink", hex: "#f1a8c5" },
        { name: "Yellow", hex: "#f3d04e" },
      ],
    },
    {
      name: "iPad mini (A17 Pro)",
      colors: [
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Purple", hex: "#d1cdda" },
        { name: "Blue", hex: "#9bb5ce" },
      ],
    },
  ],

  watch: [
    {
      name: "Apple Watch Ultra 2",
      colors: [
        { name: "Natural Titanium", hex: "#bfb9ae" },
        { name: "Black Titanium", hex: "#2b2b2d" },
      ],
    },
    {
      name: "Apple Watch Series 10",
      colors: [
        { name: "Jet Black", hex: "#18191b" },
        { name: "Rose Gold", hex: "#e6c7be" },
        { name: "Silver", hex: "#e3e4e6" },
      ],
    },
    {
      name: "Apple Watch SE",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Silver", hex: "#e3e4e6" },
      ],
    },
  ],

  audio: [
    {
      name: "AirPods Pro (2nd gen)",
      colors: [{ name: "White", hex: "#f5f5f7" }],
    },
    {
      name: "AirPods 4",
      colors: [{ name: "White", hex: "#f5f5f7" }],
    },
    {
      name: "AirPods Max",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Blue", hex: "#7c9ab5" },
        { name: "Purple", hex: "#b8afe6" },
        { name: "Orange", hex: "#e08e6d" },
      ],
    },
  ],

  mac: [
    {
      name: "MacBook Air M3",
      colors: [
        { name: "Midnight", hex: "#1c2026" },
        { name: "Starlight", hex: "#f5f2eb" },
        { name: "Space Gray", hex: "#4a4d50" },
        { name: "Silver", hex: "#e3e4e6" },
      ],
    },
    {
      name: "MacBook Pro M4",
      colors: [
        { name: "Space Black", hex: "#252629" },
        { name: "Silver", hex: "#e3e4e6" },
      ],
    },
  ],

  acc: [
    {
      name: "Apple 20W USB-C Adapter",
      colors: [{ name: "White", hex: "#f5f5f7" }],
    },
    {
      name: "MagSafe Charger",
      colors: [{ name: "Silver", hex: "#e3e4e6" }],
    },
  ],
};

const DEFAULT_CATEGORIES = [
  { id: "iphone", label: "iPhone", visible: true },
  { id: "ipad", label: "iPad", visible: true },
  { id: "watch", label: "Watch", visible: true },
  { id: "audio", label: "AirPods", visible: true },
  { id: "mac", label: "Mac", visible: true },
  { id: "acc", label: "Accessories", visible: true },
];

const DEFAULT_MODEL_MEDIA = {};

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    cat: "iphone",
    model: "iPhone 16 Pro Max",
    name: "iPhone 16 Pro Max",
    tag: "FLAGSHIP",
    desc: "A18 Pro chip, 6.9-inch Super Retina XDR display, and Camera Control.",
    condition: "new",
    grade: "",
    storage: "256GB",
    battery: null,
    price: 68500,
    stock: 3,
    type: "phone",
    color: { name: "Desert Titanium", hex: "#cbb49f" },
    specs: ["A18 Pro", "6.9″ OLED", "1 Year Warranty"],
    visible: true,
    featured: true,
  },
  {
    id: "p2",
    cat: "iphone",
    model: "iPhone 13",
    name: "iPhone 13",
    tag: "CLEAN UNIT",
    desc: "Original parts, clean frame, tested and verified by QSS Group.",
    condition: "used",
    grade: "A+",
    storage: "128GB",
    battery: 94,
    price: 26500,
    stock: 1,
    type: "phone",
    color: { name: "Blue", hex: "#39729b" },
    specs: ["A15 Bionic", "Face ID OK", "Original Screen"],
    visible: true,
    featured: false,
  },
  {
    id: "p3",
    cat: "iphone",
    model: "iPhone 13",
    name: "iPhone 13",
    tag: "BEST VALUE",
    desc: "Great daily driver with original battery and full QSS inspection.",
    condition: "used",
    grade: "A",
    storage: "128GB",
    battery: 87,
    price: 24800,
    stock: 1,
    type: "phone",
    color: { name: "Midnight", hex: "#1c2026" },
    specs: ["A15 Bionic", "All Sensors OK"],
    visible: true,
    featured: false,
  },
  {
    id: "p4",
    cat: "iphone",
    model: "iPhone 13",
    name: "iPhone 13",
    tag: "256GB",
    desc: "Double storage capacity, Starlight finish, ready for immediate pickup.",
    condition: "used",
    grade: "A+",
    storage: "256GB",
    battery: 91,
    price: 27900,
    stock: 1,
    type: "phone",
    color: { name: "Starlight", hex: "#f5f2eb" },
    specs: ["A15 Bionic", "256 GB", "Clean Body"],
    visible: true,
    featured: false,
  },
  {
    id: "p5",
    cat: "ipad",
    model: "iPad Pro M4",
    name: "iPad Pro M4",
    tag: "ULTRA THIN",
    desc: "Tandem OLED Ultra Retina XDR display powered by Apple M4.",
    condition: "open",
    grade: "A+",
    storage: "256GB",
    battery: 100,
    price: 52000,
    stock: 2,
    type: "tablet",
    color: { name: "Space Black", hex: "#2a2b2e" },
    specs: ["M4 Chip", "11″ OLED"],
    visible: true,
    featured: false,
  },
  {
    id: "p6",
    cat: "watch",
    model: "Apple Watch Ultra 2",
    name: "Apple Watch Ultra 2",
    tag: "TITANIUM",
    desc: "49mm aerospace-grade titanium case with dual-frequency GPS.",
    condition: "used",
    grade: "A+",
    storage: "64GB",
    battery: 96,
    price: 31000,
    stock: 1,
    type: "watch",
    color: { name: "Natural Titanium", hex: "#bfb9ae" },
    specs: ["49mm", "3000 nits"],
    visible: true,
    featured: false,
  },
  {
    id: "p7",
    cat: "audio",
    model: "AirPods Pro (2nd gen)",
    name: "AirPods Pro (2nd gen)",
    tag: "USB-C",
    desc: "Adaptive Audio, Active Noise Cancellation, and MagSafe USB-C case.",
    condition: "new",
    grade: "",
    storage: "",
    battery: null,
    price: 11200,
    stock: 5,
    type: "buds",
    color: { name: "White", hex: "#f5f5f7" },
    specs: ["H2 Chip", "ANC", "USB-C"],
    visible: true,
    featured: false,
  },
];
