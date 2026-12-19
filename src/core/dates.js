/** Fechas ISO (YYYY-MM-DD) para evitar corrimientos por zona horaria */

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

function isoFromDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function dateFromIso(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function validIso(s) {
  if (typeof s !== "string" || !ISO_RE.test(s)) return false;
  return isoFromDate(dateFromIso(s)) === s;
}
function addDaysIso(isoStr, delta) {
  const d = dateFromIso(isoStr);
  d.setDate(d.getDate() + delta);
  return isoFromDate(d);
}
function diffDays(a, b) {
  return Math.round((dateFromIso(a) - dateFromIso(b)) / 86400000);
}
function localeOf() { return state.lang === "es" ? "es-AR" : "en-US"; }
function formatLong(iso) {
  return dateFromIso(iso).toLocaleDateString(localeOf(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function formatShort(iso) {
  return dateFromIso(iso).toLocaleDateString(localeOf(), { day: "numeric", month: "short" });
}
function formatMedium(iso) {
  return dateFromIso(iso).toLocaleDateString(localeOf(), { day: "2-digit", month: "2-digit", year: "numeric" });
}
function median(arr) {
  const a = [...arr].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
