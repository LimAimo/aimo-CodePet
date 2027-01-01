// =========================================================
// 2. 应用状态 & 物理引擎
// =========================================================
const state = {
  view: "stage",
  actionId: "idle",
  prevActionId: null,
  transProgress: 1,
  transDurationMs: 420,
  category: "all",
  bodyColor: "#b8a9dc",
  shiny: false,
  speed: 1,
  bg: "black",
  art: "new",
  sound: false,
  workflowOn: false,
  workflowTimer: null,
  activeCombo: null,
  comboTimer: null,
  cycleU: 0,
  tick: 0,
  tickAccum: 0,
  lastRafTime: 0,
  shinyHue: 0
};

const rig = {
  x: 9,
  y: 10,
  eyeDx: 0,
  eyeDy: 0,
  lArmDy: 0,
  rArmDy: 0,
  squashY: 1,
  squashVel: 0,
  shadowW: 7
};

const particles = [];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function spawnParticle(p) {
  if (reducedMotion.matches) return;
  if (particles.length > 70) particles.shift();
  particles.push({
    x: p.x, y: p.y,
    vx: p.vx || 0, vy: p.vy || -2.2,
    life: p.life || 0.9, maxLife: p.life || 0.9,
    color: p.color || "#b8a9dc",
    kind: p.kind || "dot",
    gravity: p.gravity || 0
  });
}

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function lerp(a, b, t) { return a + (b - a) * t; }
