const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";

function esc(v) { return String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
