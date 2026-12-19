/** Ventanas, arrastre, menú start y barra de tareas*/

function isDesktop() { return window.innerWidth >= 900; }
function isCoarse() { return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); }

function appLabel(id) {
  const t = TXT[state.lang];
  return { cycle: t.win_cycle, calendar: t.win_calendar, notes: t.win_notes, tips: t.win_tips, backup: t.win_backup, stats: t.win_stats }[id];
}

function selectIcon(id) {
  selectedIcon = id;
  document.querySelectorAll(".desk-icon").forEach((b) => b.classList.toggle("selected", b.dataset.app === id));
}

function renderDeskIcons() {
  const box = $("desk-icons");
  box.replaceChildren();
  APP_ORDER.forEach((id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "desk-icon" + (selectedIcon === id ? " selected" : "");
    b.dataset.app = id;
    const img = document.createElement("span");
    img.className = "di-img";
    img.innerHTML = ICON_SVG[id];
    const lab = document.createElement("span");
    lab.className = "di-label";
    lab.textContent = appLabel(id).replace(/([._])/g, "$1\u200b");
    b.appendChild(img);
    b.appendChild(lab);
    box.appendChild(b);
  });
}

function closeStartMenu() { $("start-menu").hidden = true; }
function toggleStartMenu() { $("start-menu").hidden = !$("start-menu").hidden; }

function renderStartMenu() {
  const t = TXT[state.lang];
  const menu = $("start-menu");
  menu.replaceChildren();
  const band = document.createElement("div");
  band.className = "sm-band pixel";
  band.textContent = "Selene";
  const list = document.createElement("div");
  list.className = "sm-list";

  const addItem = (iconHtml, label, fn) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sm-item";
    const ic = document.createElement("span");
    ic.className = "sm-ico";
    ic.innerHTML = iconHtml;
    const tx = document.createElement("span");
    tx.textContent = label;
    b.appendChild(ic);
    b.appendChild(tx);
    b.addEventListener("click", () => { closeStartMenu(); fn(); });
    list.appendChild(b);
  };
  APP_ORDER.forEach((id) => addItem(ICON_SVG[id], appLabel(id), () => openWin(id)));
  menu.appendChild(band);
  menu.appendChild(list);
}

function renderTaskbar() {
  const box = $("task-tabs");
  box.replaceChildren();
  const desk = isDesktop();
  const ids = desk ? state.openWins : (mobileApp ? [mobileApp] : []);
  ids.forEach((id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "win-tab";
    if (!desk || (focusId === id && !minimized.has(id))) b.classList.add("active");
    const ic = document.createElement("span");
    ic.className = "tab-ico";
    ic.innerHTML = ICON_SVG[id];
    const lab = document.createElement("span");
    lab.textContent = appLabel(id);
    b.appendChild(ic);
    b.appendChild(lab);
    b.addEventListener("click", () => {
      if (!isDesktop()) return;
      if (minimized.has(id)) {
        minimized.delete(id);
        syncWindowsLayout();
        focusWin(id);
      } else if (focusId === id) {
        minimizeWin(id);
      } else {
        focusWin(id);
      }
    });
    box.appendChild(b);
  });
}

function measureHeight(win) {
  const wasHidden = win.classList.contains("hidden");
  if (wasHidden) {
    win.classList.remove("hidden");
    win.style.visibility = "hidden";
  }
  const h = win.offsetHeight;
  if (wasHidden) {
    win.classList.add("hidden");
    win.style.visibility = "";
  }
  return h;
}

function defaultPositions() {
  const ws = $("workspace");
  const W = ws.clientWidth;
  const gap = 18;
  const colA = 124;
  const colB = colA + 380 + gap;
  const colC = colB + 440 + gap;
  const h = (id) => measureHeight($("win-" + id));
  const pos = {};
  let yA = 10;
  let yB = 10;
  pos.cycle = { x: colA, y: yA }; yA += h("cycle") + gap;
  pos.notes = { x: colA, y: yA };
  pos.calendar = { x: colB, y: yB }; yB += h("calendar") + gap;
  pos.tips = { x: colB, y: yB + 8 }; yB += h("tips") + gap + 8;
  pos.stats = { x: colC, y: 10 };
  pos.backup = W >= colC + 400 + 14 ? { x: colC, y: 10 + h("stats") + gap } : { x: colB, y: yB };
  return pos;
}

