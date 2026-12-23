# Burguer House — Menú web (HTML · CSS · JS)

Menú digital mobile-first para **Burguer House** (RIF `J-508488547`) con buscador, filtros por
categoría, conversor de tasa BCV en vivo, personalización de productos, carrito persistente y
pedido por WhatsApp, más un panel de administración para cambiar fotos y gestionar pedidos.
Sin frameworks ni dependencias (Google Fonts es el único recurso externo; si no hay conexión, se
usan fuentes del sistema).

## Cómo abrirlo

No requiere instalación ni servidor: haz doble clic en `index.html` (y en `admin.html` para la
administración). Para publicarlo, sube los archivos (y la carpeta `fotos/` si usas fotos propias)
a cualquier hosting estático (Netlify, Vercel, GitHub Pages, cPanel…).

## Estructura

```
Burguer_House/
├── index.html     Carta: header, buscador, tabs, grid, carrusel, modal, carrito y footer
├── styles.css     Variables (:root), layout responsivo, textura, animaciones
├── app.js         Búsqueda, tasa BCV, carrito, opciones, pedidos y WhatsApp
├── menu-data.js   Catálogo compartido: CATEGORIES, MENU_ITEMS, opciones y notas
├── admin.html     Panel de administración (login, fotos y pedidos)
├── admin.css      Estilos del panel
├── admin.js       Acceso, cambio de fotos, estados de pedidos y exportación a Excel
├── integration-config.js URL del endpoint de Google Apps Script
├── Code.gs         Receptor de pedidos y estados para Google Sheets
└── README.md
```

## 1) Número de WhatsApp (obligatorio)

Abre `app.js`, busca la sección **CONFIGURACIÓN** (al inicio) y reemplaza el número:

```js
whatsappNumber: "584129502105", // código de país + número, SIN "+" ni espacios
```

Número configurado para Burguer House: **+58 412-9502105**. El botón abre el chat con un mensaje
profesional que incluye ID, nombre, teléfono, entrega, productos/variantes/notas, subtotal, tasa BCV
y total en USD/Bs.

## 2) Logo

El header usa un logo vectorial de respaldo (llama + hamburguesa + audífonos). Para usar tu logo
real, guarda la imagen junto a `index.html` (por ejemplo `logo.png`, fondo transparente, ~400 px
de alto) e indica la ruta en `CONFIG.logoSrc`:

```js
logoSrc: "logo.png",
```

## 3) Fotos de los productos

Cada producto trae una **foto de demostración** de Unsplash acorde a su categoría (campo `foto`
en `MENU_ITEMS`, dentro de `menu-data.js`). Se cargan con `loading="lazy"` y, si alguna no carga, se
muestra una ilustración limpia de respaldo.

La forma más rápida de cambiar las fotos es desde el panel de administración (`admin.html`, ver
sección 7). También puedes hacerlo a mano:

Para usar tus fotos reales recortadas de las imágenes del menú:

