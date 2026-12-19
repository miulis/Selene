/** Gestiona el borrador diario, categorías propias, guardado e historial de notas. */

function getIntimacySet() {
  const set = new Set();
  state.entries.forEach((e) => {
    if (e.tags.some((t) => INTIMACY_IDS.includes(t))) set.add(e.isoDate);
  });
  return set;
}
function getEntryDatesSet() {
  return new Set(state.entries.map((e) => e.isoDate));
}


function allPickedKeys() {
  return [...picked.emotions, ...picked.symptoms, ...picked.intimacy];
}

function getCategoryKeys(cat) {
  const base = CATEGORIES[cat].map((o) => o[0]);
  const custom = (state.customCatOptions[cat] || []).map((l) => "custom:" + l);
  return [...new Set([...base, ...custom])];
}

function renderNotesHeader() {
  const t = TXT[state.lang];
  $("notes-day-label").textContent = t.notes_day(formatMedium(selectedDate));
}

function renderEnergy() {
  const bar = $("energy-bar");
  bar.replaceChildren();
  const on = draftEnergy === null ? 0 : Math.round(draftEnergy / 10);
  for (let i = 0; i < 10; i++) {
    const seg = document.createElement("i");
    seg.dataset.i = String(i);
    if (i < on) seg.className = "on";
    bar.appendChild(seg);
  }
  bar.setAttribute("aria-valuenow", String(draftEnergy ?? 0));
  $("energy-pct").textContent = draftEnergy === null ? "—" : `${draftEnergy}%`;
}

function renderDraft() {
  const t = TXT[state.lang];
  renderEnergy();

  const mood = [...picked.emotions].map((k) => tagLabel(k, state.lang));
  $("stat-mood").textContent = mood.length ? mood.join(", ") : "—";
  $("stat-mood").title = mood.join(", ");

  const lvl = picked.symptoms.has("cramps_strong") ? "cramps_strong" : picked.symptoms.has("cramps_mild") ? "cramps_mild" : null;
  $("stat-cramps").textContent = lvl ? t.cramps_lvl[lvl] : "—";

  const arr = allPickedKeys().map((k) => tagLabel(k, state.lang));
  $("selected-preview").textContent = arr.length ? t.preview_items(arr) : t.preview_empty;
}



function renderEntries() {
  renderStats();
  const t = TXT[state.lang];
  const list = $("entries-list");
  list.replaceChildren();

  $("entries-title").textContent = entriesFilter === "day" ? t.entries_day : t.entries_all;
  $("btn-toggle-entries").textContent = entriesFilter === "day" ? t.show_all : t.show_day;

  let pool = [...state.entries].reverse();
  if (entriesFilter === "day") pool = pool.filter((e) => e.isoDate === selectedDate);
  else pool.sort((a, b) => (a.isoDate < b.isoDate ? 1 : a.isoDate > b.isoDate ? -1 : 0));

  if (!pool.length) {
    const empty = document.createElement("div");
    empty.className = "entries-empty";
    empty.textContent = t.no_entries;
    list.appendChild(empty);
    return;
  }

  pool.forEach((item) => {
    const card = document.createElement("div");
    card.className = "entry-card";

    const meta = document.createElement("div");
    meta.className = "entry-meta";
    let when = formatMedium(item.isoDate);
    if (item.ts) {
      when += " · " + new Date(item.ts).toLocaleTimeString(localeOf(), { hour: "2-digit", minute: "2-digit" });
    } else if (item.legacyDate) {
      when += " · " + item.legacyDate;
    }
    meta.textContent = when;
    card.appendChild(meta);

    if (item.tags.length) {
      const tg = document.createElement("div");
      tg.className = "entry-tags";
      tg.textContent = item.tags.map((k) => tagLabel(k, state.lang)).join(" · ");
      card.appendChild(tg);
    }

    const stats = [];
    if (item.energy !== null) stats.push(`⚡ ${item.energy}%`);
    if (item.sleep !== null) stats.push(`☾ ${item.sleep}h`);
    if (stats.length) {
      const st = document.createElement("div");
      st.className = "entry-stats";
      st.textContent = stats.join(" · ");
      card.appendChild(st);
    }

    if (item.text) {
      const tx = document.createElement("div");
      tx.textContent = item.text;
      card.appendChild(tx);
    }

    const del = document.createElement("button");
    del.type = "button";
    del.className = "entry-del";
    del.textContent = "×";
    del.setAttribute("aria-label", t.del_title);
    del.addEventListener("click", () => {
      showDialog({
        title: t.del_title,
        msg: t.del_msg,
        buttons: [
          { label: t.btn_del_yes, cls: "btn-pink", fn: () => deleteEntry(item.id) },
          { label: t.btn_cancel }
        ]
      });
    });
    card.appendChild(del);
    list.appendChild(card);
  });
}

