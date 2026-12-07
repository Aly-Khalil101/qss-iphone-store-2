/* =========================================================
   رسومات الأجهزة الـ SVG وأيقونة البطارية — art.js
   ========================================================= */
const ART = {
  phone: `<svg viewBox="0 0 180 340" fill="none" aria-hidden="true">
    <rect x="14" y="8" width="152" height="324" rx="34" fill="var(--c,#2a86d8)" stroke="url(#metal)" stroke-width="5"/>
    <rect x="22" y="16" width="136" height="308" rx="28" fill="#070d1d"/>
    <rect x="22" y="16" width="136" height="308" rx="28" fill="url(#gl)"/>
    <rect x="64" y="26" width="52" height="14" rx="7" fill="#000"/>
    <circle cx="104" cy="33" r="3" fill="#1b3a6b"/>
    <rect x="70" y="314" width="40" height="4" rx="2" fill="#fff" fill-opacity=".45"/>
  </svg>`,

  tablet: `<svg viewBox="0 0 240 310" fill="none" aria-hidden="true">
    <rect x="12" y="10" width="216" height="290" rx="24" fill="var(--c,#2a86d8)" stroke="url(#metal)" stroke-width="5"/>
    <rect x="22" y="20" width="196" height="270" rx="16" fill="#070d1d"/>
    <rect x="22" y="20" width="196" height="270" rx="16" fill="url(#gl)"/>
    <circle cx="120" cy="15" r="2.5" fill="#1b3a6b"/>
    <rect x="96" y="280" width="48" height="4" rx="2" fill="#fff" fill-opacity=".4"/>
  </svg>`,

  watch: `<svg viewBox="0 0 180 300" fill="none" aria-hidden="true">
    <path d="M58 14h64l8 54H50l8-54Z" fill="#1a2234"/>
    <path d="M50 232h80l-8 54H58l-8-54Z" fill="#1a2234"/>
    <rect x="34" y="64" width="112" height="172" rx="32" fill="var(--c,#bfb9ae)" stroke="url(#metal)" stroke-width="5"/>
    <rect x="44" y="74" width="92" height="152" rx="24" fill="#070d1d"/>
    <rect x="44" y="74" width="92" height="152" rx="24" fill="url(#gl)"/>
    <rect x="148" y="114" width="7" height="28" rx="3.5" fill="url(#metal)"/>
    <rect x="148" y="152" width="5" height="36" rx="2.5" fill="url(#metal)"/>
  </svg>`,

  buds: `<svg viewBox="0 0 220 220" fill="none" aria-hidden="true">
    <rect x="34" y="34" width="152" height="152" rx="44" fill="var(--c,#f5f5f7)" stroke="url(#metal)" stroke-width="4"/>
    <rect x="34" y="34" width="152" height="152" rx="44" fill="url(#gl)"/>
    <line x1="36" y1="92" x2="184" y2="92" stroke="#000" stroke-opacity=".18" stroke-width="2.5"/>
    <circle cx="110" cy="124" r="4.5" fill="#22c55e"/>
  </svg>`,

  laptop: `<svg viewBox="0 0 320 210" fill="none" aria-hidden="true">
    <rect x="36" y="16" width="248" height="156" rx="14" fill="var(--c,#252629)" stroke="url(#metal)" stroke-width="4"/>
    <rect x="44" y="24" width="232" height="140" rx="8" fill="#070d1d"/>
    <rect x="44" y="24" width="232" height="140" rx="8" fill="url(#gl)"/>
    <rect x="146" y="24" width="28" height="7" rx="3.5" fill="#000"/>
    <path d="M12 172h296l-10 14H22l-10-14Z" fill="url(#metal)"/>
    <rect x="136" y="172" width="48" height="4" rx="2" fill="#000" fill-opacity=".25"/>
  </svg>`,

  charger: `<svg viewBox="0 0 200 220" fill="none" aria-hidden="true">
    <rect x="52" y="54" width="96" height="118" rx="24" fill="var(--c,#f5f5f7)" stroke="url(#metal)" stroke-width="4"/>
    <rect x="52" y="54" width="96" height="118" rx="24" fill="url(#gl)"/>
    <rect x="74" y="24" width="10" height="32" rx="4" fill="url(#metal)"/>
    <rect x="116" y="24" width="10" height="32" rx="4" fill="url(#metal)"/>
    <rect x="88" y="150" width="24" height="7" rx="3.5" fill="#1e293b"/>
  </svg>`,
};

function artOf(p) {
  if (p && p.image) {
    const image = window.store?.safeImageUrl(p.image);
    if (image) {
      const escapedImage = window.store.escapeHTML(image);
      const escapedName = window.store.escapeHTML(p.rawName ?? p.name ?? "");
      return `<img src="${escapedImage}" alt="${escapedName}" loading="lazy" decoding="async" />`;
    }
  }
  const key = p?.type === "labtop" ? "laptop" : p?.type;
  return ART[key] || ART.phone;
}

function batteryLevel(pct) {
  const n = Number(pct) || 0;
  if (n >= 85) return "good";
  if (n >= 70) return "mid";
  return "low";
}

function batteryIcon(pct) {
  const n = Math.max(0, Math.min(100, Number(pct) || 0));
  const w = Math.max(2, Math.round((n / 100) * 18));
  return `<svg viewBox="0 0 26 13" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="21" height="11" rx="3" stroke="currentColor" stroke-width="1.6"/>
    <rect x="23" y="4" width="2" height="5" rx="1" fill="currentColor"/>
    <rect x="2.8" y="2.8" width="${w}" height="7.4" rx="1.5" fill="currentColor"/>
  </svg>`;
}
