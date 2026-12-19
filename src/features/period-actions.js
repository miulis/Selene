/** Marcar, terminar o quitar dias del periodo */

function refreshCycleViews() {
  renderCalendar();
  renderCycleAndOrb();
  renderTip();
  renderStats();
  renderRemedies();
}


function changePeriod(mutate, msg) {
  const before = [...state.periodDays];
  mutate();
  state.periodDays = [...new Set(state.periodDays)].sort();
  persist();
  refreshCycleViews();
  showToast(msg, () => {
    state.periodDays = before;
    persist();
    refreshCycleViews();
  });
}

function markPeriodFrom(iso, n) {
  changePeriod(() => {
    for (let i = 0; i < n; i++) state.periodDays.push(addDaysIso(iso, i));
  }, TXT[state.lang].toast_marked(n));
}
function markSingleDay(iso) {
  changePeriod(() => { state.periodDays.push(iso); }, TXT[state.lang].toast_marked(1));
}
function removePeriodDay(iso) {
  changePeriod(() => { state.periodDays = state.periodDays.filter((x) => x !== iso); }, TXT[state.lang].toast_removed);
}
function endPeriodHere(iso) {
  const rm = new Set();
  let cur = addDaysIso(iso, 1);
  while (state.periodDays.includes(cur)) {
    rm.add(cur);
    cur = addDaysIso(cur, 1);
  }
  changePeriod(() => {
    state.periodDays = state.periodDays.filter((d) => !rm.has(d));
  }, TXT[state.lang].toast_ended);
}

function openDayDialog(iso) {
  const t = TXT[state.lang];
  const marked = state.periodDays.includes(iso);
  const n = state.periodLength || 5;
  const todayIso = isoFromDate(new Date());
  selectedDate = iso;
  renderCalendar();
  renderNotesHeader();
  renderEntries();

  const notesBtn = {
    label: t.btn_day_notes,
    fn: () => { entriesFilter = "day"; openWin("notes"); renderEntries(); }
  };

  if (!marked) {
    const buttons = [{ label: t.mark_n(n), cls: "btn-pink", fn: () => markPeriodFrom(iso, n) }];
    if (n > 1) buttons.push({ label: t.btn_only_day, fn: () => markSingleDay(iso) });
    buttons.push(notesBtn);
    showDialog({ title: t.dlg_title, msg: t.day_msg_unmarked(formatLong(iso), n), buttons });
  } else {
    const buttons = [{ label: t.btn_remove_day, cls: "btn-pink", fn: () => removePeriodDay(iso) }];
    if (state.periodDays.includes(addDaysIso(iso, 1))) buttons.push({ label: t.btn_ended_here, fn: () => endPeriodHere(iso) });
    buttons.push(notesBtn);
    const msg = iso > todayIso ? t.day_msg_marked_future(formatLong(iso)) : t.day_msg_marked(formatLong(iso));
    showDialog({ title: t.dlg_title, msg, buttons });
  }
}