function deleteEntry(id) {
  state.entries = state.entries.filter((e) => e.id !== id);
  persist();
  renderEntries();
  renderCalendar();
}

function saveEntry() {
  const t = TXT[state.lang];
  const area = $("note-text");
  const msg = $("note-msg");
  const text = area.value.trim();
  const tags = allPickedKeys();
  const sleepRaw = $("f-sleep").value.trim();
  const sleep = sleepRaw === "" ? null : numOrNull(sleepRaw, 0, 24);

  if (!text && !tags.length && draftEnergy === null && sleep === null) {
    msg.textContent = t.need_content;
    return;
  }

  state.entries.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    isoDate: selectedDate,
    ts: new Date().toISOString(),
    legacyDate: "",
    tags,
    text: text.slice(0, 2000),
    energy: draftEnergy,
    sleep
  });

  area.value = "";
  $("f-sleep").value = "";
  draftEnergy = null;
  Object.keys(picked).forEach((k) => picked[k].clear());
  persist();
  renderDraft();
  renderEntries();
  renderCalendar();
  msg.textContent = t.saved_ok;
}


function openCategoryPopup(cat) {
  activeCategory = cat;
  const t = TXT[state.lang];
  const titles = { emotions: t.cat_emotions, symptoms: t.cat_symptoms, intimacy: t.cat_intimacy };
  $("cat-modal-title").textContent = titles[cat] || cat;
  renderCategoryPopupOptions();
  $("cat-modal").classList.add("open");
}

function renderCategoryPopupOptions() {
  const list = $("cat-options-list");
  list.replaceChildren();
  if (!activeCategory) return;
  const set = picked[activeCategory];
  getCategoryKeys(activeCategory).forEach((key) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opt-btn" + (set.has(key) ? " picked" : "");
    b.textContent = tagLabel(key, state.lang);
    b.addEventListener("click", () => {
      if (set.has(key)) set.delete(key);
      else set.add(key);
      renderCategoryPopupOptions();
    });
    list.appendChild(b);
  });
}

function closeCategoryPopup() {
  $("cat-modal").classList.remove("open");
  activeCategory = null;
  renderDraft();
}

function addCustomOption() {
  if (!activeCategory) return;
  const inp = $("cat-custom-input");
  const val = inp.value.trim().slice(0, 28);
  if (!val) return;
  const lower = val.toLowerCase();
  const existingId = CATEGORIES[activeCategory].find(([, es, en]) => es.toLowerCase() === lower || en.toLowerCase() === lower);
  if (existingId) {
    picked[activeCategory].add(existingId[0]);
  } else {
    const customs = state.customCatOptions[activeCategory];
    if (!customs.some((c) => c.toLowerCase() === lower)) customs.push(val);
    const match = customs.find((c) => c.toLowerCase() === lower);
    picked[activeCategory].add("custom:" + match);
    persist();
  }
  inp.value = "";
  renderCategoryPopupOptions();
}
