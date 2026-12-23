/* ==========================================================================
   Burguer House — admin.js
   Acceso, fotos del menú y pedidos. Datos del menú: menu-data.js
   ========================================================================== */
(() => {
  "use strict";

  /* ========================================================================
     1. CONFIGURACIÓN
     ======================================================================== */
  const CREDENTIALS = {
    user: "BurguerGroup",
    // SHA-256 de "usuario:contraseña" (no se guarda la contraseña en texto plano).
    // Para cambiarla: node -e "console.log(require('crypto').createHash('sha256').update('Usuario:NuevaClave').digest('hex'))"
    sha256: "c6f81e1939bd4aeb2531fc91fe598e6e2721600ba3d2b4dbcc50d991482301f7",
  };
  const SESSION_KEY = "burguerHouse.admin.v1";
  const IMAGE_STORE_KEY = "burguerHouse.images.v1";
  const ORDERS_KEY = "burguerHouse.orders.v1";
  const STATUS = [
    { id: "nuevo", label: "Pendiente" },
    { id: "produccion", label: "En producción" },
    { id: "realizado", label: "Realizado" },
  ];
  const STATUS_LABEL = Object.fromEntries(STATUS.map((s) => [s.id, s.label]));
  const SHEETS_API = window.BH_SHEETS;

  const { CATEGORIES, MENU_ITEMS } = window.BURGUER_HOUSE_DATA;

  /* ========================================================================
     2. UTILIDADES
     ======================================================================== */
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const normalize = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const labelOf = (id) => (CATEGORIES.find((c) => c.id === id) || {}).label || "";
  const fmtUsd = (n) => "$" + Number(n || 0).toFixed(2);
  const fmtBs = (n) => {
    const [int, dec] = Number(n || 0).toFixed(2).split(".");
    return "Bs " + int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + dec;
  };
  const photoUrl = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=400&h=300&q=70`;

  function toast(message, ms = 2400) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("is-visible"), ms);
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function sha256(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  /** Redimensiona y comprime la imagen antes de guardarla (localStorage tiene límite). */
  function shrinkImage(file, maxW = 800, maxH = 600, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) { reject(new Error("No es una imagen")); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Imagen inválida"));
        img.onload = () => {
          const scale = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ========================================================================
     3. ACCESO
     ======================================================================== */
  const loginView = $("loginView");
  const adminView = $("adminView");
  const loginForm = $("loginForm");
  const userInput = $("userInput");
  const passInput = $("passInput");
  const loginError = $("loginError");
  const loginBtn = $("loginBtn");
  const logoutBtn = $("logoutBtn");

  function showLoginError(message) {
    loginError.textContent = message;
    loginError.hidden = false;
  }

  function showAdmin() {
    loginView.hidden = true;
    adminView.hidden = false;
    logoutBtn.hidden = false;
    renderProducts();
    renderOrders();
    $("tabProducts").focus({ preventScroll: true });
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    adminView.hidden = true;
    loginView.hidden = false;
    logoutBtn.hidden = true;
    passInput.value = "";
    userInput.focus();
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const user = userInput.value.trim();
    const pass = passInput.value;
    if (!user || !pass) { showLoginError("Escribe tu usuario y contraseña."); return; }
    if (!(window.crypto && crypto.subtle)) {
      showLoginError("Este navegador no permite validar el acceso. Usa Chrome, Edge o Firefox actualizado.");
      return;
    }
    loginBtn.disabled = true;
    try {
      const hash = await sha256(`${user}:${pass}`);
      if (user === CREDENTIALS.user && hash === CREDENTIALS.sha256) {
        sessionStorage.setItem(SESSION_KEY, "1");
        showAdmin();
        toast("Bienvenido a administración");
      } else {
        showLoginError("Usuario o contraseña incorrectos.");
        passInput.value = "";
        passInput.focus();
      }
    } finally {
      loginBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener("click", logout);

  /* ========================================================================
     4. FOTOS DEL MENÚ
     ======================================================================== */
  const productsGrid = $("productsGrid");
  const productFilter = $("productFilter");
  const imagesSummary = $("imagesSummary");
  const exportImages = $("exportImages");
  const importImages = $("importImages");

  function getOverrides() {
    try { return JSON.parse(localStorage.getItem(IMAGE_STORE_KEY)) || {}; } catch { return {}; }
  }

  function setOverrides(overrides) {
    try {
      localStorage.setItem(IMAGE_STORE_KEY, JSON.stringify(overrides));
      return true;
    } catch {
      toast("No hay espacio en este navegador. Usa una imagen más pequeña.");
      return false;
    }
  }

  function productImage(item, overrides) {
    const o = overrides[item.id];
    if (o) return o;
    if (item.image) return item.image;
    if (item.foto) return photoUrl(item.foto);
    return "";
  }

  function renderProducts() {
    const overrides = getOverrides();
    const q = normalize(productFilter.value.trim());
    const items = MENU_ITEMS.filter((i) => !q || normalize(`${i.name} ${labelOf(i.category)}`).includes(q));

    productsGrid.innerHTML = items.length
      ? items.map((item) => {
          const custom = Boolean(overrides[item.id]);
          const src = productImage(item, overrides);
          return `<article class="product-admin${custom ? " is-custom" : ""}" data-id="${item.id}">
            <div class="pa-media">
              ${src ? `<img src="${esc(src)}" alt="${esc(item.name)}" loading="lazy" />` : ""}
              ${custom ? `<span class="pa-flag">Personalizada</span>` : ""}
            </div>
            <div class="pa-body">
              <p class="pa-cat">${esc(labelOf(item.category))}</p>
              <h3 class="pa-name">${esc(item.name)}</h3>
              <div class="pa-actions">
                <label class="pa-btn" for="file-${item.id}">Subir foto</label>
                <input type="file" id="file-${item.id}" accept="image/*" hidden data-upload="${item.id}" />
                ${custom ? `<button type="button" class="pa-btn is-danger" data-restore="${item.id}">Restaurar</button>` : ""}
              </div>
              <div class="pa-url">
                <input class="url-input" type="url" placeholder="o pega una URL…" aria-label="URL de foto para ${esc(item.name)}" data-url-input="${item.id}" />
                <button type="button" class="pa-btn" data-url-apply="${item.id}">Aplicar</button>
              </div>
            </div>
          </article>`;
        }).join("")
      : `<div class="orders-empty"><strong>Sin resultados</strong><span>Prueba con otro nombre de producto.</span></div>`;

    imagesSummary.textContent = `${Object.keys(overrides).length} de ${MENU_ITEMS.length} productos con foto personalizada.`;
  }

  productFilter.addEventListener("input", renderProducts);

  productsGrid.addEventListener("change", async (e) => {
    const input = e.target.closest("[data-upload]");
    if (!input || !input.files || !input.files[0]) return;
    const id = input.dataset.upload;
    try {
      const dataUrl = await shrinkImage(input.files[0]);
      const overrides = getOverrides();
      overrides[id] = dataUrl;
      if (setOverrides(overrides)) { renderProducts(); toast("Foto actualizada en este navegador"); }
    } catch {
      toast("No se pudo procesar la imagen");
    }
    input.value = "";
  });

  productsGrid.addEventListener("click", (e) => {
    const restore = e.target.closest("[data-restore]");
    if (restore) {
      const overrides = getOverrides();
      delete overrides[restore.dataset.restore];
      setOverrides(overrides);
      renderProducts();
      toast("Foto original restaurada");
      return;
    }
    const apply = e.target.closest("[data-url-apply]");
    if (apply) {
      const id = apply.dataset.urlApply;
      const input = productsGrid.querySelector(`[data-url-input="${id}"]`);
      const url = input.value.trim();
      if (!/^https?:\/\/\S+$/i.test(url)) { toast("Escribe una URL válida (https://…)"); input.focus(); return; }
      const overrides = getOverrides();
      overrides[id] = url;
      if (setOverrides(overrides)) { renderProducts(); toast("Foto actualizada desde URL"); }
    }
  });

  exportImages.addEventListener("click", () => {
    const overrides = getOverrides();
    if (!Object.keys(overrides).length) { toast("No hay fotos personalizadas para exportar"); return; }
    download("images.json", JSON.stringify(overrides, null, 2), "application/json");
    toast("images.json exportado");
  });

  importImages.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Formato inválido");
      if (setOverrides({ ...getOverrides(), ...data })) { renderProducts(); toast("images.json importado"); }
    } catch {
      toast("El archivo no es un images.json válido");
    }
    e.target.value = "";
  });

  /* ========================================================================
     4b. PUBLICAR FOTOS EN GITHUB (API de contenidos)
     Las fotos se suben como archivos reales a fotos/ y images.json apunta a
     ellas, así el cambio queda en el repositorio y en el sitio publicado.
     ======================================================================== */
  const GITHUB = { owner: "JesusMatuss", repo: "Burguer_House", branch: "main" };
  const TOKEN_KEY = "burguerHouse.ghToken";
  const ghToken = $("ghToken");
  const ghPublish = $("ghPublish");
  const ghStatus = $("ghStatus");
  const ghState = $("ghState");

  const utf8ToBase64 = (text) => {
    const bytes = new TextEncoder().encode(text);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  };

  const ghTokenValue = () => ghToken.value.trim();

  function setGhStatus(text, kind = "") {
    ghStatus.textContent = text;
    ghStatus.classList.toggle("is-error", kind === "error");
    ghStatus.classList.toggle("is-ok", kind === "ok");
  }

  function syncGhState() {
    const hasToken = Boolean(ghTokenValue());
    ghState.textContent = hasToken ? "Token en esta pestaña" : "Opcional";
    ghState.classList.toggle("is-ready", hasToken);
  }

  async function ghRequest(path, options = {}) {
    const res = await fetch(`https://api.github.com/repos/${GITHUB.owner}/${GITHUB.repo}/${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${ghTokenValue()}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }

  /** Crea o actualiza un archivo del repo (necesita el sha si ya existe). */
  async function ghPutFile(filePath, base64, message) {
    let sha;
    try {
      const existing = await ghRequest(`contents/${filePath}?ref=${GITHUB.branch}`);
      sha = existing.sha;
    } catch { /* archivo nuevo */ }
    return ghRequest(`contents/${filePath}`, {
      method: "PUT",
      body: JSON.stringify({ message, content: base64, branch: GITHUB.branch, ...(sha ? { sha } : {}) }),
    });
  }

  async function publishImages() {
    const entries = Object.entries(getOverrides());
    if (!entries.length) { setGhStatus("No hay fotos personalizadas todavía. Cambia alguna foto primero.", "error"); return; }
    if (!ghTokenValue()) { setGhStatus("Escribe tu token de GitHub.", "error"); ghToken.focus(); return; }

    ghPublish.disabled = true;
    const manifest = {};
    const failed = [];
    let done = 0;
    try {
      for (const [id, value] of entries) {
        setGhStatus(`Subiendo ${done + 1}/${entries.length}: ${id}…`);
        try {
          if (value.startsWith("data:")) {
            const mime = value.slice(5, value.indexOf(";")) || "image/jpeg";
            const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
            const filePath = `fotos/${id}.${ext}`;
            await ghPutFile(filePath, value.split(",")[1] || "", `Foto: ${id}`);
            manifest[id] = filePath;
          } else {
            manifest[id] = value;
          }
          done++;
        } catch (err) {
          failed.push(`${id}: ${err.message}`);
        }
      }
      if (!Object.keys(manifest).length) throw new Error("No se pudo subir ninguna foto.");
      await ghPutFile("images.json", utf8ToBase64(JSON.stringify(manifest, null, 2)), "Actualizar images.json");
      setGhStatus(
        `Listo: ${done} foto(s) e images.json publicadas en GitHub.` + (failed.length ? `\nFallaron:\n${failed.join("\n")}` : ""),
        failed.length ? "error" : "ok"
      );
    } catch (err) {
      setGhStatus(`Error: ${err.message}${/bad credentials|401/i.test(err.message) ? " (revisa el token)" : ""}`, "error");
    } finally {
      ghPublish.disabled = false;
    }
  }

  ghToken.value = sessionStorage.getItem(TOKEN_KEY) || "";
  syncGhState();
  ghToken.addEventListener("input", () => {
    sessionStorage.setItem(TOKEN_KEY, ghToken.value.trim());
    syncGhState();
  });
  ghPublish.addEventListener("click", publishImages);

  /* ========================================================================
     5. PEDIDOS
     ======================================================================== */
  const ordersList = $("ordersList");
  const orderFilters = $("orderFilters");
  const ordersBadge = $("ordersBadge");
  const exportOrders = $("exportOrders");
  let orderFilter = "todos";

  function getOrders() {
    try {
      const list = JSON.parse(localStorage.getItem(ORDERS_KEY));
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function saveOrders(list) {
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list.slice(0, 500))); } catch { toast("No se pudo guardar el pedido"); }
  }

  const formatDate = (iso) => {
    const d = new Date(iso);
    return `${d.toLocaleDateString("es-VE")} · ${d.toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })}`;
  };

  function orderActions(status) {
    const btn = (target, label, danger = false) =>
      `<button type="button" class="pa-btn${danger ? " is-danger" : ""}" data-status="${target}">${label}</button>`;
    if (status === "nuevo") return btn("produccion", "Iniciar producción") + btn("realizado", "Marcar realizado");
    if (status === "produccion") return btn("realizado", "Marcar realizado") + btn("nuevo", "Volver a nuevo");
    return btn("produccion", "Reabrir");
  }

  function orderCard(o) {
    const items = (o.items || []).map((i) =>
      `<li><span class="qty">${Number(i.qty) || 1}×</span>
        <span>${esc(i.name)}${i.variant ? ` <span class="variant">(${esc(i.variant)})</span>` : ""}
        ${i.notes ? `<span class="note">· ${esc(i.notes)}</span>` : ""}</span></li>`
    ).join("");
    return `<article class="order-card" data-status="${esc(o.status || "nuevo")}" data-order="${esc(o.id)}">
      <div class="order-head">
        <span class="order-id">${esc(o.id)}</span>
        <span class="order-date">${esc(formatDate(o.createdAt))}</span>
        <span class="order-status">${esc(STATUS_LABEL[o.status] || o.status || "Nuevo")}</span>
      </div>
      <div class="order-meta">
        <span><strong>${esc(o.customer && o.customer.name ? o.customer.name : "Sin nombre")}</strong></span>
        ${o.customer && o.customer.phone ? `<a href="tel:${esc(o.customer.phone)}">📞 ${esc(o.customer.phone)}</a>` : ""}
        <span>${o.delivery === "delivery" ? "🛵 Delivery" : "🏠 Retiro en local"}${o.delivery === "delivery" && o.customer && o.customer.address ? ` · ${esc(o.customer.address)}` : ""}</span>
        ${o.customer && o.customer.notes ? `<span>📝 ${esc(o.customer.notes)}</span>` : ""}
      </div>
      <ul class="order-items">${items}</ul>
      <div class="order-foot">
        <span class="order-total">Subtotal <strong>${fmtUsd(o.subtotal)}</strong>${o.rate ? ` · Tasa ${fmtBs(o.rate)} · Total <strong>${fmtBs(o.totalBs)}</strong>` : ""}</span>
        <div class="order-actions">
          ${orderActions(o.status || "nuevo")}
          <button type="button" class="pa-btn is-danger" data-delete="${esc(o.id)}" aria-label="Eliminar pedido ${esc(o.id)}">Eliminar</button>
        </div>
      </div>
    </article>`;
  }

  function renderOrders() {
    const orders = getOrders();
    const counts = { todos: orders.length, nuevo: 0, produccion: 0, realizado: 0 };
    orders.forEach((o) => { const s = o.status || "nuevo"; if (counts[s] !== undefined) counts[s] += 1; });

    ordersBadge.hidden = counts.nuevo === 0;
    ordersBadge.textContent = counts.nuevo;

    orderFilters.innerHTML = [{ id: "todos", label: "Todos" }, ...STATUS]
      .map((s) => `<button type="button" class="chip" data-filter="${s.id}" aria-pressed="${orderFilter === s.id}">${s.label} <small>${counts[s.id]}</small></button>`)
      .join("");

    const list = orderFilter === "todos" ? orders : orders.filter((o) => (o.status || "nuevo") === orderFilter);
    ordersList.innerHTML = list.length
      ? list.map(orderCard).join("")
      : `<div class="orders-empty">
          <strong>Sin pedidos${orderFilter === "todos" ? "" : " en este estado"}</strong>
          <span>El panel muestra pedidos guardados en este navegador. Los pedidos de clientes y estados compartidos quedan en Google Sheets.</span>
        </div>`;
  }

  orderFilters.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-filter]");
    if (!chip) return;
    orderFilter = chip.dataset.filter;
    renderOrders();
  });

  ordersList.addEventListener("click", (e) => {
    const statusBtn = e.target.closest("[data-status]");
    if (statusBtn) {
      const card = statusBtn.closest("[data-order]");
      const orders = getOrders();
      const order = orders.find((o) => o.id === card.dataset.order);
      if (order) {
        order.status = statusBtn.dataset.status;
        saveOrders(orders);
        syncOrderStatusToSheet(order.id, STATUS_LABEL[order.status]);
        renderOrders();
        toast(`Pedido ${order.id}: ${STATUS_LABEL[order.status]}${SHEETS_API && SHEETS_API.isConfigured() ? " · estado enviado a Sheets" : ""}`);
      }
      return;
    }
    const del = e.target.closest("[data-delete]");
    if (del && confirm(`¿Eliminar el pedido ${del.dataset.delete}? No se puede deshacer.`)) {
      saveOrders(getOrders().filter((o) => o.id !== del.dataset.delete));
      renderOrders();
      toast("Pedido eliminado");
    }
  });

  function syncOrderStatusToSheet(id, status) {
    if (!SHEETS_API || !SHEETS_API.isConfigured()) return;
    SHEETS_API.send({ action: "updateStatus", id, status })
      .catch((err) => console.warn("[Burguer House] No se pudo actualizar estado en Sheets:", err));
  }

  function csvCell(value) {
    let s = String(value == null ? "" : value);
    // Evita que Excel interprete el texto como fórmula.
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  exportOrders.addEventListener("click", () => {
    const orders = getOrders();
    if (!orders.length) { toast("No hay pedidos para exportar"); return; }
    const header = ["ID", "Fecha", "Hora", "Estado", "Cliente", "Teléfono", "Entrega", "Dirección", "Productos", "Notas", "Precio USD", "Tasa BCV", "Total Bs"];
    const rows = orders.map((o) => {
      const d = new Date(o.createdAt);
      return [
        o.id,
        d.toLocaleDateString("es-VE"),
        d.toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" }),
        STATUS_LABEL[o.status] || o.status || "",
        (o.customer && o.customer.name) || "",
        (o.customer && o.customer.phone) || "",
        o.delivery === "delivery" ? "Delivery" : "Retiro en local",
        (o.customer && o.customer.address) || "",
        (o.items || []).map((i) => `${i.qty}x ${i.name}${i.variant ? ` (${i.variant})` : ""}${i.notes ? ` [${i.notes}]` : ""}`).join(" | "),
        (o.customer && o.customer.notes) || "",
        Number(o.subtotal || 0).toFixed(2),
        o.rate ? Number(o.rate).toFixed(2) : "",
        o.totalBs ? Number(o.totalBs).toFixed(2) : "",
      ];
    });
    // BOM + ";" para que Excel en español abra las columnas correctamente.
    const csv = "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
    download(`pedidos-burguer-house-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv;charset=utf-8");
    toast("Pedidos exportados a Excel");
  });

  /* ========================================================================
     6. PESTAÑAS E INICIO
     ======================================================================== */
  const panelProducts = $("panelProducts");
  const panelOrders = $("panelOrders");

  function setPanel(id) {
    document.querySelectorAll(".admin-tab").forEach((t) => {
      const active = t.dataset.panel === id;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    panelProducts.hidden = id !== "products";
    panelOrders.hidden = id !== "orders";
  }

  document.querySelectorAll(".admin-tab").forEach((t) => t.addEventListener("click", () => setPanel(t.dataset.panel)));

  if (sessionStorage.getItem(SESSION_KEY) === "1") showAdmin();
})();
