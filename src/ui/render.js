/** Coordina el renderizado de datos (idioma, hora, datos, etc) */

function updateClock() {
  $("clock").textContent = new Date().toLocaleTimeString(localeOf(), { hour: "2-digit", minute: "2-digit" });
}

function renderAll() {
  renderNotesHeader();
  renderDraft();
  renderEntries();
  renderCalendar();
  renderCycleAndOrb();
  renderTip();
  renderStats();
  renderRemedies();
  renderPwaUi();
  writeSwMeta();
  updateClock();
}

function applyLang() {
  const t = TXT[state.lang];
  document.documentElement.lang = state.lang;
  $("greet-label").textContent = t.greet(state.nickname || "Milu");
  $("privacy-banner").textContent = t.privacy;
  $("backup-sub").textContent = t.backup_sub;
  $("note-text").placeholder = t.note_ph;
  $("cat-custom-input").placeholder = t.custom_ph;
  $("energy-bar").setAttribute("aria-label", t.energy_lbl);
  $("f-sleep").setAttribute("aria-label", t.sleep_lbl);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.dataset.i18n;
    if (typeof t[k] === "string") el.textContent = t[k];
  });
  renderDeskIcons();
  renderStartMenu();
  renderTaskbar();
  $("toast-undo").textContent = t.toast_undo;
  renderAll();
}
