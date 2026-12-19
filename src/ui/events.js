/** "escucha cambios"(clics, teclas, importar backup, etc) y llama a la funcion que corresponde para guardar y modificar */

$("btn-close-dialog").addEventListener("click", closeDialog);
$("dialog-modal").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeDialog(); });
$("cat-modal").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeCategoryPopup(); });

$("btn-lang").addEventListener("click", () => {
  state.lang = state.lang === "es" ? "en" : "es";
  persist();
  applyLang();
});
$("btn-edit-data").addEventListener("click", openSetup);
$("greet-btn").addEventListener("click", () => openWin("backup"));
$("btn-close-setup").addEventListener("click", closeSetup);
$("btn-cancel-setup").addEventListener("click", closeSetup);

$("btn-save-setup").addEventListener("click", () => {
  const nick = $("f-nick").value.trim();
  const sIso = $("f-last-start").value;
  const eIso = $("f-last-end").value;

  state.nickname = nick ? nick.slice(0, 24) : "Milu";
  state.cycleLength = clampInt($("f-cycle").value, 18, 60, 28);
  state.periodLength = clampInt($("f-period-len").value, 1, 15, 5);
  state.birthControl = $("f-bc").value;

  if (sIso) {
    const r = addPeriodRange(sIso, eIso);
    if (r === "long") addPeriodRange(sIso, null);
  }
  state.onboarded = true;
  persist();
  closeSetup();
  applyLang();
});

$("btn-add-range").addEventListener("click", () => {
  const t = TXT[state.lang];
  const msg = $("range-msg");
  const r = addPeriodRange($("range-start").value, $("range-end").value);
  if (r === "invalid") { msg.textContent = t.range_err; return; }
  if (r === "long") { msg.textContent = t.range_long; return; }
  persist();
  renderCalendar();
  renderCycleAndOrb();
  renderTip();
  msg.textContent = t.range_ok;
});

$("btn-cat-emotions").addEventListener("click", () => openCategoryPopup("emotions"));
$("btn-cat-symptoms").addEventListener("click", () => openCategoryPopup("symptoms"));
$("btn-cat-intimacy").addEventListener("click", () => openCategoryPopup("intimacy"));
$("btn-close-cat").addEventListener("click", closeCategoryPopup);
$("btn-done-cat").addEventListener("click", closeCategoryPopup);
$("btn-cat-add-custom").addEventListener("click", addCustomOption);
$("cat-custom-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); addCustomOption(); }
});

$("btn-save-entry").addEventListener("click", saveEntry);

$("energy-bar").addEventListener("click", (e) => {
  const seg = e.target.closest("i");
  if (!seg) return;
  const v = (Number(seg.dataset.i) + 1) * 10;
  draftEnergy = draftEnergy === v ? null : v;
  renderEnergy();
});
$("energy-bar").addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowUp") { draftEnergy = Math.min(100, (draftEnergy ?? 0) + 10); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { draftEnergy = draftEnergy === null || draftEnergy <= 10 ? null : draftEnergy - 10; }
  else return;
  e.preventDefault();
  renderEnergy();
});

$("btn-today").addEventListener("click", () => {
  selectedDate = isoFromDate(new Date());
  renderNotesHeader();
  renderEntries();
  renderCalendar();
});

$("btn-toggle-entries").addEventListener("click", () => {
  entriesFilter = entriesFilter === "day" ? "all" : "day";
  renderEntries();
});

$("btn-log-today").addEventListener("click", () => {
  selectedDate = isoFromDate(new Date());
  entriesFilter = "day";
  openWin("notes");
  renderNotesHeader();
  renderEntries();
  renderCalendar();
  if (isDesktop()) $("note-text").focus();
});
$("btn-history").addEventListener("click", () => {
  entriesFilter = "all";
  openWin("notes");
  renderEntries();
});

$("btn-prev-m").addEventListener("click", () => {
  calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1);
  renderCalendar();
});
$("btn-next-m").addEventListener("click", () => {
  calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1);
  renderCalendar();
});

document.querySelectorAll("[data-close]").forEach((b) => {
  b.addEventListener("click", () => closeWin(b.dataset.close));
});
document.querySelectorAll("[data-min]").forEach((b) => {
  b.addEventListener("click", () => minimizeWin(b.dataset.min));
});

// pc: doble click | pantalla tactil: click comun
$("desk-icons").addEventListener("click", (e) => {
  const b = e.target.closest(".desk-icon");
  if (!b) return;
  if (!isDesktop() || isCoarse() || e.detail === 0) openWin(b.dataset.app);
  else selectIcon(b.dataset.app);
});
$("desk-icons").addEventListener("dblclick", (e) => {
  const b = e.target.closest(".desk-icon");
  if (b && isDesktop()) openWin(b.dataset.app);
});
$("tw-btn").addEventListener("click", () => openWin("cycle"));

$("btn-all-wins").addEventListener("click", () => {
  toggleStartMenu();
});
document.addEventListener("click", (e) => {
  if (!$("start-menu").hidden && !e.target.closest("#start-menu") && !e.target.closest("#btn-all-wins")) closeStartMenu();
  if (!e.target.closest(".desk-icon")) selectIcon(null);
});

$("btn-orb-info").addEventListener("click", () => {
  const t = TXT[state.lang];
  const m = getLearnedMetrics();
  showDialog({
    title: t.info_title,
    msg: `${t.cycle_info(m.learnedCycle, m.learnedPeriod)}\n\n${t.orb_disclaimer}`,
    buttons: [{ label: t.btn_ok, cls: "btn-pink" }]
  });
});
$("toast-undo").addEventListener("click", () => {
  const fn = toastUndo;
  hideToast();
  if (fn) fn();
});

$("btn-export").addEventListener("click", () => {
  const payload = { version: 6, exportedAt: new Date().toISOString(), ...state };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `selene-backup-${isoFromDate(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("backup-msg").textContent = TXT[state.lang].exp_ok;
});

$("lbl-import").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("file-import").click(); }
});

$("file-import").addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const msg = $("backup-msg");
  if (f.size > 5 * 1024 * 1024) { msg.textContent = TXT[state.lang].imp_bad; e.target.value = ""; return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("bad");
      const s = sanitizeState(data);
      s.onboarded = true;
      s.positions = {};
      state = s;
      persist();
      applyLang();
      syncWindowsLayout();
      msg.textContent = TXT[state.lang].imp_ok;
    } catch {
      msg.textContent = TXT[state.lang].imp_bad;
    }
    e.target.value = "";
  };
  reader.readAsText(f);
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("start-menu").hidden) { closeStartMenu(); return; }
  if ($("dialog-modal").classList.contains("open")) closeDialog();
  else if ($("cat-modal").classList.contains("open")) closeCategoryPopup();
  else if ($("setup-modal").classList.contains("open") && state.onboarded) closeSetup();
});

window.addEventListener("resize", syncWindowsLayout);
