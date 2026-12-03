/**
 * 一鍋三饗 旗艦店｜餐廳小工具 — Google Sheets 即時同步後端 (Google Apps Script)
 * 對應試算表：https://docs.google.com/spreadsheets/d/1uBnbzto03VQ7ItJMfuI90wgaPSr96YpxEWbeWktZ82g/edit
 *
 * 首次部署步驟：
 * 1. 開啟上述試算表 → 點上方選單「擴充功能」→「Apps Script」。
 * 2. 刪除預設程式碼，全選貼上本檔案全部內容並按 Ctrl+S 儲存。
 * 3. 點右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」。
 * 4. 執行身分選「我」，誰可以存取選「所有人」→ 按「部署」並完成授權。
 * 5. 複製產生的網頁應用程式網址（結尾為 /exec），貼到網頁設定（或交給我寫入預設網址）。
 *
 * 日後更新步驟（保留原本網址，網頁不用改）：
 * 1. 更新程式碼並儲存。
 * 2. 點右上角「部署」→「管理部署作業」→ 點右側鉛筆「編輯」→ 版本選「建立新版本」→ 按「部署」。
 */

const STORE_NAME = "一鍋三饗 旗艦店";
const SPREADSHEET_ID = "1uBnbzto03VQ7ItJMfuI90wgaPSr96YpxEWbeWktZ82g";
const SHEET_NAME = "工具清單";
const ADMIN_PASSCODE = "9003";

const HEADERS = ["ID", "工具名稱", "網址", "分類", "標籤", "簡短說明", "代表色", "圖示", "更新時間"];
const VALID_COLORS = ["teal", "amber", "indigo", "rose", "green", "slate"];
const VALID_ICONS = ["sparkles", "flame", "clipboard", "calendar", "package", "calculator", "users", "link"];

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getOrCreateToolsSheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setBackground("#1F2937")
      .setFontColor("#FFFFFF")
      .setFontWeight("bold")
      .setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function formatNow_() {
  const tz = Session.getScriptTimeZone() || "Asia/Taipei";
  return Utilities.formatDate(new Date(), tz, "yyyy/MM/dd HH:mm");
}

function normalizeUrl_(raw) {
  const s = String(raw || "").trim();
  if (/^https?:\/\//i.test(s)) return s;
  return "";
}

function readToolsFromSheet_(ss) {
  const sheet = getOrCreateToolsSheet_(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const tools = [];

  values.forEach((row, idx) => {
    const id = String(row[0] || "").trim() || `tool_${idx + 1}`;
    const name = String(row[1] || "").trim();
    const url = normalizeUrl_(row[2]);
    if (!name || !url) return;

    const category = String(row[3] || "").trim() || "營運管理";
    const tag = String(row[4] || "").trim();
    const description = String(row[5] || "").trim();
    const rawColor = String(row[6] || "").trim();
    const rawIcon = String(row[7] || "").trim();
    const updatedAt = row[8] instanceof Date
      ? Utilities.formatDate(row[8], Session.getScriptTimeZone() || "Asia/Taipei", "yyyy/MM/dd HH:mm")
      : String(row[8] || "").trim();

    tools.push({
      id,
      name,
      url,
      category,
      tag,
      description,
      color: VALID_COLORS.includes(rawColor) ? rawColor : "slate",
      icon: VALID_ICONS.includes(rawIcon) ? rawIcon : "link",
      updatedAt
    });
  });

  return tools;
}

function writeToolsToSheet_(ss, tools) {
  const sheet = getOrCreateToolsSheet_(ss);
  const nowText = formatNow_();
  const cleanTools = [];
  const rows = [];

  (Array.isArray(tools) ? tools : []).forEach((t, idx) => {
    const name = String(t.name || "").trim();
    const url = normalizeUrl_(t.url);
    if (!name || !url) return;

    const clean = {
      id: String(t.id || "").trim() || `tool_${Date.now()}_${idx + 1}`,
      name,
      url,
      category: String(t.category || "").trim() || "營運管理",
      tag: String(t.tag || "").trim(),
      description: String(t.description || "").trim(),
      color: VALID_COLORS.includes(String(t.color || "").trim()) ? String(t.color).trim() : "slate",
      icon: VALID_ICONS.includes(String(t.icon || "").trim()) ? String(t.icon).trim() : "link",
      updatedAt: String(t.updatedAt || "").trim() || nowText
    };
    cleanTools.push(clean);
    rows.push([
      clean.id,
      clean.name,
      clean.url,
      clean.category,
      clean.tag,
      clean.description,
      clean.color,
      clean.icon,
      clean.updatedAt
    ]);
  });

  // 清除原本資料列（保留第 1 列標題）
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    sheet.getRange(2, 1, lastRow - 1, HEADERS.length).clearContent();
  }

  if (rows.length > 0) {
    const range = sheet.getRange(2, 1, rows.length, HEADERS.length);
    range.setValues(rows);
    sheet.getRange(2, 6, rows.length, 1).setWrap(true);
    sheet.getRange(2, 1, rows.length, HEADERS.length).setVerticalAlignment("middle");
  }

  return { tools: cleanTools, updatedAt: nowText };
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ==================== Web App API ====================
function doGet(e) {
  try {
    const ss = getSpreadsheet_();
    const tools = readToolsFromSheet_(ss);
    return jsonResponse_({
      ok: true,
      storeName: STORE_NAME,
      tools,
      updatedAt: formatNow_()
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const passcode = String(body.passcode || "").trim();

    if (passcode !== ADMIN_PASSCODE) {
      return jsonResponse_({ ok: false, error: "管理密碼錯誤，拒絕寫入" });
    }

    const ss = getSpreadsheet_();
    const result = writeToolsToSheet_(ss, body.tools);
    return jsonResponse_({
      ok: true,
      count: result.tools.length,
      tools: result.tools,
      updatedAt: result.updatedAt
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
