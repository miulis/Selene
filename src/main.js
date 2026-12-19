const setOnlineIndicator = () => {
  const icon = $("wifi-ico");
  if (icon) icon.classList.toggle("off", !navigator.onLine);
};

buildAmbient();
buildStaticSprites();
window.addEventListener("online", setOnlineIndicator);
window.addEventListener("offline", setOnlineIndicator);
setOnlineIndicator();
initDrag();
focusId = state.openWins[state.openWins.length - 1] || null;
applyLang();
initPwa();
syncWindowsLayout();
setInterval(updateClock, 20000);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncWindowsLayout);
window.addEventListener("load", syncWindowsLayout);
if (!state.onboarded) openSetup();
