/** Cálculos de la fase lunar (orientado a hemisferio sur) */

function moonPhaseForDate(dateObj) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const targetUtc = Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 12, 0, 0);
  const daysSince = (targetUtc - knownNewMoon) / 86400000;
  return (((daysSince % synodicMonth) + synodicMonth) % synodicMonth) / synodicMonth;
}

// Fase: 0 luna nueva, .25 cuarto creciente, .5 luna llena, .75 cuarto menguante.
function buildMoonIcon(cx, cy, r, phase, fill, shadow, stroke) {
  const g = document.createElementNS(NS, "g");
  const mk = (tag, a) => {
    const el = document.createElementNS(NS, tag);
    for (const k in a) el.setAttribute(k, a[k]);
    g.appendChild(el);
    return el;
  };
  mk("circle", { cx, cy, r, fill: shadow });
  const dark = Math.abs(phase - 0.5) * 2;
  if (dark < 0.94) {
    const waxing = phase < 0.5;
    const rx = Math.max(0.8, Math.abs(Math.cos(phase * Math.PI * 2)) * r);
    const sweepOuter = waxing ? 0 : 1;
    const sweepInner = waxing ? (phase < 0.25 ? 1 : 0) : (phase < 0.75 ? 1 : 0);
    const d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepOuter} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
    mk("path", { d, fill });
  }
  mk("circle", { cx, cy, r, fill: "none", stroke, "stroke-width": 1 });
  return g;
}
