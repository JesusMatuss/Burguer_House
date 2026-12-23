/**
 * Burguer House — Google Apps Script → Google Sheets
 *
 * INSTALLATION
 * 1. Create a Google Sheet for the orders.
 * 2. Extensions → Apps Script; paste this file into Code.gs.
 * 3. Project Settings → Script Properties: SHEET_ID = the spreadsheet ID.
 * 4. Deploy → New deployment → Web app; Execute as: Me.
 *    Who has access: Anyone. Copy the /exec URL to integration-config.js.
 *
 * The "Pedidos" worksheet has stable columns for a future order-tracking UI.
 * The public endpoint accepts writes only; it deliberately does not return
 * customer data. A real production deployment should proxy this through an
 * authenticated server / anti-abuse layer.
 */

const SHEET_NAME = "Pedidos";
const HEADERS = [
  "ID",
  "Fecha creación ISO",
  "Última actualización ISO",
  "Nombre",
  "Teléfono",
  "Precio USD",
  "Productos",
  "Estado",
  "Total Bs",
  "Tasa BCV",
  "Entrega",
  "Dirección",
  "Notas",
  "Productos JSON",
];
const VALID_STATUSES = ["Pendiente", "En producción", "Realizado"];

function doGet() {
  // Health check only: never return customer records publicly.
  return jsonOutput({ ok: true, service: "Burguer House Orders" });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    lock.waitLock(15000);

    if (body.action === "updateStatus") {
      return jsonOutput(updateOrderStatus(body));
    }
    if (body.action !== "createOrder") {
      throw new Error("Acción no válida.");
    }
    return jsonOutput(upsertOrder(body));
  } catch (err) {
    return jsonOutput({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getOrdersSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  if (!id) throw new Error("Falta configurar la propiedad SHEET_ID.");

  const book = SpreadsheetApp.openById(id);
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight("bold")
      .setBackground("#2D170E")
      .setFontColor("#FFF6E8");
    sheet.autoResizeColumns(1, HEADERS.length);
  }
  return sheet;
}

function upsertOrder(order) {
  const id = cleanText_(order.id, 80);
  const name = cleanText_(order.name, 120);
  const phone = cleanText_(order.phone, 32);
  const products = Array.isArray(order.products) ? order.products : [];
  const price = Number(order.price);

  if (!id) throw new Error("Falta el ID del pedido.");
  if (name.length < 2) throw new Error("Falta el nombre del cliente.");
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) throw new Error("Teléfono inválido.");
  if (!products.length) throw new Error("El pedido no contiene productos.");
  if (!Number.isFinite(price) || price <= 0) throw new Error("Precio inválido.");

  const sheet = getOrdersSheet_();
  const row = findOrderRow_(sheet, id);
  const now = new Date().toISOString();
  const createdAt = cleanText_(order.createdAt, 40) || now;
  const existingStatus = row ? sheet.getRange(row, 8).getDisplayValue() : "";
  const status = VALID_STATUSES.includes(existingStatus)
    ? existingStatus
    : (VALID_STATUSES.includes(order.status) ? order.status : "Pendiente");
  const productSummary = cleanText_(order.productsSummary, 4000) ||
    products.map(function (p) {
      return String(p.qty || 1) + "x " + String(p.name || "") +
        (p.variant ? " (" + String(p.variant) + ")" : "");
    }).join(" | ");

  const values = [[
    safeCell_(id),
    safeCell_(createdAt),
    safeCell_(now),
    safeCell_(name),
    safeCell_(phone),
    price,
    safeCell_(productSummary),
    status,
    nullableNumber_(order.totalBs),
    nullableNumber_(order.bcvRate),
    safeCell_(order.delivery || "Retiro en local"),
    safeCell_(order.address || ""),
    safeCell_(order.notes || ""),
    safeCell_(JSON.stringify(products)),
  ]];

  const targetRow = row || Math.max(2, sheet.getLastRow() + 1);
  sheet.getRange(targetRow, 1, 1, HEADERS.length).setValues(values);
  sheet.getRange(targetRow, 6, 1, 1).setNumberFormat('"$"#,##0.00');
  sheet.getRange(targetRow, 9, 1, 2).setNumberFormat('"Bs "#,##0.00');
  return { ok: true, id: id, status: status, created: !row };
}

function updateOrderStatus(data) {
  const id = cleanText_(data.id, 80);
  const status = cleanText_(data.status, 32);
  if (!id) throw new Error("Falta el ID del pedido.");
  if (VALID_STATUSES.indexOf(status) === -1) throw new Error("Estado no válido.");

  const sheet = getOrdersSheet_();
  const row = findOrderRow_(sheet, id);
  if (!row) throw new Error("No se encontró el pedido " + id + ".");

  sheet.getRange(row, 8).setValue(status);
  sheet.getRange(row, 3).setValue(new Date().toISOString());
  return { ok: true, id: id, status: status };
}

function findOrderRow_(sheet, id) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const found = sheet.getRange(2, 1, last - 1, 1)
    .createTextFinder(id)
    .matchEntireCell(true)
    .findNext();
  return found ? found.getRow() : 0;
}

function safeCell_(value) {
  const text = String(value == null ? "" : value);
  // Prevent customer-controlled text from being interpreted as a spreadsheet formula.
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function cleanText_(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

function nullableNumber_(value) {
  if (value === null || value === "" || typeof value === "undefined") return "";
  const n = Number(value);
  return Number.isFinite(n) ? n : "";
}

function jsonOutput(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