1. **Recorta** cada producto desde la imagen original. En Windows usa *Recortes y anotaciones*
   (`Win + Shift + S`) o un editor gratuito como [Photopea](https://photopea.com).
2. **Encuadre**: relación **4:3** (horizontal), producto centrado con un margen de ~10 %. Evita
   incluir texto o precios del arte original.
3. **Tamaño y peso**: 800 × 600 px (mínimo 600 × 450), JPG o WebP, menos de 200 KB. Nombre en
   minúsculas, sin espacios ni acentos: `clasica.jpg`, `parrilla-de-la-casa.jpg`…
4. Guarda todo en una carpeta `fotos/` junto a `index.html` y añade `image` al producto en
   `menu-data.js` (tiene prioridad sobre la foto demo):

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
- **Productos y precios**: arreglo `MENU_ITEMS` en `menu-data.js` (nombres y precios exactos del menú).
- **Carrito en móvil**: hoja inferior; en tablet/escritorio, panel lateral derecho. El header (con el carrito y su contador) se oculta al bajar y reaparece al subir; mientras está oculto aparece un botón flotante del carrito con total y contador.

## 7) Administración (`admin.html`)

Panel de acceso privado para el personal. Se entra desde el enlace **Administración** del footer.

- **Acceso**: usuario y contraseña definidos por el negocio. Para cambiarlos edita `CREDENTIALS`
  al inicio de `admin.js`; el archivo incluye el comando para generar el nuevo hash SHA-256.
  La sesión dura lo que la pestaña del navegador.
- **Productos**: por cada producto puedes **subir una foto** (se recorta/comprime a 800 × 600),
  pegar una **URL** o **restaurar** la original. Los cambios se guardan en el navegador y se aplican
  a la carta al instante.
- **Guardar las fotos en GitHub**: abre **Publicar fotos en GitHub** en el panel y pega un
  **token fino** de GitHub. Al publicar, cada foto se sube como archivo real a `fotos/<id>.jpg` y se
  actualiza `images.json` en el repositorio (rama `main`), así el cambio queda permanente y lo ve
  todo el mundo.
  1. GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate new token.
  2. *Repository access*: solo `JesusMatuss/Burguer_House`.
  3. *Permissions* → **Contents: Read and write**.
  4. Copia el token y pégalo en el panel. Se guarda solo en esa pestaña (`sessionStorage`) y nunca
     se publica.
  - Alternativa manual: **Exportar images.json**, guardar las fotos en `fotos/` y subir todo con
    `git add fotos images.json && git commit && git push`.
- **Pedidos**: nombre y teléfono son obligatorios en el checkout. Cada pedido se guarda localmente
  y, cuando se conecta Google Sheets (sección 8), se envía al libro central con estado
  **Pendiente → En producción → Realizado**. Si un pedido local se mueve de estado desde el panel,
  también se envía la actualización a la hoja.
  - **Exportar a Excel** descarga un CSV con BOM y separador `;`, listo para abrir en Excel
    (ID, fecha, estado, nombre, teléfono, entrega, productos con variantes/notas, precio, tasa BCV y total Bs).
- **Alcance**: el libro de Google Sheets es central; las fotos personalizadas y la lista visible del
  panel siguen siendo locales a cada navegador. El staff puede ver y editar el estado de cualquier
  fila directamente en la hoja. Leer pedidos del libro dentro del panel para seguimiento compartido
  será la siguiente fase.
- **Seguridad**: el acceso es una barrera de cortesía en un sitio estático; cualquiera con acceso al
  código podría saltarla. No guardes datos sensibles en el panel. Si necesitas protección real,
  requiere un backend con autenticación.

## 8) Guardar pedidos en Google Sheets / Excel

El checkout pide **nombre y teléfono obligatorios**. Al confirmar, crea un registro local y manda el
pedido a Google Sheets en paralelo a la apertura de WhatsApp. La hoja incluye estas columnas:

> **Pendiente de conectar:** `integration-config.js` viene con la URL vacía porque todavía no existe
> un deployment de Apps Script asociado a tu Google Sheet. El registro online empieza después de
> completar los pasos siguientes y poner tu URL `/exec`.

`ID · Fecha creación · Última actualización · Nombre · Teléfono · Precio USD · Productos · Estado · Total Bs · Tasa BCV · Entrega · Dirección · Notas · Productos JSON`

La columna `Productos JSON` conserva producto, variante, cantidad, precio unitario y notas para
implementar seguimiento/producción más adelante. Los estados persistidos son **Pendiente**,
**En producción** y **Realizado**. El Google Sheet puede descargarse como `.xlsx` desde Google Sheets.

### Conectar el Sheet

1. Crea un Google Sheet privado para Burguer House y copia su ID desde la URL:
   `https://docs.google.com/spreadsheets/d/ESTE_ES_EL_ID/edit`.
2. En la hoja: **Extensiones → Apps Script**. Reemplaza el contenido de `Code.gs` con el archivo
   `Code.gs` de este proyecto y guarda.
3. En Apps Script: **Project Settings → Script Properties → Add script property**:
   - Property: `SHEET_ID`
   - Value: el ID copiado en el paso 1.
4. **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone** (necesario para que el checkout público pueda escribir).
   - Despliega y autoriza el script. Copia la URL terminada en `/exec`.
5. Abre `integration-config.js` y pega esa URL:

```js
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/TU_ID_DE_DEPLOYMENT/exec";
```

6. Sube el cambio a GitHub (`integration-config.js` y `Code.gs`) y haz un pedido de prueba. Apps
   Script creará la pestaña **Pedidos** y sus encabezados automáticamente. Si cambias `Code.gs`,
   actualiza el deployment con **Deploy → Manage deployments → Edit → New version → Deploy**.

### Qué se sincroniza ahora y qué queda para seguimiento

- Cada pedido de **cualquier cliente/dispositivo** se envía al libro central; nombre, teléfono,
  productos/variantes, precio USD, tasa y estado inicial quedan en la fila.
- El panel web sigue mostrando sus pedidos locales. Si cambias el estado de un pedido que aparece
  ahí, también envía el cambio al libro. El staff puede actualizar cualquier fila directamente en
  la columna **Estado** del Google Sheet.
- El siguiente paso de seguimiento será autenticar el panel y leer los pedidos del Sheet para
  mostrar Producción/Realizados entre dispositivos. No se expone ahora una lectura pública porque
  revelaría nombres, teléfonos y direcciones de clientes.
- El navegador usa un `POST` simple `no-cors`: WhatsApp no se bloquea, pero el navegador tampoco
  puede confirmar la respuesta de Google. Revisa la pestaña **Ejecuciones** de Apps Script y el
  Sheet al probar.

**Aviso de seguridad:** el web app público puede recibir escrituras de cualquiera que conozca su URL;
la hoja sigue privada, pero el endpoint puede recibir spam. El acceso del panel no protege ese
endpoint. Para operación de producción recomendamos poner delante autenticación/anti-abuso en un
backend o Cloudflare Worker antes de guardar datos personales de clientes.

## Accesibilidad y rendimiento

Contraste AA en los textos sobre fondos oscuros, navegación por teclado (Escape cierra los
diálogos, foco visible), `prefers-reduced-motion` respetado y sin desbordes horizontales desde
320 px de ancho.
