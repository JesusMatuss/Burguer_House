/* ==========================================================================
   Burguer House — app.js
   Vanilla JS · catálogo · buscador · tasa BCV · carrito persistente · WhatsApp
   ========================================================================== */
(() => {
  "use strict";

  /* ========================================================================
     1. CONFIGURACIÓN — edita solo esta sección
     ======================================================================== */
  const CONFIG = {
    /**
     * Número de WhatsApp para recibir pedidos.
     * Formato: código de país + número, SIN "+", espacios, guiones ni ceros iniciales.
     * Ejemplo Venezuela: 584120000000  (58 + 4120000000)
     */
    whatsappNumber: "584120000000",
    /** Valor que dispara el aviso "configura tu número" mientras no lo cambies. */
    whatsappPlaceholder: "584120000000",

    /**
     * Logo real. Guarda tu imagen junto a index.html (ej. "logo.png") y escribe
     * aquí la ruta. Déjalo vacío ("") para usar el logo vectorial de respaldo.
     */
    logoSrc: "",

    /** Clave de localStorage para carrito, tasa y datos de entrega. */
    storageKey: "burguerHouse.v2",

    /** API pública (sin clave) usada por el botón "Actualizar tasa BCV del día". */
    bcvApiUrl: "https://ve.dolarapi.com/v1/dolares",
  };

  /* ========================================================================
     2. ICONOS (SVG inline, sin dependencias)
     ======================================================================== */
  const S = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    flame: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/></svg>',
    search: `<svg viewBox="0 0 24 24" ${S}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.3 11h10.3l2.2-8H6.2"/><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/></svg>`,
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    "chevron-left": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></svg>',
    "chevron-right": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m10 6 6 6-6 6"/></svg>',
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" ${S}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>`,
    note: `<svg viewBox="0 0 24 24" ${S}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" ${S}><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>`,
    store: `<svg viewBox="0 0 24 24" ${S}><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9v11h18V9"/><path d="M3 9c0 1.5 1.3 2.5 3 2.5S9 10.5 9 9c0 1.5 1.3 2.5 3 2.5s3-1 3-2.5c0 1.5 1.3 2.5 3 2.5s3-1 3-2.5"/><path d="M9 20v-6h6v6"/></svg>`,
    scooter: `<svg viewBox="0 0 24 24" ${S}><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M8.5 17h7"/><path d="M15 17l-2-9h-3"/><path d="M13 8h4l1 6"/></svg>`,
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41"/></svg>',
    all: `<svg viewBox="0 0 24 24" ${S}><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>`,
    hamburguesas: `<svg viewBox="0 0 24 24" ${S}><path d="M4 10a8 5.5 0 0 1 16 0z"/><path d="M3 13.5h18"/><path d="M4.5 16.5h15"/><path d="M5 16.5h14v1a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 17.5z"/></svg>`,
    "perros-calientes": `<svg viewBox="0 0 24 24" ${S}><path d="M4 9.5 18.5 5a2.2 2.2 0 0 1 2.7 1.6 2.2 2.2 0 0 1-1.6 2.7L5.1 13.8A2.2 2.2 0 0 1 2.4 12.2 2.2 2.2 0 0 1 4 9.5z"/><path d="M5.5 15.5 20 11"/><path d="M6.5 17.5 21 13"/></svg>`,
    especialidades: `<svg viewBox="0 0 24 24" ${S}><path d="M4 17h16v3H4z"/><path d="M5 17V9h14v8"/><path d="M9 9V5M15 9V5"/><path d="M12 14c1.2-1.4 2.4-2.4 2.4-3.8A2.4 2.4 0 0 0 12 7.8a2.4 2.4 0 0 0-2.4 2.4c0 1.4 1.2 2.4 2.4 3.8z"/></svg>`,
    combos: `<svg viewBox="0 0 24 24" ${S}><path d="M12 3 3 7.5l9 4.5 9-4.5z"/><path d="M3 7.5v9l9 4.5 9-4.5v-9"/><path d="M12 12v9"/></svg>`,
    "papas-fritas": `<svg viewBox="0 0 24 24" ${S}><path d="M7 10h10l-1.5 10h-7z"/><path d="M9.5 10V4.5M12 10V3M14.5 10V5"/></svg>`,
  };

  /* ========================================================================
     3. CATÁLOGO (datos exactos del menú)
     ------------------------------------------------------------------------
     · foto:    ID de foto de demostración (Unsplash). Para usar una foto propia,
                añade `image: "fotos/clasica.jpg"` al producto (tiene prioridad).
     · opciones: grupos configurables (proteínas, variantes, extras…).
                Estructura reutilizable:
                { id, titulo, tipo: "single" | "multi", min, max,
                  prefijo: "Sin ",              // opcional, para "quitar ingredientes"
                  items: ["Carne", ...]         // o [{ label: "Extra queso", precio: 0.5 }]
                }
                Un producto CON opciones abre el modal de personalización antes
                de agregarse al carrito. Sin opciones, el "+" agrega directo.
     ======================================================================== */
  const CATEGORIES = [
    { id: "hamburguesas", label: "Hamburguesas" },
    { id: "perros-calientes", label: "Perros Calientes" },
    { id: "especialidades", label: "Especialidades" },
    { id: "combos", label: "Combos" },
    { id: "papas-fritas", label: "Papas Fritas" },
  ];

  const PROTEINAS = ["Carne", "Pollo", "Chorizo"];

  const MENU_ITEMS = [
    // --- Hamburguesas ---
    { id: "hb-clasica", category: "hamburguesas", name: "Clásica", price: 4.6, foto: "1615996006141-6356067b9145", desc: "Carne, Huevo, Jamón, Lechuga, Tomate, Cebolla, Queso Amarillo y Papa Rallada." },
    { id: "hb-especial", category: "hamburguesas", name: "Especial", price: 6.8, foto: "1571091718767-18b5b1457add", desc: "Carne o Pollo o Chorizo, Jamón, Tres tipos de quesos, Aguacate, Lechuga, Tomate y Cebolla.",
      opciones: [
        { id: "proteina", titulo: "Elige una proteína", tipo: "single", min: 1, max: 1, items: PROTEINAS },
      ] },
    { id: "hb-doble", category: "hamburguesas", name: "Doble", price: 10, foto: "1553979459-d2229ba7433b", desc: "Doble Carne, Tocineta, Queso Fundido, Aderezos y Papas Fritas." },
    { id: "hb-super", category: "hamburguesas", name: "Super", price: 13, foto: "1568901346375-23c9450c58cd", desc: "Chuleta, Pollo, Carne, Chorizo, Tocineta, Huevo, Jamón, Aguacate, Tres tipos de quesos, Lechuga, Tomate, Cebolla y Papas Fritas." },
    { id: "hb-chuleton", category: "hamburguesas", name: "Chuletón", price: 10, foto: "1550317138-10000687a72b", desc: "Chuleta, Tocineta, Huevo, Jamón, Aguacate, Tres tipos de quesos, Lechuga, Tomate, Cebolla y Papas Fritas." },
    { id: "hb-mixta", category: "hamburguesas", name: "Mixta", price: 10, foto: "1586190848861-99aa4a171e90", desc: "Carne o Pollo o Chorizo, Tocineta, Huevo, Jamón, Aguacate, Tres tipos de quesos, Lechuga, Tomate, Cebolla y Papas Fritas.",
      opciones: [
        { id: "proteina", titulo: "Elige dos proteínas", tipo: "multi", min: 2, max: 2, items: PROTEINAS },
      ] },
    { id: "hb-mini-crispy", category: "hamburguesas", name: "Mini Pollo Crispy", price: 6.8, foto: "1619290463523-6d18f6a6b220", desc: "Pollo Crispy, Tocineta, Queso Facilita, Lechuga, Tomate, Aderezo de la Casa y Papas Fritas." },
    { id: "hb-crispy-especial", category: "hamburguesas", name: "Pollo Crispy Especial", price: 7.8, foto: "1572802419224-296b0aeee0d9", desc: "Pollo Crispy, Tocineta, Queso Facilita, Lechuga, Tomate, Aderezo de la Casa y Papas Fritas." },
    { id: "hb-crispy-doble", category: "hamburguesas", name: "Pollo Crispy Doble", price: 10, foto: "1615297928064-24977384d0da", desc: "Pollo Crispy, Tocineta, Queso Facilita, Lechuga, Tomate, Aderezo de la Casa y Papas Fritas." },

    // --- Perros Calientes ---
    { id: "pc-clasico", category: "perros-calientes", name: "Clásico", price: 2.4, foto: "1678033382919-fa907632fdda", desc: "Salchicha Polaca, Papa Rallada, Repollo, Cebolla, Queso Amarillo y sus Salsas." },
    { id: "pc-especial", category: "perros-calientes", name: "Especial", price: 4.6, foto: "1721648373511-fb220d7f043f", desc: "Salchicha Polaca, Papa Rallada, Repollo, Cebolla, Jamón, Huevos, Tocineta, Queso Amarillo, Aguacate y sus Salsas." },
    { id: "pc-jumbo", category: "perros-calientes", name: "Jumbo", price: 9, foto: "1612392166886-ee8475b03af2", desc: "Doble Salchicha Polaca, Aguacate, Papa Rallada y Papas Fritas, Repollo, Cebolla, Jamón, Huevos, Tocineta, Queso Amarillo y sus Salsas." },
    { id: "pc-parrillero", category: "perros-calientes", name: "Parrillero", price: 9.8, foto: "1638368593249-7cadb261e8b3", desc: "Carne, Chorizo, Pollo, Papa Rallada y Papas Fritas, Repollo, Aguacate, Cebolla y sus Salsas." },

    // --- Especialidades ---
    { id: "es-parrilla-especial", category: "especialidades", name: "Parrilla Especial", price: 38, foto: "1778855400007-37cbd89592ef", desc: "Solomo, Milanesa, Chorizo, Bolillos, Aguacate y Papas Fritas." },
    { id: "es-parrilla-casa", category: "especialidades", name: "Parrilla de la Casa", price: 45, foto: "1555939594-58d7cb561ad1", desc: "Solomo, Milanesa, Chorizo, Alas Fritas, Bolillos, Aguacate y Papas Fritas." },
    { id: "es-club-house", category: "especialidades", name: "Club House", price: 14, foto: "1676300184084-de35d56a9a70", desc: "Pan de Sándwich, Lechuga, Tomate, Huevos, Tocineta, Jamón, Queso Amarillo, Milanesa, Papas Fritas y sus Salsas." },
    { id: "es-alitas-bbq", category: "especialidades", name: "Alitas BBQ", price: 11.5, foto: "1567620832903-9fc6debc209f", desc: "12 piezas de Alas y Papas Fritas." },
    { id: "es-alitas-broaster", category: "especialidades", name: "Alitas Broaster", price: 11.5, foto: "1766589221606-08bc21fa1acd", desc: "12 piezas de Alas a la broaster + Papas Fritas." },
    { id: "es-shawarma", category: "especialidades", name: "Shawarma Especial", price: 9, foto: "1778168199427-4e839943d20f", desc: "Carne, Pollo (o Mixto), Vegetales y Papas Fritas.",
      opciones: [
        { id: "proteina", titulo: "¿Cómo lo prefieres?", tipo: "single", min: 1, max: 1, items: ["Carne", "Pollo", "Mixto"] },
      ] },
    { id: "es-pepito", category: "especialidades", name: "Pepito Especial", price: 22, foto: "1554433607-66b5efe9d304", desc: "Carne, Pollo, Lechuga, Tomate, Cebolla, Aguacate, Tocineta, Jamón, Huevo, Queso Amarillo y Papas Fritas." },
    { id: "es-tenders", category: "especialidades", name: "Tenders de Pollo", price: 10, foto: "1627662055487-551888db3aa8", desc: "8 piezas de tender más papas fritas y salsas." },
    { id: "es-salchipapa", category: "especialidades", name: "Salchipapa Normal", price: 9, foto: "1762284513031-3d7ad15562bc", desc: "Salchipapa Polaca, Papas fritas, Salsas y Full Queso Amarillo." },
    { id: "es-salchipapa-especial", category: "especialidades", name: "Salchipapa Especial", price: 15, foto: "1762284513216-5d378725b460", desc: "Salchichas Polacas, Papas Fritas, Pollo, Tocineta, Salsa, Full Queso Amarillo." },
    { id: "es-salchiparrilla", category: "especialidades", name: "Salchiparrilla", price: 22, foto: "1788720444481-573ddefa8e5f", desc: "Salchipapa Polaca, Papas Fritas, Carne, Pollo, Chorizo, Salsas, Full Queso Amarillo." },

    // --- Papas Fritas (ración) ---
    { id: "pf-100", category: "papas-fritas", name: "100 gr de papa", price: 1.5, foto: "1518013431117-eb1465fa5752", desc: "Ración de 100 gramos de papas fritas." },
    { id: "pf-300", category: "papas-fritas", name: "300 gr de papa", price: 4, foto: "1541592106381-b31e9677c0e5", desc: "Ración de 300 gramos de papas fritas." },
    { id: "pf-500", category: "papas-fritas", name: "500 gr de papa", price: 6, foto: "1576107232684-1279f390859f", desc: "Ración de 500 gramos de papas fritas." },

    // --- Combos ---
    { id: "cb-casa-1", category: "combos", name: "Combo de la Casa 1", price: 13.5, foto: "1550547660-d9450f859349", desc: "4 mini Hamburguesas de Carne, Papitas Ralladas, Aderezo de la Casa, medio Club House y Papas Fritas." },
    { id: "cb-casa-2", category: "combos", name: "Combo de la Casa 2", price: 13.5, foto: "1781095386113-0144d07c252e", desc: "4 mini Hamburguesas de Pollo Crispy, Lechuga, Aderezo de la Casa, medio Club House y Papas Fritas." },
    { id: "cb-hamburguesas", category: "combos", name: "Combo de Hamburguesas", price: 7, foto: "1676300185026-81a05335809f", desc: "2 Hamburguesas de Carne, Facilita, Jamón, Aderezo de la Casa + 150 gr de Papas Fritas." },
    { id: "cb-kid-1", category: "combos", name: "Combo Kid 1", price: 6.5, foto: "1561758033-d89a9ad46330", desc: "1 Hamburguesa de Carne + Doble Facilita + Papas + Yukypak." },
    { id: "cb-kid-2", category: "combos", name: "Combo Kid 2", price: 6.5, foto: "1734988353291-9ac67fa5997b", desc: "6 Nuggets de Pollo + Papas Fritas + Yukypak." },
  ];

  /** Notas de oficio por categoría (se muestran junto al título de sección). */
  const CATEGORY_NOTES = {
    hamburguesas: "A la parrilla",
    "perros-calientes": "Salchicha polaca",
    especialidades: "A fuego lento",
    combos: "Para compartir",
    "papas-fritas": "Corte grueso",
  };

  /** Notas rápidas sugeridas por categoría (editables). */
  const NOTE_CHIPS = {
    hamburguesas: ["Término 3/4", "Bien cocida", "Sin cebolla", "Sin tomate", "Extra salsa"],
    "perros-calientes": ["Con todo", "Sin repollo", "Sin cebolla", "Extra salsas"],
    especialidades: ["Extra salsas", "Sin cebolla", "Sin aguacate"],
    combos: ["Extra salsa", "Salsa aparte"],
    "papas-fritas": ["Con sal", "Sin sal", "Con salsa"],
  };

  /* ========================================================================
     4. IMÁGENES
     · Fotos de demostración (Unsplash) con carga diferida y fallback.
     · Si una foto no carga, se muestra la ilustración SVG de la categoría.
     ======================================================================== */
  const photoUrl = (id, w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;

  /** Atributos <img> para un producto: foto propia > foto demo > ilustración. */
  function imgAttrs(item, sizes) {
    const fb = `data-fallback="${item.category}"`;
    if (item.image) return `src="${esc(item.image)}" ${fb}`;
    if (item.foto) {
      return `src="${photoUrl(item.foto, 800, 600)}" srcset="${photoUrl(item.foto, 400, 300)} 400w, ${photoUrl(item.foto, 800, 600)} 800w" sizes="${sizes}" ${fb}`;
    }
    return `src="${PLACEHOLDERS[item.category]}"`;
  }

  /** Fallback global: si una foto falla, usa la ilustración de su categoría. */
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.fallback) return;
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");
    img.src = PLACEHOLDERS[img.dataset.fallback] || PLACEHOLDERS.hamburguesas;
    img.dataset.fallback = "";
  }, true);

  /* ---- Ilustraciones SVG de respaldo (también se usan en estados vacíos) ---- */
  const svgUri = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace(/\s+/g, " ").trim());

  const placeholder = (label, art) => svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
    <defs>
      <radialGradient id="g" cx="50%" cy="40%" r="55%"><stop offset="0" stop-color="#F37021" stop-opacity=".3"/><stop offset="1" stop-color="#F37021" stop-opacity="0"/></radialGradient>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#321A10"/><stop offset="1" stop-color="#22110A"/></linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#b)"/>
    <rect width="800" height="600" fill="url(#g)"/>
    <g stroke="#5C311B" stroke-width="3" opacity=".5"><path d="M0 500h800"/><path d="M0 518h800"/><path d="M0 536h800"/><path d="M0 554h800"/></g>
    <ellipse cx="400" cy="492" rx="250" ry="28" fill="#000" opacity=".4"/>
    ${art}
    <text x="400" y="584" text-anchor="middle" font-family="Inter, Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="6" fill="#D6B89C" opacity=".75">${label}</text>
  </svg>`);

  const ART = {
    hamburguesas: `<g>
      <path d="M400 40c14 70 92 92 92 170 0 46-30 84-70 100h-44c-40-16-70-54-70-100 0-58 44-78 52-128 18 24 36 30 40-42z" fill="#F37021"/>
      <path d="M400 120c10 46 60 60 60 112 0 30-20 55-46 66h-28c-26-11-46-36-46-66 0-38 36-52 60-112z" fill="#F7B500"/>
      <path d="M236 330c0-92 74-130 164-130s164 38 164 130z" fill="#D9893B"/>
      <path d="M272 298c14-44 62-70 128-70s114 26 128 70c-32-20-78-30-128-30s-96 10-128 30z" fill="#E8A45A" opacity=".85"/>
      <g fill="#F9DCA7"><ellipse cx="330" cy="274" rx="9" ry="5" transform="rotate(-20 330 274)"/><ellipse cx="400" cy="254" rx="9" ry="5"/><ellipse cx="470" cy="274" rx="9" ry="5" transform="rotate(20 470 274)"/><ellipse cx="362" cy="306" rx="9" ry="5" transform="rotate(-10 362 306)"/><ellipse cx="438" cy="306" rx="9" ry="5" transform="rotate(10 438 306)"/></g>
      <path d="M232 352q20 36 40 0q20 36 40 0q20 36 40 0q20 36 40 0q20 36 40 0q20 36 40 0q20 36 40 0q20 36 40 0v30h-320z" fill="#6FAE3A"/>
      <path d="M228 330h344v22h-40v30h-46v-30h-52v36h-48v-36h-52v30h-46v-30h-60z" fill="#F7B500"/>
      <rect x="240" y="386" width="320" height="48" rx="24" fill="#5C311B"/>
      <g fill="#3A1A0D"><circle cx="300" cy="406" r="4"/><circle cx="350" cy="414" r="3"/><circle cx="420" cy="402" r="4"/><circle cx="480" cy="416" r="3"/><circle cx="520" cy="404" r="3"/></g>
      <rect x="256" y="430" width="288" height="18" rx="9" fill="#B83227"/>
      <rect x="244" y="444" width="312" height="54" rx="27" fill="#C9772F"/>
      <rect x="260" y="444" width="280" height="14" rx="7" fill="#D9893B" opacity=".6"/>
    </g>`,
    "perros-calientes": `<g transform="rotate(-6 400 330)">
      <rect x="150" y="292" width="500" height="110" rx="55" fill="#C9772F"/>
      <rect x="130" y="270" width="540" height="74" rx="37" fill="#B83227"/>
      <rect x="160" y="282" width="480" height="14" rx="7" fill="#D9534B" opacity=".7"/>
      <g stroke="#FFF6E8" stroke-width="7" stroke-linecap="round" fill="none"><path d="M200 262q14-16 28 0"/><path d="M255 258q14-18 28 0"/><path d="M310 262q14-16 28 0"/><path d="M365 256q14-18 28 0"/><path d="M420 262q14-16 28 0"/><path d="M475 258q14-18 28 0"/><path d="M530 262q14-16 28 0"/></g>
      <g fill="#F7B500"><rect x="225" y="244" width="72" height="12" rx="6" transform="rotate(-12 261 250)"/><rect x="345" y="240" width="72" height="12" rx="6" transform="rotate(8 381 246)"/><rect x="455" y="246" width="72" height="12" rx="6" transform="rotate(-8 491 252)"/></g>
      <g fill="none" stroke="#EFE0CF" stroke-width="5"><circle cx="300" cy="236" r="10"/><circle cx="412" cy="232" r="9"/><circle cx="520" cy="240" r="10"/></g>
      <path d="M170 226q20-30 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#F37021" stroke-width="7" stroke-linecap="round"/>
      <path d="M150 318c0-20 16-32 36-32h428c20 0 36 12 36 32v26c0 34-28 56-62 56H212c-34 0-62-22-62-56z" fill="#E09A4A"/>
      <path d="M196 324c60-14 348-14 408 0" fill="none" stroke="#C9772F" stroke-width="6" stroke-linecap="round" opacity=".8"/>
    </g>`,
    especialidades: `<g>
      <path d="M175 250c6 34 40 44 40 80 0 20-14 36-32 42h-16c-18-6-32-22-32-42 0-26 20-34 24-58 8 10 14 12 16-22z" fill="#F37021" opacity=".9"/>
      <path d="M625 250c6 34 40 44 40 80 0 20-14 36-32 42h-16c-18-6-32-22-32-42 0-26 20-34 24-58 8 10 14 12 16-22z" fill="#F37021" opacity=".9"/>
      <ellipse cx="400" cy="402" rx="270" ry="78" fill="#1D0E08" stroke="#5C311B" stroke-width="8"/>
      <ellipse cx="400" cy="394" rx="238" ry="60" fill="#140905"/>
      <path d="M252 372c0-34 40-52 90-52s96 14 96 50c0 30-36 46-92 46s-94-18-94-44z" fill="#6B3A22"/>
      <g stroke="#3A1A0D" stroke-width="6" stroke-linecap="round"><path d="M278 354l58 44"/><path d="M308 338l58 44"/><path d="M338 328l58 44"/></g>
      <rect x="428" y="350" width="150" height="34" rx="17" fill="#B83227" transform="rotate(-14 503 367)"/>
      <rect x="430" y="392" width="140" height="30" rx="15" fill="#B83227" transform="rotate(-6 500 407)"/>
      <g fill="#F7B500"><rect x="228" y="398" width="112" height="12" rx="6" transform="rotate(8 284 404)"/><rect x="238" y="416" width="122" height="12" rx="6" transform="rotate(4 299 422)"/><rect x="234" y="382" width="100" height="12" rx="6" transform="rotate(14 284 388)"/></g>
      <ellipse cx="540" cy="412" rx="58" ry="36" fill="#7BB342"/>
      <ellipse cx="540" cy="412" rx="44" ry="26" fill="#B9DD8A"/>
      <circle cx="540" cy="414" r="16" fill="#5C311B"/>
      <path d="M352 422c30-8 62 0 82 22 10 12 0 30-16 30h-70c-18 0-24-20-10-30z" fill="#C9772F"/>
    </g>`,
    combos: `<g>
      <path d="M230 250h340v40H230z" fill="#8E2620"/>
      <g><path d="M268 262c0-30 24-42 56-42s56 12 56 42z" fill="#D9893B"/><rect x="260" y="260" width="128" height="10" fill="#F7B500"/><rect x="266" y="270" width="116" height="14" rx="7" fill="#5C311B"/><rect x="270" y="284" width="108" height="12" rx="6" fill="#C9772F"/></g>
      <g><path d="M418 262c0-30 24-42 56-42s56 12 56 42z" fill="#D9893B"/><rect x="410" y="260" width="128" height="10" fill="#6FAE3A"/><rect x="416" y="270" width="116" height="14" rx="7" fill="#5C311B"/><rect x="420" y="284" width="108" height="12" rx="6" fill="#C9772F"/></g>
      <path d="M210 290h380l-30 170H240z" fill="#B83227"/>
      <path d="M240 300h320l-6 34H246z" fill="#C9382E"/>
      <path d="M400 372c5 26 34 32 34 60 0 18-12 32-28 38h-12c-16-6-28-20-28-38 0-22 18-28 34-60z" fill="#F7B500"/>
      <g fill="#F7B500"><rect x="572" y="250" width="16" height="100" rx="4" transform="rotate(-8 580 300)"/><rect x="596" y="236" width="16" height="110" rx="4"/><rect x="620" y="248" width="16" height="104" rx="4" transform="rotate(8 628 300)"/><rect x="644" y="256" width="16" height="96" rx="4" transform="rotate(12 652 300)"/></g>
      <path d="M560 330h110l-12 130h-86z" fill="#F37021"/>
      <rect x="560" y="330" width="110" height="26" fill="#B83227"/>
      <rect x="152" y="250" width="12" height="90" rx="6" fill="#F37021" transform="rotate(12 158 295)"/>
      <path d="M120 340h96l-10 120h-76z" fill="#FFF6E8"/>
      <rect x="112" y="328" width="112" height="18" rx="6" fill="#D6B89C"/>
    </g>`,
    "papas-fritas": `<g>
      <g fill="#F7B500">
        <rect x="300" y="200" width="22" height="140" rx="6" transform="rotate(-10 311 270)"/>
        <rect x="336" y="170" width="22" height="170" rx="6" transform="rotate(-4 347 255)"/>
        <rect x="372" y="150" width="22" height="190" rx="6"/>
        <rect x="408" y="168" width="22" height="172" rx="6" transform="rotate(4 419 254)"/>
        <rect x="444" y="190" width="22" height="150" rx="6" transform="rotate(10 455 265)"/>
        <rect x="478" y="214" width="22" height="126" rx="6" transform="rotate(16 489 277)"/>
      </g>
      <g fill="#E8A200">
        <rect x="318" y="216" width="22" height="124" rx="6" transform="rotate(-6 329 278)"/>
        <rect x="392" y="190" width="22" height="150" rx="6" transform="rotate(2 403 265)"/>
        <rect x="462" y="206" width="22" height="134" rx="6" transform="rotate(12 473 273)"/>
      </g>
      <g fill="#FFF6E8" opacity=".85"><circle cx="350" cy="200" r="3"/><circle cx="410" cy="182" r="3"/><circle cx="450" cy="220" r="3"/><circle cx="380" cy="230" r="2.5"/></g>
      <path d="M280 330h240l-26 170H306z" fill="#F37021"/>
      <rect x="276" y="318" width="248" height="28" rx="4" fill="#B83227"/>
      <path d="M400 372c5 26 34 32 34 60 0 18-12 32-28 38h-12c-16-6-28-20-28-38 0-22 18-28 34-60z" fill="#FFF6E8" opacity=".9"/>
      <rect x="560" y="420" width="120" height="20" rx="6" fill="#F7B500" transform="rotate(-14 620 430)"/>
      <rect x="590" y="450" width="110" height="20" rx="6" fill="#E8A200" transform="rotate(8 645 460)"/>
      <rect x="120" y="440" width="120" height="20" rx="6" fill="#F7B500" transform="rotate(12 180 450)"/>
    </g>`,
  };

  const PLACEHOLDERS = Object.fromEntries(
    CATEGORIES.map((c) => [c.id, placeholder(c.label.toUpperCase(), ART[c.id])])
  );

  /* ========================================================================
     5. ESTADO + PERSISTENCIA
     ======================================================================== */
  const state = {
    category: "todas",
    query: "",
    rate: null,
    rateUpdatedAt: null,      // timestamp (ms) de la última actualización
    rateSource: null,         // "bcv" (automática) | "manual"
    cart: [],                 // { lineId, itemId, qty, notes, opciones: { grupo: [labels] } }
    delivery: "pickup",       // "pickup" | "delivery"
    customer: { name: "", address: "", notes: "" },
    modal: { itemId: null, qty: 1, selections: {} },
  };

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  const byId = (id) => MENU_ITEMS.find((i) => i.id === id);
  const labelOf = (categoryId) => (CATEGORIES.find((c) => c.id === categoryId) || {}).label || "";
  const optItem = (raw) => (typeof raw === "string" ? { label: raw, precio: 0 } : raw);
  const hasOptions = (item) => Boolean(item && item.opciones && item.opciones.length);

  function loadState() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.rate === "number" && data.rate > 0) state.rate = data.rate;
      if (typeof data.rateUpdatedAt === "number") state.rateUpdatedAt = data.rateUpdatedAt;
      if (data.rateSource === "bcv" || data.rateSource === "manual") state.rateSource = data.rateSource;
      if (Array.isArray(data.cart)) {
        state.cart = data.cart
          .filter((l) => l && byId(l.itemId) && Number.isFinite(l.qty) && l.qty > 0)
          .map((l) => ({
            lineId: String(l.lineId || uid()),
            itemId: l.itemId,
            qty: Math.floor(l.qty),
            notes: String(l.notes || ""),
            opciones: l.opciones && typeof l.opciones === "object" ? l.opciones : {},
          }));
      }
      if (data.delivery === "delivery") state.delivery = "delivery";
      if (data.customer && typeof data.customer === "object") {
        state.customer = {
          name: String(data.customer.name || ""),
          address: String(data.customer.address || ""),
          notes: String(data.customer.notes || ""),
        };
      }
    } catch {
      /* localStorage no disponible: la app funciona igual, sin persistencia. */
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        CONFIG.storageKey,
        JSON.stringify({ rate: state.rate, rateUpdatedAt: state.rateUpdatedAt, rateSource: state.rateSource, cart: state.cart, delivery: state.delivery, customer: state.customer })
      );
    } catch {
      /* sin persistencia */
    }
  }

  /* ========================================================================
     6. FORMATO Y UTILIDADES
     ======================================================================== */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtUsd = (n) => "$" + n.toFixed(2);

  /** Bs con separador de miles "." y decimal "," (formato venezolano). */
  function fmtBs(n) {
    const [int, dec] = n.toFixed(2).split(".");
    return "Bs " + int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + dec;
  }

  /** Acepta "948,46", "948.46" o "1.085,26". Devuelve NaN si no es un número. */
  function parseAmount(str) {
    let s = String(str).replace(/\s/g, "").replace("Bs", "").replace("$", "");
    if (!s) return NaN;
    const lastComma = s.lastIndexOf(",");
    const lastDot = s.lastIndexOf(".");
    if (lastComma > lastDot) s = s.replace(/\./g, "").replace(",", ".");
    else s = s.replace(/,/g, "");
    return Number(s);
  }

  const fmtRateInput = (n) => n.toFixed(2).replace(".", ",");
  const normalize = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const bsText = (usd) => (state.rate ? fmtBs(usd * state.rate) : "Bs —");
  const totalQty = () => state.cart.reduce((a, l) => a + l.qty, 0);
  const debounce = (fn, ms) => { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; };

  /** Precio unitario de una línea: precio base + extras de opciones (si los hay). */
  function unitPrice(line) {
    const item = byId(line.itemId);
    if (!item) return 0;
    let price = item.price;
    (item.opciones || []).forEach((g) => {
      const sel = (line.opciones && line.opciones[g.id]) || [];
      g.items.forEach((raw) => {
        const o = optItem(raw);
        if (sel.includes(o.label)) price += o.precio || 0;
      });
    });
    return price;
  }

  const subtotal = () => state.cart.reduce((a, l) => a + unitPrice(l) * l.qty, 0);

  /** Etiqueta de las selecciones de una línea, ej.: "Carne + Chorizo" o "Sin cebolla". */
  function selectionsLabel(line) {
    const item = byId(line.itemId);
    if (!hasOptions(item)) return "";
    return item.opciones
      .map((g) => {
        const sel = (line.opciones && line.opciones[g.id]) || [];
        return sel.length ? (g.prefijo || "") + sel.join(" + ") : "";
      })
      .filter(Boolean)
      .join(", ");
  }

  /* ========================================================================
     7. REFERENCIAS DEL DOM
     ======================================================================== */
  const $ = (id) => document.getElementById(id);
  const brand = $("brand");
  const brandMark = $("brandMark");
  const siteHeader = $("siteHeader");
  const searchToggle = $("searchToggle");
  const bcvForm = $("bcvForm");
  const bcvInput = $("bcvInput");
  const bcvInputDrawer = $("bcvInputDrawer");
  const bcvRefresh = $("bcvRefresh");
  const bcvRefreshDrawer = $("bcvRefreshDrawer");
  const bcvStatus = $("bcvStatus");
  const bcvPill = $("bcvPill");
  const bcvPillValue = $("bcvPillValue");
  const bcvModal = $("bcvModal");
  const bcvClose = $("bcvClose");
  const bcvUpdated = $("bcvUpdated");
  const cartButton = $("cartButton");
  const cartCount = $("cartCount");
  const cartFab = $("cartFab");
  const cartFabTotal = $("cartFabTotal");
  const cartFabCount = $("cartFabCount");
  const tabsEl = $("tabs");
  const searchInput = $("searchInput");
  const searchClear = $("searchClear");
  const menuEl = $("menu");
  const menuSections = $("menuSections");
  const featuredSection = $("featuredCombos");
  const comboCarousel = $("comboCarousel");
  const featuredAll = $("featuredAll");
  const carouselPrev = $("carouselPrev");
  const carouselNext = $("carouselNext");
  const comboDots = $("comboDots");
  const resultsBar = $("resultsBar");
  const resultsTitle = $("resultsTitle");
  const clearFilters = $("clearFilters");
  const emptyState = $("emptyState");
  const emptyReset = $("emptyReset");
  const emptyArt = $("emptyArt");
  const footerCategories = $("footerCategories");
  const footerWhatsapp = $("footerWhatsapp");
  const toastEl = $("toast");
  const srStatus = $("srStatus");

  const productModal = $("productModal");
  const pmClose = $("pmClose");
  const pmImg = $("pmImg");
  const pmCat = $("pmCat");
  const pmName = $("pmName");
  const pmDesc = $("pmDesc");
  const pmUsd = $("pmUsd");
  const pmBs = $("pmBs");
  const pmOptions = $("pmOptions");
  const pmChips = $("pmChips");
  const pmNotes = $("pmNotes");
  const pmQty = $("pmQty");
  const pmTotal = $("pmTotal");
  const pmAdd = $("pmAdd");
  const pmHint = $("pmHint");

  const cartDrawer = $("cartDrawer");
  const cartClose = $("cartClose");
  const cartClear = $("cartClear");
  const cartItemsCount = $("cartItemsCount");
  const cartBody = $("cartBody");
  const cartLines = $("cartLines");
  const checkoutFields = $("checkoutFields");
  const cartFoot = $("cartFoot");
  const totalUsd = $("totalUsd");
  const totalRate = $("totalRate");
  const totalBs = $("totalBs");
  const checkoutForm = $("checkoutForm");
  const custName = $("custName");
  const custAddress = $("custAddress");
  const custNotes = $("custNotes");
  const waWarning = $("waWarning");

  const rateInputs = [bcvInput, bcvInputDrawer];
  const isWhatsappConfigured = () => CONFIG.whatsappNumber !== CONFIG.whatsappPlaceholder && /^\d{8,15}$/.test(CONFIG.whatsappNumber);

  /* ========================================================================
     8. TASA BCV
     ======================================================================== */
  function setRate(value, { skipInput = null, announce = true, source = "manual" } = {}) {
    const valid = Number.isFinite(value) && value > 0;
    state.rate = valid ? value : null;
    state.rateUpdatedAt = valid ? Date.now() : null;
    state.rateSource = valid ? source : null;
    saveState();
    updateRateUI({ skipInput, announce });
  }

  /** Etiqueta de actualización para el modal BCV, ej.: "BCV oficial · actualizado 19:14". */
  function rateUpdatedLabel() {
    if (!state.rate || !state.rateUpdatedAt) return "Sin actualizar";
    const t = new Date(state.rateUpdatedAt);
    const hh = String(t.getHours()).padStart(2, "0");
    const mm = String(t.getMinutes()).padStart(2, "0");
    const src = state.rateSource === "bcv" ? "BCV oficial" : "Manual";
    return `${src} · actualizado ${hh}:${mm}`;
  }

  function updateRateUI({ skipInput = null, announce = true } = {}) {
    rateInputs.forEach((inp) => { if (inp !== skipInput) inp.value = state.rate ? fmtRateInput(state.rate) : ""; });
    bcvPillValue.textContent = state.rate ? fmtBs(state.rate) : "Bs —";
    bcvUpdated.textContent = rateUpdatedLabel();
    totalRate.textContent = state.rate ? `${fmtBs(state.rate)} por $` : "—";
    document.querySelectorAll("[data-usd]").forEach((el) => {
      el.textContent = bsText(Number(el.dataset.usd));
    });
    if (announce) srStatus.textContent = state.rate ? `Tasa actualizada: ${fmtBs(state.rate)} por dólar` : "Tasa eliminada";
  }

  async function fetchBcvRate() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const res = await fetch(CONFIG.bcvApiUrl, { signal: controller.signal, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const list = await res.json();
      const oficial = Array.isArray(list)
        ? list.find((d) => /^(oficial|bcv)$/i.test(String(d.fuente || "")) || /bcv|oficial/i.test(String(d.nombre || "")))
        : null;
      const value = Number(oficial && (oficial.promedio ?? oficial.venta));
      if (!Number.isFinite(value) || value <= 0) throw new Error("Tasa no disponible");
      return value;
    } finally {
      clearTimeout(timer);
    }
  }

  async function refreshRate(button, { silent = false } = {}) {
    if (button.getAttribute("aria-busy") === "true") return;
    button.setAttribute("aria-busy", "true");
    button.classList.remove("is-ok", "is-error");
    try {
      const value = await fetchBcvRate();
      setRate(value, { source: "bcv" });
      button.classList.add("is-ok");
      bcvStatus.textContent = `Tasa BCV actualizada: ${fmtBs(value)}`;
      if (!silent) showToast(`Tasa BCV del día: ${fmtBs(value)}`);
    } catch {
      button.classList.add("is-error");
      bcvStatus.textContent = "No se pudo actualizar la tasa. Ingrésala manualmente.";
      if (!silent) showToast("No se pudo actualizar. Ingresa la tasa manualmente.");
    } finally {
      button.removeAttribute("aria-busy");
      setTimeout(() => button.classList.remove("is-ok", "is-error"), 1800);
    }
  }

  function handleRateInput(input) {
    const raw = input.value.trim();
    if (raw === "") {
      setRate(null, { skipInput: input, announce: false });
      return;
    }
    const value = parseAmount(raw);
    if (Number.isFinite(value) && value > 0) {
      input.removeAttribute("aria-invalid");
      setRate(value, { skipInput: input, announce: false, source: "manual" });
    } else {
      input.setAttribute("aria-invalid", "true");
    }
  }

  /* ========================================================================
     9. RENDER: tabs, menú, tarjetas
     ======================================================================== */
  function renderTabs() {
    const count = (id) => MENU_ITEMS.filter((i) => i.category === id).length;
    tabsEl.innerHTML =
      `<button type="button" class="tab is-active" data-category="todas" aria-pressed="true">${ICONS.all}<span>Todas</span><span class="tab-count">${MENU_ITEMS.length}</span></button>` +
      CATEGORIES.map(
        (c) =>
          `<button type="button" class="tab" data-category="${c.id}" aria-pressed="false">${ICONS[c.id]}<span>${c.label}</span><span class="tab-count">${count(c.id)}</span></button>`
      ).join("");
  }

  function syncTabs() {
    tabsEl.querySelectorAll(".tab").forEach((t) => {
      const active = t.dataset.category === state.category;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-pressed", active ? "true" : "false");
      if (active) {
        const left = t.offsetLeft - (tabsEl.clientWidth - t.offsetWidth) / 2;
        tabsEl.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      }
    });
  }

  function filteredItems() {
    const q = normalize(state.query);
    return MENU_ITEMS.filter((i) => {
      if (state.category !== "todas" && i.category !== state.category) return false;
      if (!q) return true;
      return normalize(`${i.name} ${i.desc} ${labelOf(i.category)}`).includes(q);
    });
  }

  /** Texto de ayuda en tarjetas con opciones, ej.: "Elige 2 proteínas". */
  function optionsHintShort(item) {
    if (!hasOptions(item)) return "";
    const g = item.opciones[0];
    const n = g.min;
    const what = g.id === "proteina" ? (n > 1 ? "proteínas" : "proteína") : "opción";
    return n > 1 ? `Elige ${n} ${what}` : `Elige ${what}`;
  }

  function cardHtml(item, index) {
    const hint = optionsHintShort(item);
    return `<article class="card" style="--i:${Math.min(index, 12)}">
      <button type="button" class="card-main" data-open="${item.id}" aria-label="Ver ${esc(item.name)}, ${fmtUsd(item.price)}. ${esc(item.desc)}">
        <div class="card-media"><img ${imgAttrs(item, "(min-width: 600px) 300px, 108px")} alt="${esc(item.name)}" width="800" height="600" loading="lazy" decoding="async"/></div>
        <div class="card-body">
          <h3 class="card-name">${esc(item.name)}</h3>
          <p class="card-desc">${esc(item.desc)}</p>
          ${hint ? `<p class="card-hint">${ICONS.sliders}${hint}</p>` : ""}
          <div class="price"><span class="price-usd">${fmtUsd(item.price)}</span><span class="price-bs" data-usd="${item.price}">${bsText(item.price)}</span></div>
        </div>
      </button>
      <button type="button" class="add-btn${hasOptions(item) ? " has-options" : ""}" data-add="${item.id}" aria-label="${hasOptions(item) ? "Personalizar y agregar" : "Agregar"} ${esc(item.name)}">${hasOptions(item) ? ICONS.sliders : ICONS.plus}</button>
    </article>`;
  }

  function renderMenu() {
    const items = filteredItems();
    const filtered = Boolean(state.query) || state.category !== "todas";
    resultsBar.hidden = !filtered;
    // Durante la búsqueda no se re-anima cada tarjeta en cada tecla.
    menuSections.classList.toggle("is-searching", Boolean(state.query));
    syncFeatured();

    if (!items.length) {
      menuSections.innerHTML = "";
      emptyState.hidden = false;
      resultsTitle.innerHTML = state.query
        ? `Sin resultados para <strong>“${esc(state.query)}”</strong>`
        : "Sin productos en esta categoría";
      return;
    }
    emptyState.hidden = true;

    const n = items.length;
    resultsTitle.innerHTML = state.query
      ? `<strong>${n}</strong> ${n === 1 ? "resultado" : "resultados"} para <strong>“${esc(state.query)}”</strong>`
      : `<strong>${n}</strong> ${n === 1 ? "producto" : "productos"} en <strong>${esc(labelOf(state.category))}</strong>`;

    let index = 0;
    menuSections.innerHTML = CATEGORIES.filter((c) => items.some((i) => i.category === c.id))
      .map((c) => {
        const group = items.filter((i) => i.category === c.id);
        const no = String(CATEGORIES.findIndex((x) => x.id === c.id) + 1).padStart(2, "0");
        return `<section class="menu-section" id="${c.id}" aria-labelledby="h-${c.id}">
          <div class="section-head">
            <span class="section-no" aria-hidden="true">${no}</span>
            <h2 id="h-${c.id}">${esc(c.label)}</h2>
            <span class="section-note">${esc(CATEGORY_NOTES[c.id] || "")}</span>
            <span class="section-line" aria-hidden="true"></span>
            <span class="section-count" aria-label="${group.length} productos">${String(group.length).padStart(2, "0")}</span>
          </div>
          <div class="grid grid--${c.id}">${group.map((item) => cardHtml(item, index++)).join("")}</div>
        </section>`;
      })
      .join("");

    updateRateUI({ announce: false });
  }

  function setCategory(id) {
    state.category = CATEGORIES.some((c) => c.id === id) ? id : "todas";
    syncTabs();
    renderMenu();
    if (menuEl.getBoundingClientRect().top < 150) {
      menuEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ========================================================================
     9b. CARRUSEL DE COMBOS DESTACADOS
     · Reutiliza los mismos productos de la categoría "combos".
     · Se oculta al filtrar por otra categoría o al buscar.
     ======================================================================== */
  function comboCardHtml(item, index) {
    return `<article class="combo-card" role="listitem" style="--i:${index}">
      <button type="button" class="combo-main" data-open="${item.id}" aria-label="Ver ${esc(item.name)}, ${fmtUsd(item.price)}. ${esc(item.desc)}">
        <div class="combo-media">
          <img ${imgAttrs(item, "(min-width: 768px) 300px, 82vw")} alt="${esc(item.name)}" width="800" height="600" loading="lazy" decoding="async"/>
          <span class="combo-badge">Combo</span>
        </div>
        <h3 class="combo-name">${esc(item.name)}</h3>
        <p class="combo-desc">${esc(item.desc)}</p>
        <div class="price"><span class="price-usd">${fmtUsd(item.price)}</span><span class="price-bs" data-usd="${item.price}">${bsText(item.price)}</span></div>
      </button>
      <button type="button" class="add-btn" data-add="${item.id}" aria-label="Agregar ${esc(item.name)} al carrito">${ICONS.plus}</button>
    </article>`;
  }

  function renderFeatured() {
    const combos = MENU_ITEMS.filter((i) => i.category === "combos");
    comboCarousel.innerHTML = combos.map((item, i) => comboCardHtml(item, i)).join("");
    comboDots.innerHTML = combos
      .map((_, i) => `<button type="button" class="dot${i === 0 ? " is-active" : ""}" data-dot="${i}" aria-label="Ir al combo ${i + 1}"><span class="dot-mark"></span></button>`)
      .join("");
    updateCarouselState();
  }

  /** Visible solo con "Todas" y sin búsqueda activa. */
  function syncFeatured() {
    const show = state.category === "todas" && !state.query;
    featuredSection.hidden = !show;
    if (show) updateCarouselState();
  }

  function carouselStep() {
    const card = comboCarousel.querySelector(".combo-card");
    return card ? card.getBoundingClientRect().width + 12 : comboCarousel.clientWidth * 0.85;
  }

  /** Flechas, desvanecimiento de bordes y dot activo según la posición del scroll. */
  function updateCarouselState() {
    const max = comboCarousel.scrollWidth - comboCarousel.clientWidth;
    const left = comboCarousel.scrollLeft;
    const atStart = left <= 2;
    const atEnd = left >= max - 2;
    carouselPrev.disabled = atStart;
    carouselNext.disabled = atEnd;
    const wrap = comboCarousel.closest(".carousel-wrap");
    if (wrap) {
      wrap.classList.toggle("fade-left", !atStart);
      wrap.classList.toggle("fade-right", !atEnd);
    }
    const n = comboDots.children.length;
    if (n) {
      const idx = Math.max(0, Math.min(n - 1, Math.round(left / carouselStep())));
      [...comboDots.children].forEach((d, i) => d.classList.toggle("is-active", i === idx));
    }
  }

  function scrollCarousel(dir) {
    comboCarousel.scrollBy({ left: dir * carouselStep(), behavior: "smooth" });
  }

  /* ========================================================================
     10. CARRITO
     ======================================================================== */
  function addToCart(itemId, qty = 1, notes = "", selections = {}) {
    const item = byId(itemId);
    if (!item) return;
    const clean = String(notes).trim();
    const selKey = JSON.stringify(selections || {});
    // Solo se fusionan líneas del mismo producto, con las mismas opciones y sin notas.
    const existing = !clean && state.cart.find((l) => l.itemId === itemId && !l.notes && JSON.stringify(l.opciones || {}) === selKey);
    if (existing) existing.qty += qty;
    else state.cart.push({ lineId: uid(), itemId, qty: Math.max(1, Math.floor(qty)), notes: clean, opciones: selections || {} });
    saveState();
    renderCart();
    bumpCart();
    srStatus.textContent = `Agregado: ${item.name}${qty > 1 ? ` ×${qty}` : ""}`;
  }

  function bumpCart() {
    [cartCount, cartFabCount].forEach((el) => {
      el.classList.remove("is-bump");
      void el.offsetWidth;
      el.classList.add("is-bump");
    });
  }

  function lineHtml(line) {
    const item = byId(line.itemId);
    const notes = line.notes || "";
    const variant = selectionsLabel(line);
    const unit = unitPrice(line);
    return `<div class="line" data-line="${line.lineId}">
      <img ${imgAttrs(item, "56px")} alt="" width="56" height="56" loading="lazy"/>
      <div class="line-info">
        <p class="line-name">${esc(item.name)}${variant ? ` <span class="line-variant">(${esc(variant)})</span>` : ""}</p>
        <p class="line-unit">${fmtUsd(unit)} c/u · <span data-usd="${unit}">${bsText(unit)}</span></p>
        <p class="line-note" ${notes ? "" : "hidden"}>${ICONS.note}<span class="line-note-text">${esc(notes)}</span></p>
      </div>
      <p class="line-total">${fmtUsd(unit * line.qty)}</p>
      <div class="line-tools">
        <div class="stepper" role="group" aria-label="Cantidad de ${esc(item.name)}">
          <button type="button" data-line-action="dec" aria-label="Restar una unidad de ${esc(item.name)}">−</button>
          <output aria-label="Cantidad">${line.qty}</output>
          <button type="button" data-line-action="inc" aria-label="Sumar una unidad de ${esc(item.name)}">+</button>
        </div>
        <button type="button" class="line-notes-toggle" data-line-action="toggle-notes" aria-expanded="${line.notesOpen ? "true" : "false"}">${ICONS.note}${notes ? "Editar nota" : "Agregar nota"}</button>
        <button type="button" class="line-remove" data-line-action="remove" aria-label="Quitar ${esc(item.name)} del carrito">${ICONS.trash}</button>
      </div>
      <div class="line-notes" ${line.notesOpen ? "" : "hidden"}><textarea rows="2" placeholder="Ej.: término 3/4, sin cebolla, extra salsa" aria-label="Nota para ${esc(item.name)}">${esc(notes)}</textarea></div>
    </div>`;
  }

  function renderCart() {
    const count = totalQty();
    const sub = subtotal();
    cartCount.textContent = count;
    cartCount.hidden = count === 0;
    cartFabCount.textContent = count;
    cartFabCount.hidden = count === 0;
    cartFabTotal.textContent = fmtUsd(sub);
    cartFab.classList.toggle("is-empty", count === 0);
    cartButton.setAttribute("aria-label", count ? `Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}` : "Abrir carrito");
    cartCount.setAttribute("aria-label", `${count} ${count === 1 ? "producto" : "productos"} en el carrito`);
    cartFab.setAttribute("aria-label", count ? `Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}, ${fmtUsd(sub)}` : "Abrir carrito");
    cartItemsCount.textContent = count ? `· ${count} ${count === 1 ? "producto" : "productos"}` : "";
    cartClear.hidden = count === 0;
    clearArmed = false;
    cartClear.textContent = "Vaciar";

    if (!state.cart.length) {
      cartFoot.hidden = true;
      checkoutFields.hidden = true;
      cartLines.innerHTML = `<div class="cart-empty">
        <span class="cart-empty-art">${logoMarkup()}</span>
        <h3>Tu carrito está vacío</h3>
        <p>Explora el menú y agrega lo que se te antoje.</p>
        <button type="button" class="btn btn-ghost" data-cart-action="browse">Ver menú</button>
      </div>`;
      return;
    }

    cartFoot.hidden = false;
    checkoutFields.hidden = false;
    cartLines.innerHTML = state.cart.map(lineHtml).join("");
    totalUsd.textContent = fmtUsd(sub);
    totalBs.dataset.usd = sub;
    totalBs.textContent = bsText(sub);
    syncDeliveryUI();
  }

  function syncDeliveryUI() {
    checkoutForm.querySelectorAll("[data-delivery]").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.delivery === state.delivery ? "true" : "false");
    });
    custAddress.hidden = state.delivery !== "delivery";
  }

  function findLine(id) {
    return state.cart.find((l) => l.lineId === id);
  }

  function onCartBodyClick(e) {
    const browse = e.target.closest('[data-cart-action="browse"]');
    if (browse) { closeDialog(cartDrawer); return; }
    const btn = e.target.closest("[data-line-action]");
    if (!btn) return;
    const row = btn.closest(".line");
    const line = findLine(row.dataset.line);
    if (!line) return;
    const action = btn.dataset.lineAction;

    if (action === "inc") line.qty += 1;
    if (action === "dec") line.qty = Math.max(1, line.qty - 1);
    if (action === "remove") {
      state.cart = state.cart.filter((l) => l !== line);
      showToast("Producto quitado del carrito");
    }
    if (action === "toggle-notes") {
      line.notesOpen = !line.notesOpen;
      const box = row.querySelector(".line-notes");
      box.hidden = !line.notesOpen;
      btn.setAttribute("aria-expanded", line.notesOpen ? "true" : "false");
      if (line.notesOpen) box.querySelector("textarea").focus();
      return;
    }
    saveState();
    renderCart();
  }

  function onCartBodyInput(e) {
    const ta = e.target.closest(".line-notes textarea");
    if (!ta) return;
    const row = ta.closest(".line");
    const line = findLine(row.dataset.line);
    if (!line) return;
    line.notes = ta.value;
    saveState();
    const preview = row.querySelector(".line-note");
    const text = ta.value.trim();
    preview.hidden = !text;
    preview.querySelector(".line-note-text").textContent = text;
    row.querySelector(".line-notes-toggle").lastChild.textContent = text ? "Editar nota" : "Agregar nota";
  }

  let clearArmed = false;
  let clearTimer = null;

  /** "Vaciar" pide confirmación en dos pasos para evitar borrados accidentales. */
  function clearCart() {
    if (!clearArmed) {
      clearArmed = true;
      cartClear.textContent = "¿Vaciar todo?";
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => { clearArmed = false; cartClear.textContent = "Vaciar"; }, 3000);
      return;
    }
    clearArmed = false;
    clearTimeout(clearTimer);
    state.cart = [];
    saveState();
    renderCart();
    showToast("Carrito vaciado");
  }

  /* ========================================================================
     11. FICHA DE PRODUCTO + PERSONALIZACIÓN
     ======================================================================== */
  function openProduct(itemId) {
    const item = byId(itemId);
    if (!item) return;
    state.modal = { itemId, qty: 1, selections: {} };
    pmImg.src = item.image || (item.foto ? photoUrl(item.foto, 800, 600) : PLACEHOLDERS[item.category]);
    pmImg.srcset = item.foto && !item.image ? `${photoUrl(item.foto, 400, 300)} 400w, ${photoUrl(item.foto, 800, 600)} 800w` : "";
    pmImg.sizes = "(min-width: 768px) 440px, 100vw";
    pmImg.dataset.fallback = item.image || item.foto ? item.category : "";
    pmImg.alt = item.name;
    pmCat.textContent = labelOf(item.category);
    pmName.textContent = item.name;
    pmDesc.textContent = item.desc;
    pmNotes.value = "";
    pmChips.innerHTML = (NOTE_CHIPS[item.category] || [])
      .map((n) => `<button type="button" class="chip" data-note="${esc(n)}" aria-pressed="false">${esc(n)}</button>`)
      .join("");
    renderOptions(item);
    updateModalTotals();
    openDialog(productModal, pmClose);
  }

  /** Dibuja los grupos de opciones (proteínas, variantes, extras…). */
  function renderOptions(item) {
    if (!hasOptions(item)) {
      pmOptions.hidden = true;
      pmOptions.innerHTML = "";
      return;
    }
    pmOptions.hidden = false;
    pmOptions.innerHTML = item.opciones
      .map((g) => {
        const req = g.tipo === "single" ? (g.min ? "Obligatorio" : "Opcional") : `Elige ${g.min === g.max ? g.min : `${g.min}–${g.max}`}`;
        const titleId = `opt-title-${esc(g.id)}`;
        return `<div class="opt-group" data-group="${esc(g.id)}" role="group" aria-labelledby="${titleId}">
          <p class="opt-title" id="${titleId}">${esc(g.titulo)} <span class="opt-req">${req}</span></p>
          <div class="chips">
            ${g.items.map((raw) => {
              const o = optItem(raw);
              const extra = o.precio ? ` <span class="chip-price">+${fmtUsd(o.precio)}</span>` : "";
              return `<button type="button" class="chip chip-option" data-option="${esc(o.label)}" aria-pressed="false">${esc(o.label)}${extra}</button>`;
            }).join("")}
          </div>
        </div>`;
      })
      .join("");
    syncOptionsUI();
  }

  function optionsValid(item) {
    return (item.opciones || []).every((g) => {
      const n = (state.modal.selections[g.id] || []).length;
      return n >= g.min && n <= g.max;
    });
  }

  function optionsHint(item) {
    for (const g of item.opciones || []) {
      const n = (state.modal.selections[g.id] || []).length;
      if (n < g.min) {
        return g.tipo === "single"
          ? `Selecciona una opción: ${g.titulo.toLowerCase()}.`
          : `Selecciona ${g.min - n} opción${g.min - n === 1 ? "" : "es"} más en "${g.titulo}".`;
      }
    }
    return "";
  }

  function syncOptionsUI() {
    const item = byId(state.modal.itemId);
    if (!item) return;
    pmOptions.querySelectorAll(".opt-group").forEach((groupEl) => {
      const sel = state.modal.selections[groupEl.dataset.group] || [];
      groupEl.querySelectorAll(".chip-option").forEach((chip) => {
        chip.setAttribute("aria-pressed", sel.includes(chip.dataset.option) ? "true" : "false");
      });
    });
    const hint = optionsHint(item);
    pmHint.hidden = !hint;
    pmHint.textContent = hint;
    pmAdd.disabled = !optionsValid(item);
  }

  function toggleOption(groupId, label) {
    const item = byId(state.modal.itemId);
    const g = (item.opciones || []).find((x) => x.id === groupId);
    if (!g) return;
    let cur = state.modal.selections[groupId] || [];
    if (g.tipo === "single") {
      cur = cur.includes(label) && g.min === 0 ? [] : [label];
    } else if (cur.includes(label)) {
      cur = cur.filter((x) => x !== label);
    } else if (cur.length < g.max) {
      cur = [...cur, label];
    } else {
      showToast(`Máximo ${g.max} opciones en "${g.titulo}"`);
      return;
    }
    state.modal.selections[groupId] = cur;
    syncOptionsUI();
    updateModalTotals();
  }

  function updateModalTotals() {
    const item = byId(state.modal.itemId);
    if (!item) return;
    pmQty.textContent = state.modal.qty;
    const unit = unitPrice({ itemId: item.id, opciones: state.modal.selections });
    pmUsd.textContent = fmtUsd(item.price);
    pmBs.dataset.usd = item.price;
    pmBs.textContent = bsText(item.price);
    pmTotal.textContent = fmtUsd(unit * state.modal.qty);
  }

  function changeModalQty(delta) {
    state.modal.qty = Math.max(1, Math.min(50, state.modal.qty + delta));
    updateModalTotals();
  }

  function syncChips() {
    const parts = pmNotes.value.split(",").map((s) => s.trim());
    pmChips.querySelectorAll(".chip").forEach((c) => {
      c.setAttribute("aria-pressed", parts.includes(c.dataset.note) ? "true" : "false");
    });
  }

  function toggleChip(chip) {
    const text = chip.dataset.note;
    const parts = pmNotes.value.split(",").map((s) => s.trim()).filter(Boolean);
    const idx = parts.indexOf(text);
    if (idx >= 0) parts.splice(idx, 1);
    else parts.push(text);
    pmNotes.value = parts.join(", ");
    syncChips();
  }

  /* ========================================================================
     12. WHATSAPP
     ======================================================================== */
  function buildMessage() {
    const c = state.customer;
    const sub = subtotal();
    const lines = state.cart.map((l) => {
      const item = byId(l.itemId);
      const variant = selectionsLabel(l);
      const head = `• ${l.qty}× ${item.name}${variant ? ` (${variant})` : ""} — ${fmtUsd(unitPrice(l) * l.qty)}`;
      return l.notes ? `${head}\n   ↳ ${l.notes}` : head;
    });
    const msg = [
      "🔥 *BURGUER HOUSE* — Pedido nuevo",
      "",
      `👤 *Nombre:* ${c.name.trim() || "—"}`,
      `🛵 *Entrega:* ${state.delivery === "delivery" ? "Delivery (confirmar costo de envío)" : "Retiro en local"}`,
    ];
    if (state.delivery === "delivery" && c.address.trim()) msg.push(`📍 *Dirección:* ${c.address.trim()}`);
    if (c.notes.trim()) msg.push(`📝 *Notas del pedido:* ${c.notes.trim()}`);
    msg.push("", "🧾 *Pedido*", ...lines, "", `💰 *Subtotal:* ${fmtUsd(sub)}`);
    if (state.rate) {
      msg.push(`💱 *Tasa BCV:* ${fmtBs(state.rate)} (tasa del día)`, `💵 *Total:* ${fmtUsd(sub)} ≈ *${fmtBs(sub * state.rate)}*`);
    } else {
      msg.push(`💵 *Total:* ${fmtUsd(sub)}`);
    }
    msg.push("", "_Cambio BCV tasa del día_", "_RIF J-508488547_");
    return msg.join("\n");
  }

  function sendOrder() {
    if (!state.cart.length) return;
    if (state.delivery === "delivery" && !custAddress.value.trim()) {
      custAddress.focus();
      showToast("Ingresa la dirección de entrega");
      return;
    }
    if (!isWhatsappConfigured()) {
      waWarning.hidden = false;
      showToast("Configura el número de WhatsApp en app.js");
      console.warn("[Burguer House] Configura CONFIG.whatsappNumber en app.js para enviar pedidos.");
      return;
    }
    waWarning.hidden = true;
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, "_blank", "noopener");
    showToast("Abriendo WhatsApp con tu pedido…");
  }

  /* ========================================================================
     13. DIÁLOGOS (animación de apertura/cierre, bloqueo de scroll, foco)
     ======================================================================== */
  let lastFocus = null;

  function openDialog(dialog, focusEl) {
    lastFocus = document.activeElement;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.body.classList.add("no-scroll");
    if (dialog === cartDrawer) {
      cartButton.setAttribute("aria-expanded", "true");
      cartFab.setAttribute("aria-expanded", "true");
      cartBody.scrollTop = 0;
    }
    if (focusEl) requestAnimationFrame(() => focusEl.focus({ preventScroll: true }));
  }

  function closeDialog(dialog) {
    if (!dialog.open) return;
    const finish = () => {
      dialog.classList.remove("is-closing");
      if (dialog.open && typeof dialog.close === "function") dialog.close();
      document.body.classList.remove("no-scroll");
      if (dialog === cartDrawer) {
        cartButton.setAttribute("aria-expanded", "false");
        cartFab.setAttribute("aria-expanded", "false");
      }
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof dialog.close !== "function") { finish(); return; }

    dialog.classList.add("is-closing");
    let done = false;
    const once = () => { if (done) return; done = true; dialog.removeEventListener("transitionend", onEnd); finish(); };
    const onEnd = (e) => { if (e.target === dialog && e.propertyName === "transform") once(); };
    dialog.addEventListener("transitionend", onEnd);
    setTimeout(once, 450);
  }

  [productModal, cartDrawer, bcvModal].forEach((dialog) => {
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); closeDialog(dialog); });
    // Cerrar al tocar el fondo (el destino es el propio diálogo y el punto cae fuera de su rectángulo)
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside) closeDialog(dialog);
    });
  });

  function showToast(message, ms = 2400) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toastEl.classList.remove("is-visible"), ms);
  }

  /* ========================================================================
     14. MARCA
     ======================================================================== */
  const LOGO_SVG = brandMark.querySelector("svg")?.outerHTML || "";
  const logoMarkup = () => LOGO_SVG;

  function applyBrand() {
    if (!CONFIG.logoSrc) return;
    brand.innerHTML = `<img class="brand-img" src="${esc(CONFIG.logoSrc)}" alt="Burguer House" />`;
  }

  function injectIcons() {
    document.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = ICONS[el.dataset.icon] || ""; });
    emptyArt.innerHTML = logoMarkup();
  }

  function renderFooter() {
    footerCategories.innerHTML = CATEGORIES.map(
      (c) => `<li><button type="button" class="link-btn" data-footer-category="${c.id}">${esc(c.label)}</button></li>`
    ).join("");
    $("year").textContent = new Date().getFullYear();
    if (isWhatsappConfigured()) footerWhatsapp.href = `https://wa.me/${CONFIG.whatsappNumber}`;
    else {
      footerWhatsapp.removeAttribute("href");
      footerWhatsapp.setAttribute("aria-disabled", "true");
      footerWhatsapp.classList.add("footer-muted");
    }
  }

  /* ========================================================================
     14b. HEADER QUE SE OCULTA AL BAJAR + BOTÓN FLOTANTE DEL CARRITO
     ======================================================================== */
  let headerHidden = false;
  let footerInView = false;
  let lastScrollY = window.scrollY;
  const footerEl = document.querySelector(".site-footer");

  /** El FAB se muestra solo si el header está oculto y el footer no está en pantalla. */
  function updateFab() {
    const show = headerHidden && !footerInView;
    cartFab.hidden = !show;
    document.body.classList.toggle("header-hidden", show);
    // Al ocultarse el header, el botón flotante hereda el acceso al carrito.
    if (show) cartFab.setAttribute("aria-expanded", cartDrawer.open ? "true" : "false");
  }

  function setHeaderHidden(hidden) {
    if (headerHidden === hidden) return;
    headerHidden = hidden;
    siteHeader.classList.toggle("is-hidden", hidden);
    updateFab();
  }

  if (footerEl && "IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      footerInView = entries[0].isIntersecting;
      updateFab();
    }).observe(footerEl);
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const delta = y - lastScrollY;
      if (y < 90) setHeaderHidden(false);
      else if (delta > 6 && y > 160) setHeaderHidden(true);   // bajando: oculta
      else if (delta < -6) setHeaderHidden(false);             // subiendo: muestra
      lastScrollY = y;
      scrollTicking = false;
    });
  }

  /* ========================================================================
     15. EVENTOS
     ======================================================================== */
  tabsEl.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (tab) setCategory(tab.dataset.category);
  });

  const onSearch = debounce(() => {
    state.query = searchInput.value.trim();
    searchClear.hidden = !state.query;
    renderMenu();
  }, 120);
  searchInput.addEventListener("input", onSearch);
  searchClear.addEventListener("click", () => { resetFilters(); searchInput.focus(); });
  clearFilters.addEventListener("click", () => { resetFilters(); searchInput.focus(); });
  emptyReset.addEventListener("click", () => { resetFilters(); });

  function resetFilters() {
    searchInput.value = "";
    state.query = "";
    searchClear.hidden = true;
    setCategory("todas");
  }

  /** Handler compartido: grid del menú y carrusel de combos usan la misma lógica. */
  function onProductGridClick(e) {
    const add = e.target.closest("[data-add]");
    if (add) {
      const item = byId(add.dataset.add);
      // Productos con opciones: abrir personalización antes de agregar.
      if (hasOptions(item)) { openProduct(item.id); return; }
      addToCart(add.dataset.add);
      add.innerHTML = ICONS.check;
      add.classList.add("is-added");
      clearTimeout(add._timer);
      add._timer = setTimeout(() => { add.innerHTML = ICONS.plus; add.classList.remove("is-added"); }, 600);
      return;
    }
    const open = e.target.closest("[data-open]");
    if (open) openProduct(open.dataset.open);
  }
  menuSections.addEventListener("click", onProductGridClick);
  comboCarousel.addEventListener("click", onProductGridClick);

  // Carrusel: flechas (solo escritorio), dots y "Ver todos"
  carouselPrev.addEventListener("click", () => scrollCarousel(-1));
  carouselNext.addEventListener("click", () => scrollCarousel(1));
  comboCarousel.addEventListener("scroll", () => requestAnimationFrame(updateCarouselState), { passive: true });
  window.addEventListener("resize", debounce(updateCarouselState, 150));
  comboDots.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-dot]");
    if (dot) comboCarousel.scrollTo({ left: Number(dot.dataset.dot) * carouselStep(), behavior: "smooth" });
  });
  featuredAll.addEventListener("click", (e) => {
    e.preventDefault();
    // "Ver todos" solo es visible con "Todas"; por robustez, limpia filtros antes de saltar.
    if (state.category !== "todas" || state.query) {
      searchInput.value = "";
      state.query = "";
      searchClear.hidden = true;
      state.category = "todas";
      syncTabs();
      renderMenu();
    }
    const target = document.getElementById("combos");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Tasa BCV (header + carrito)
  [bcvInput, bcvInputDrawer].forEach((input) => {
    input.addEventListener("input", () => handleRateInput(input));
    input.addEventListener("blur", () => {
      input.removeAttribute("aria-invalid");
      input.value = state.rate ? fmtRateInput(state.rate) : "";
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
  });
  bcvForm.addEventListener("submit", (e) => e.preventDefault());
  bcvRefresh.addEventListener("click", () => refreshRate(bcvRefresh));
  bcvRefreshDrawer.addEventListener("click", () => refreshRate(bcvRefreshDrawer));
  bcvPill.addEventListener("click", () => openDialog(bcvModal, bcvInput));
  bcvClose.addEventListener("click", () => closeDialog(bcvModal));
  searchToggle.addEventListener("click", () => {
    searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => searchInput.focus({ preventScroll: true }), 350);
  });

  // Ficha de producto / personalización
  pmClose.addEventListener("click", () => closeDialog(productModal));
  productModal.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => changeModalQty(Number(b.dataset.step))));
  pmOptions.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip-option");
    if (chip) toggleOption(chip.closest(".opt-group").dataset.group, chip.dataset.option);
  });
  pmChips.addEventListener("click", (e) => { const chip = e.target.closest(".chip"); if (chip) toggleChip(chip); });
  pmNotes.addEventListener("input", syncChips);
  pmAdd.addEventListener("click", () => {
    const { itemId, qty, selections } = state.modal;
    const item = byId(itemId);
    if (!item || !optionsValid(item)) return;
    closeDialog(productModal);
    addToCart(itemId, qty, pmNotes.value, selections);
    showToast(`Agregado: ${item.name}${qty > 1 ? ` ×${qty}` : ""}`);
  });

  // Carrito (botón del header + botón flotante)
  cartButton.addEventListener("click", () => openDialog(cartDrawer, cartClose));
  cartFab.addEventListener("click", () => openDialog(cartDrawer, cartClose));
  cartClose.addEventListener("click", () => closeDialog(cartDrawer));
  cartClear.addEventListener("click", clearCart);
  cartBody.addEventListener("click", onCartBodyClick);
  cartBody.addEventListener("input", onCartBodyInput);

  checkoutForm.addEventListener("click", (e) => {
    const seg = e.target.closest("[data-delivery]");
    if (seg) { state.delivery = seg.dataset.delivery; saveState(); syncDeliveryUI(); if (state.delivery === "delivery") custAddress.focus(); }
  });
  [custName, custAddress, custNotes].forEach((input) => {
    input.addEventListener("input", () => {
      state.customer[input === custName ? "name" : input === custAddress ? "address" : "notes"] = input.value;
      saveState();
    });
  });
  checkoutForm.addEventListener("submit", (e) => { e.preventDefault(); sendOrder(); });

  footerCategories.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-footer-category]");
    if (!btn) return;
    setCategory(btn.dataset.footerCategory);
    menuEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  footerWhatsapp.addEventListener("click", (e) => {
    if (!isWhatsappConfigured()) { e.preventDefault(); showToast("Configura el número de WhatsApp en app.js"); }
  });

  window.addEventListener("scroll", onScroll, { passive: true });

  /* ========================================================================
     16. INICIO
     ======================================================================== */
  function init() {
    injectIcons();
    applyBrand();
    renderFooter();
    loadState();
    custName.value = state.customer.name;
    custAddress.value = state.customer.address;
    custNotes.value = state.customer.notes;
    renderTabs();
    renderFeatured();
    renderMenu();
    renderCart();
    updateRateUI({ announce: false });
    setHeaderHidden(false);

    // Primera visita sin tasa guardada: intenta traer la tasa BCV del día en silencio.
    if (!state.rate) refreshRate(bcvRefresh, { silent: true });
  }

  init();
})();
