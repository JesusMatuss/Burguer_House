/* ==========================================================================
   Burguer House — integración de pedidos con Google Sheets

   Tras desplegar Code.gs como aplicación web de Google Apps Script, pega aquí
   la URL terminada en /exec. Dejarla vacía desactiva el envío a la hoja; el
   pedido seguirá guardándose localmente y abriendo WhatsApp.
   ========================================================================== */
(() => {
  "use strict";

  const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx1b6gSQ64G5OAc8UI13i-kvMs4Ugb_JOuq9mOHDo91VyJV7-mJe5Wn-HJDPHwP9Tc9tQ/exec";

  window.BH_CONFIG = { googleAppsScriptUrl: GOOGLE_APPS_SCRIPT_URL };
  window.BH_SHEETS = {
    isConfigured() {
      return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(GOOGLE_APPS_SCRIPT_URL);
    },
    async send(payload) {
      if (!this.isConfigured()) throw new Error("Falta configurar la URL de Apps Script");
      // text/plain + no-cors evita el preflight CORS en el envío desde una web estática.
      // La respuesta es opaca: el navegador no puede confirmar que Sheets guardó la fila.
      return fetch(GOOGLE_APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(payload),
        keepalive: true,
      });
    },
  };
})();