function applyPositions() {
  const ws = $("workspace");
  const W = ws.clientWidth;
  const defs = defaultPositions();
  let maxBottom = 0;
  document.querySelectorAll(".window.app-win[data-win]").forEach((win) => {
    const id = win.dataset.win;
    const p = state.positions[id] || defs[id] || { x: 10, y: 10 };
    const w = win.offsetWidth || 380;
    const x = Math.round(Math.min(Math.max(0, p.x), Math.max(0, W - w)));
    let y = Math.round(Math.max(0, p.y));
    if (!state.positions[id]) {
      
      const room = window.innerHeight - 46 - (ws.getBoundingClientRect().top + window.scrollY) - 34;
      if (room - y < 340) y = Math.max(10, room - 340);
    }
    win.style.left = x + "px";
    win.style.top = y + "px";
    
    const wsTop = ws.getBoundingClientRect().top + window.scrollY;
    win.style.maxHeight = Math.max(260, window.innerHeight - 46 - wsTop - y - 34) + "px";
    if (!win.classList.contains("hidden")) maxBottom = Math.max(maxBottom, y + win.offsetHeight);
  });
  ws.style.minHeight = Math.max(maxBottom + 12, window.innerHeight - 130) + "px";
}

function syncWindowsLayout() {
  const desk = isDesktop();
  document.body.classList.toggle("desktop-mode", desk);
  document.body.classList.toggle("mobile-app", !desk && !!mobileApp);
  document.body.classList.toggle("mobile-home", !desk && !mobileApp);

  document.querySelectorAll(".window.app-win[data-win]").forEach((win) => {
    const id = win.dataset.win;
    const visible = desk ? (state.openWins.includes(id) && !minimized.has(id)) : mobileApp === id;
    win.classList.toggle("hidden", !visible);
    if (!desk) {
      win.style.left = "";
      win.style.top = "";
      win.style.zIndex = "";
    }
  });

  if (desk) applyPositions();
  else $("workspace").style.minHeight = "";
  renderTaskbar();
}

function focusWin(id) {
  const win = $("win-" + id);
  if (win && isDesktop()) win.style.zIndex = ++zTop;
  if (focusId !== id) {
    focusId = id;
    renderTaskbar();
  }
}

function openWin(id) {
  if (!WIN_IDS.includes(id)) return;
  if (isDesktop()) {
    if (!state.openWins.includes(id)) state.openWins.push(id);
    minimized.delete(id);
    persist();
    syncWindowsLayout();
    focusWin(id);
  } else {
    mobileApp = id;
    syncWindowsLayout();
    const body = document.querySelector(`#win-${id} .window-body`);
    if (body) body.scrollTop = 0;
  }
}

function closeWin(id) {
  if (isDesktop()) {
    state.openWins = state.openWins.filter((w) => w !== id);
    minimized.delete(id);
    if (focusId === id) focusId = null;
    persist();
  } else {
    mobileApp = null;
  }
  syncWindowsLayout();
}

function minimizeWin(id) {
  if (isDesktop()) {
    minimized.add(id);
    if (focusId === id) focusId = null;
  } else {
    mobileApp = null;
  }
  syncWindowsLayout();
}

function initDrag() {
  const ws = $("workspace");
  document.querySelectorAll(".window.app-win[data-win]").forEach((win) => {
    const head = win.querySelector(".title-bar");
    win.addEventListener("pointerdown", () => {
      if (isDesktop()) focusWin(win.dataset.win);
    });

    head.addEventListener("pointerdown", (e) => {
      if (!isDesktop() || e.target.closest("button")) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const ox = win.offsetLeft;
      const oy = win.offsetTop;

      const move = (ev) => {
        const W = ws.clientWidth;
        const nx = Math.min(Math.max(0, ox + ev.clientX - startX), Math.max(0, W - win.offsetWidth));
        const ny = Math.max(0, oy + ev.clientY - startY);
        win.style.left = `${Math.round(nx)}px`;
        win.style.top = `${Math.round(ny)}px`;
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        state.positions[win.dataset.win] = { x: win.offsetLeft, y: win.offsetTop };
        persist();
        applyPositions();
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
  });
}
