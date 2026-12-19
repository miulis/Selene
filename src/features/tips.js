/** Muestra un tip según la fase y dia */

function dayHash(iso) {
  let h = 0;
  for (let i = 0; i < iso.length; i++) h = (h * 31 + iso.charCodeAt(i)) % 100003;
  return h;
}

function renderTip() {
  const t = TXT[state.lang];
  const m = getLearnedMetrics();
  const todayIso = isoFromDate(new Date());
  let key = "none";
  if (m.starts.length) {
    const diff = diffDays(todayIso, m.starts[m.starts.length - 1]);
    if (diff >= 0) key = phaseForDay((diff % m.learnedCycle) + 1, m.learnedCycle, m.learnedPeriod);
  }
  const arr = TIPS[state.lang][key];
  $("tip-text").textContent = arr[dayHash(todayIso) % arr.length];
  $("tip-note").textContent = t.tip_note;
}
