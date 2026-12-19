/** Popup de configuración inicial */

function openSetup() {
  $("f-nick").value = state.nickname || "";
  $("f-cycle").value = state.cycleLength || 28;
  $("f-period-len").value = state.periodLength || 5;
  $("f-bc").value = state.birthControl || "skip";
  $("f-last-start").value = "";
  $("f-last-end").value = "";
  const canCancel = !!state.onboarded;
  $("btn-cancel-setup").style.display = canCancel ? "" : "none";
  $("btn-close-setup").style.display = canCancel ? "" : "none";
  $("setup-modal").classList.add("open");
  const ttl = document.querySelector("#setup-modal .title-bar-text span:last-child");
  if (ttl) ttl.textContent = canCancel ? TXT[state.lang].edit_title : TXT[state.lang].setup_title;
}
function closeSetup() { $("setup-modal").classList.remove("open"); }
