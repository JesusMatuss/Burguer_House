/* ==========================================================================
   Burguer House — menu-data.js
   Datos compartidos del menú: los usan la carta (app.js) y la administración
   (admin.js). Edita aquí productos, precios, categorías y opciones.
   ========================================================================== */
(() => {
  "use strict";

  /* Estructura de cada producto:
     { id, category, name, price, foto | image, desc,
       opciones: [ { id, titulo, tipo: "single" | "multi", min, max,
                     prefijo, items: ["Carne", ...] | [{ label, precio }] } ] }

     · foto:  ID de foto de demostración (Unsplash).
     · image: ruta de una foto propia (tiene prioridad), ej. "fotos/clasica.jpg".
     · Las imágenes también se pueden cambiar desde admin.html (se guardan
       como overrides locales o en images.json).
     · Un producto CON opciones abre el modal de personalización antes de
       agregarse al carrito; sin opciones, el "+" agrega directo.
  */

  const PROTEINAS = ["Carne", "Pollo", "Chorizo"];

  const CATEGORIES = [
    { id: "hamburguesas", label: "Hamburguesas" },
    { id: "perros-calientes", label: "Perros Calientes" },
    { id: "especialidades", label: "Especialidades" },
    { id: "combos", label: "Combos" },
    { id: "papas-fritas", label: "Papas Fritas" },
  ];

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

  window.BURGUER_HOUSE_DATA = { PROTEINAS, CATEGORIES, MENU_ITEMS, CATEGORY_NOTES, NOTE_CHIPS };
})();
