/** "memoria de trabajo" de la app mientras está abierta; guarda variables temporales que no se escriben en localStorage */


let state = loadState();
let calDate = new Date();
let selectedDate = isoFromDate(new Date());
let entriesFilter = "day";
let activeCategory = null;
let draftEnergy = null;
const picked = { emotions: new Set(), symptoms: new Set(), intimacy: new Set() };
let zTop = 20;
let mobileApp = null;
let focusId = null;
let selectedIcon = null;
const minimized = new Set();
