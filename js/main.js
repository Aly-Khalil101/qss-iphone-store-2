const MIN_TIME = 2400; // وقت تجميع قطع اللوجو
const FLY_DURATION = 850; // مدة طيران اللوجو لمكانه في الـ Navbar
const FAILSAFE_TIME = 3000; // أمان لو حصل أي مشكلة

const preloader = document.getElementById("preloader");
const brandLogo = document.getElementById("brand-logo");
const navLogoSlot = document.getElementById("nav-logo-slot");
const navbar = document.getElementById("navbar");

// عناصر البحث
const searchBox = document.getElementById("search-box");
const searchToggle = document.getElementById("search-toggle");
const searchInput = document.getElementById("search-input");
const searchClose = document.getElementById("search-close");

// حدود التفاحة + الورقة + QSS جوه الـ viewBox الأصلي (0 0 500 500)
const VIEWBOX = 500;
const APPLE_BOX = { x: 120, y: 55, width: 262, height: 293 };

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let docked = false;

/* ---------- 1) تثبيت اللوجو في الـ Navbar ---------- */
function finishDocking() {
  if (docked) return;
  docked = true;

  const brandText = brandLogo.querySelector(".brand");
  if (brandText) brandText.remove();

  brandLogo.setAttribute(
    "viewBox",
    `${APPLE_BOX.x} ${APPLE_BOX.y} ${APPLE_BOX.width} ${APPLE_BOX.height}`,
  );

  brandLogo.style.transition = "none";
  brandLogo.style.transform = "";
  brandLogo.removeAttribute("style");
  brandLogo.classList.add("docked");

  navLogoSlot.appendChild(brandLogo);
  preloader.remove();
  document.body.classList.remove("loading");
}

/* ---------- 2) طيران اللوجو (FLIP) ---------- */
function dockLogoIntoNavbar() {
  window.scrollTo(0, 0);

  const first = brandLogo.getBoundingClientRect();
  const slot = navLogoSlot.getBoundingClientRect();

  const appleW = (APPLE_BOX.width / VIEWBOX) * first.width;
  const offsetX = (APPLE_BOX.x / VIEWBOX) * first.width;
  const offsetY = (APPLE_BOX.y / VIEWBOX) * first.height;

  const scale = slot.width / appleW;
  const deltaX = slot.left - first.left - offsetX * scale;
  const deltaY = slot.top - first.top - offsetY * scale;

  preloader.classList.add("flying");

  if (reduceMotion.matches) {
    finishDocking();
    return;
  }

  brandLogo.style.transition = `transform ${FLY_DURATION}ms cubic-bezier(0.65, 0, 0.35, 1)`;
  brandLogo.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${scale})`;

  brandLogo.addEventListener("transitionend", finishDocking, { once: true });
  setTimeout(finishDocking, FLY_DURATION + 150);
}

/* ---------- 3) تشغيل الـ Preloader ---------- */
async function runPreloader() {
  try {
    await document.fonts.load('900 112px "Montserrat"', "QSS GROUP");
  } catch (e) {}

  preloader.classList.add("fonts-ready");
  const animStart = performance.now();

  await new Promise((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", resolve);
  });

  const remaining = Math.max(0, MIN_TIME - (performance.now() - animStart));
  setTimeout(dockLogoIntoNavbar, remaining);
  setTimeout(finishDocking, remaining + FLY_DURATION + FAILSAFE_TIME);
}

runPreloader();

/* ---------- 4) قائمة الموبايل + Chosen Highlight ---------- */
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");
const navLinkItems = document.querySelectorAll(".nav-link");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  if (open) closeSearch();
}

function setActiveLink(href) {
  navLinkItems.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === href);
  });
}

navToggle.addEventListener("click", () => {
  setMenu(!navLinks.classList.contains("open"));
});

navLinks.addEventListener("click", (e) => {
  const link = e.target.closest(".nav-link");
  if (!link) return;
  setActiveLink(link.getAttribute("href"));
  setMenu(false);
});

navLogoSlot.addEventListener("click", () => setActiveLink("#home"));

/* ---------- 5) Expandable Search Bar (Ready to write) ---------- */
function openSearch() {
  setMenu(false);
  searchBox.classList.add("open");
  navbar.classList.add("search-active");
  searchToggle.setAttribute("aria-expanded", "true");
  searchInput.focus();
}

function closeSearch() {
  searchBox.classList.remove("open");
  navbar.classList.remove("search-active");
  searchToggle.setAttribute("aria-expanded", "false");
  searchInput.blur();
}

searchToggle.addEventListener("click", () => {
  if (!searchBox.classList.contains("open")) {
    openSearch();
  } else if (searchInput.value.trim() !== "") {
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  } else {
    closeSearch();
  }
});

searchClose.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.dispatchEvent(new Event("input"));
  closeSearch();
});

searchBox.addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    setMenu(false);
    if (searchBox.classList.contains("open")) closeSearch();
  }
});

document.addEventListener("click", (e) => {
  if (
    searchBox.classList.contains("open") &&
    !searchBox.contains(e.target) &&
    searchInput.value.trim() === ""
  ) {
    closeSearch();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) setMenu(false);
});

/* ---------- 6) Scroll Spy للينكات الـ Navbar ---------- */
const sections = ["home", "products", "about", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

window.addEventListener(
  "scroll",
  () => {
    const scrollPos = window.scrollY + 140;
    for (let i = sections.length - 1; i >= 0; i--) {
      if (scrollPos >= sections[i].offsetTop) {
        setActiveLink("#" + sections[i].id);
        break;
      }
    }
  },
  { passive: true },
);
