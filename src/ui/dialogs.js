/** avisos flotantes con opción de deshacer */

function showDialog({ title, msg, buttons }) {
  $("dialog-title").textContent = title;
  $("dialog-msg").textContent = msg;
  const box = $("dialog-actions");
  box.replaceChildren();
  buttons.forEach((b) => {
    const el = document.createElement("button");
    el.type = "button";
    if (b.cls) el.className = b.cls;
    el.textContent = b.label;
    el.addEventListener("click", () => {
      closeDialog();
      if (b.fn) b.fn();
    });
    box.appendChild(el);
  });
  $("dialog-modal").classList.add("open");
}
function closeDialog() { $("dialog-modal").classList.remove("open"); }

let toastTimer = null;
let toastUndo = null;
function showToast(msg, undoFn) {
  $("toast-msg").textContent = msg;
  $("toast-undo").textContent = TXT[state.lang].toast_undo;
  $("toast-undo").style.display = undoFn ? "" : "none";
  toastUndo = undoFn || null;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 7000);
}
function hideToast() {
  $("toast").hidden = true;
  toastUndo = null;
}
