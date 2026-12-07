/* ═══ Koopax OpenFormat — כתיבת קובצי Excel (exceljs) ═══
 *
 * Replaces SheetJS (`xlsx`), which has open high advisories and no fixed version on npm.
 * The output keeps what SheetJS's json_to_sheet + writeFile produced:
 *   - row 1 is the header: the keys of every row object, in order of first appearance;
 *   - numbers stay numbers, strings stay strings, booleans stay booleans (General format);
 *   - undefined / null values leave the cell empty (no export here passes a Date or an object);
 *   - column widths given in characters (SheetJS `wch`) are written with SheetJS's own
 *     conversion, so a column is exactly as wide as it was.
 *
 * exceljs is imported on demand: `import("exceljs")` resolves to the package's `browser`
 * entry (dist/exceljs.min.js) and Vite emits it as its own chunk, loaded only when a user
 * exports.
 */

/** SheetJS char2width with its default max digit width (MDW = 6). */
export function wchToWidth(wch) {
  const MDW = 6;
  return Math.round(((wch * MDW + 5) / MDW) * 256) / 256;
}

/** Header row = keys of all rows in order of first appearance (SheetJS json_to_sheet). */
export function headerOf(rows) {
  const hdr = [];
  for (const row of rows) for (const k of Object.keys(row)) if (!hdr.includes(k)) hdr.push(k);
  return hdr;
}

function addJsonSheet(wb, { name, rows, wch }) {
  const ws = wb.addWorksheet(name);
  const hdr = headerOf(rows);
  if (wch) {
    ws.columns = wch.map((w) => ({ width: wchToWidth(w) }));
  }
  hdr.forEach((k, c) => {
    ws.getCell(1, c + 1).value = k;
  });
  rows.forEach((row, r) => {
    for (const k of Object.keys(row)) {
      const v = row[k];
      if (v === undefined || v === null) continue;
      if (typeof v !== "number" && typeof v !== "string" && typeof v !== "boolean") continue;
      ws.getCell(r + 2, hdr.indexOf(k) + 1).value = v;
    }
  });
  return ws;
}

/**
 * Build an exceljs workbook from sheet descriptors.
 * @param {{name: string, rows: object[], wch?: number[]}[]} sheets
 */
export async function buildWorkbook(sheets) {
  const { default: ExcelJS } = await import("exceljs");
  const wb = new ExcelJS.Workbook();
  sheets.forEach((s) => addJsonSheet(wb, s));
  return wb;
}

/** Build the workbook and download it in the browser as `filename`. */
export async function downloadXlsx(sheets, filename) {
  const wb = await buildWorkbook(sheets);
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
