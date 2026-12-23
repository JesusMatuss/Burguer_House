# Burguer House — Menú web (HTML · CSS · JS)

Menú digital mobile-first para **Burguer House** (RIF `J-508488547`) con buscador, filtros por
categoría, conversor de tasa BCV en vivo, personalización de productos, carrito persistente y
pedido por WhatsApp. Sin frameworks ni dependencias: solo `index.html`, `styles.css` y `app.js`
(Google Fonts es el único recurso externo; si no hay conexión, se usan fuentes del sistema).

## Cómo abrirlo

No requiere instalación ni servidor: haz doble clic en `index.html`. Para publicarlo, sube los
tres archivos (y la carpeta `fotos/` si usas fotos propias) a cualquier hosting estático
(Netlify, Vercel, GitHub Pages, cPanel…).

## Estructura

```
Burguer_House/
├── index.html   Estructura: header, buscador, tabs, grid, modal, carrito y footer
├── styles.css   Variables (:root), layout responsivo, textura, animaciones
├── app.js       Catálogo MENU_ITEMS, opciones, búsqueda, tasa BCV, carrito, WhatsApp
└── README.md
```

## 1) Número de WhatsApp (obligatorio)

Abre `app.js`, busca la sección **CONFIGURACIÓN** (al inicio) y reemplaza el número:

```js
whatsappNumber: "584120000000", // ← tu número: código de país + número, SIN "+" ni espacios
```

Ejemplo Venezuela: `58` + `4120000000` → `"584120000000"`. Mientras el valor siga siendo el de
ejemplo, el botón "Pedir por WhatsApp" mostrará un aviso en lugar de abrir el enlace.

## 2) Logo

El header usa un logo vectorial de respaldo (llama + hamburguesa + audífonos). Para usar tu logo
real, guarda la imagen junto a `index.html` (por ejemplo `logo.png`, fondo transparente, ~400 px
de alto) e indica la ruta en `CONFIG.logoSrc`:

```js
logoSrc: "logo.png",
```

## 3) Fotos de los productos

Cada producto trae una **foto de demostración** de Unsplash acorde a su categoría (campo `foto`
en `MENU_ITEMS`). Se cargan con `loading="lazy"` y, si alguna no carga, se muestra una
ilustración limpia de respaldo.

Para usar tus fotos reales recortadas de las imágenes del menú:

1. **Recorta** cada producto desde la imagen original. En Windows usa *Recortes y anotaciones*
   (`Win + Shift + S`) o un editor gratuito como [Photopea](https://photopea.com).
2. **Encuadre**: relación **4:3** (horizontal), producto centrado con un margen de ~10 %. Evita
   incluir texto o precios del arte original.
3. **Tamaño y peso**: 800 × 600 px (mínimo 600 × 450), JPG o WebP, menos de 200 KB. Nombre en
   minúsculas, sin espacios ni acentos: `clasica.jpg`, `parrilla-de-la-casa.jpg`…
4. Guarda todo en una carpeta `fotos/` junto a `index.html` y añade `image` al producto en
   `app.js` (tiene prioridad sobre la foto demo):

```js
{ id: "hb-clasica", category: "hamburguesas", name: "Clásica", price: 4.6,
  desc: "Carne, Huevo, Jamón, Lechuga, Tomate, Cebolla, Queso Amarillo y Papa Rallada.",
  image: "fotos/clasica.jpg" },
```

Las fotos de demostración son referenciales: no representan los platos reales del local.

## 4) Personalización de productos (opciones)

Los productos con variantes llevan un arreglo `opciones`. Al pulsar su botón "+" (o la tarjeta)
se abre un **modal de personalización**; el producto no se agrega hasta elegir lo obligatorio.
Las selecciones se guardan en el carrito y en el mensaje de WhatsApp, y dos unidades con
opciones distintas son líneas separadas (ej.: `Mixta (Carne + Chorizo)`).

Estructura reutilizable:

```js
opciones: [
  { id: "proteina", titulo: "Elige una proteína", tipo: "single", min: 1, max: 1,
    items: ["Carne", "Pollo", "Chorizo"] },

  // Elegir exactamente 2 (Hamburguesa Mixta):
  { id: "proteina", titulo: "Elige dos proteínas", tipo: "multi", min: 2, max: 2,
    items: ["Carne", "Pollo", "Chorizo"] },

  // Extras con recargo (opcional):
  { id: "extra", titulo: "Extras", tipo: "multi", min: 0, max: 3,
    items: [{ label: "Extra queso", precio: 0.5 }, { label: "Tocineta", precio: 1 }] },

  // Quitar ingredientes (se muestra como "Sin Cebolla"):
  { id: "sin", titulo: "Quitar ingredientes", tipo: "multi", min: 0, max: 3,
    prefijo: "Sin ", items: ["Cebolla", "Tomate", "Lechuga"] },
]
```

Ya configurados: **Especial** (1 proteína), **Mixta** (2 proteínas) y **Shawarma Especial**
(Carne / Pollo / Mixto). Las notas rápidas por categoría están en `NOTE_CHIPS`.

## 5) Tasa BCV

- **Píldora del header**: la tasa vive en una píldora discreta (`BCV: Bs XX,XX`) en la sub-barra, junto a las categorías. Al tocarla se abre un modal con el input editable, la hora de actualización y el botón de actualización automática.
- **Manual**: escribe la tasa del día en el modal (o en el campo del carrito) y todos los precios en `Bs` se recalculan al instante.
- **Automática**: el botón "Actualizar tasa del día" consulta la tasa oficial del BCV desde una API pública
  (`ve.dolarapi.com`). La primera visita intenta actualizarla sola; sin conexión, se ingresa a mano.
- La última tasa (con su hora y origen), el carrito y los datos de entrega se guardan en `localStorage`.

El **carrusel de Combos destacados**, arriba del menú, reutiliza los mismos combos: foto integrada,
badge glass, dots de progreso, scroll-snap y flechas solo en escritorio. Se oculta al filtrar por otra
categoría o al buscar.

## 6) Personalización rápida

- **Colores**: variables en `:root` al inicio de `styles.css`.
- **Productos y precios**: arreglo `MENU_ITEMS` en `app.js` (nombres y precios exactos del menú).
- **Carrito en móvil**: hoja inferior; en tablet/escritorio, panel lateral derecho. El header (con el carrito y su contador) se oculta al bajar y reaparece al subir; mientras está oculto aparece un botón flotante del carrito con total y contador.

## Accesibilidad y rendimiento

Contraste AA en los textos sobre fondos oscuros, navegación por teclado (Escape cierra los
diálogos, foco visible), `prefers-reduced-motion` respetado y sin desbordes horizontales desde
320 px de ancho.
