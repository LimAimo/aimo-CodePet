// =========================================================
// 7. DOM 绑定与交互（桌面 + 移动端悬浮栏同步）
// =========================================================
const petCanvas = document.getElementById("petCanvas");
const petCtx = petCanvas.getContext("2d");
const miniCliCanvas = document.getElementById("miniCliCanvas");
const miniCliCtx = miniCliCanvas.getContext("2d");

const statusDot = document.getElementById("statusDot");
const statusName = document.getElementById("statusName");
const frameBadge = document.getElementById("frameBadge");
const transBar = document.getElementById("transBar");
const speechBubble = document.getElementById("speechBubble");
const cliCmd = document.getElementById("cliCmd");
const cliLog = document.getElementById("cliLog");
const actionGrid = document.getElementById("actionGrid");
const refGrid = document.getElementById("refGrid");
const galleryGrid = document.getElementById("galleryGrid");
const stageViewport = document.getElementById("stageViewport");

const workflowBtn = document.getElementById("workflowBtn");
const mobWorkflowBtn = document.getElementById("mobWorkflowBtn");
const soundBtn = document.getElementById("soundBtn");
const mobSoundBtn = document.getElementById("mobSoundBtn");
const petBtn = document.getElementById("petBtn");
const mobPetBtn = document.getElementById("mobPetBtn");

const colorLabel = document.getElementById("colorLabel");
const speedLabel = document.getElementById("speedLabel");
const transLabel = document.getElementById("transLabel");
const customColorInput = document.getElementById("customColorInput");
const toastEl = document.getElementById("toast");

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
}

function getAction(id) {
  return ACTIONS.find(a => a.id === id) || ACTIONS[0];
}

function setAction(id, silent = false) {
  const isSame = state.actionId === id;
  if (!isSame) {
    state.prevActionId = state.actionId;
    state.actionId = id;
    state.transProgress = 0;

    if (id === "done" || id === "create_file") {
      rig.squashY = 0.80;
      rig.squashVel = 2.4;
    } else if (id === "pet") {
      rig.squashY = 0.83;
      rig.squashVel = 1.8;
    } else if (id === "error") {
      rig.squashY = 0.86;
      rig.squashVel = 0.9;
    } else {
      rig.squashY = 0.89;
      rig.squashVel = 1.1;
    }
  } else if (id === "pet") {
    rig.squashY = 0.83;
    rig.squashVel = 1.8;
  }

  const act = getAction(id);
  statusDot.style.background = act.dot;
  statusDot.style.boxShadow = `0 0 8px ${act.dot}`;
  statusName.textContent = act.name;
  speechBubble.textContent = act.speech;
  cliCmd.textContent = act.cmd;
  cliLog.textContent = act.log;

  speechBubble.style.transform = "scale(0.95) translateY(2px)";
  requestAnimationFrame(() => {
    speechBubble.style.transform = "scale(1) translateY(0)";
  });

  document.querySelectorAll(".action-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.id === id);
  });
  document.querySelectorAll(".gallery-tile").forEach(tile => {
    tile.classList.toggle("active", tile.dataset.id === id);
  });

  if (id === "done") emitActionParticles("done", 1, rig.x, rig.y);
  if (id === "pet") emitActionParticles("pet", 0, rig.x, rig.y);
  if (!silent) playActionSfx(id);
}

function renderActionButtons() {
  actionGrid.innerHTML = "";
  const list = state.category === "all" ? ACTIONS : ACTIONS.filter(a => a.cat === state.category);
  list.forEach(act => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "action-btn" + (act.id === state.actionId ? " active" : "");
    btn.dataset.id = act.id;
    btn.innerHTML = `
      <div class="action-head">
        <span class="action-name">${act.name}</span>
        <span class="action-tag">${act.badge}</span>
      </div>
      <span class="action-code">${act.id}</span>
    `;
    btn.addEventListener("click", () => {
      stopAllAuto();
      setAction(act.id);
    });
    actionGrid.appendChild(btn);
  });
}

const thumbByCanvas = new Map();
const thumbObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => entries.forEach(e => {
      thumbByCanvas.get(e.target).visible = e.isIntersecting;
    }))
  : null;
function watchThumb(canvas, id) {
  const item = { id, ctx: canvas.getContext("2d"), visible: !thumbObserver };
  thumbByCanvas.set(canvas, item);
  if (thumbObserver) thumbObserver.observe(canvas);
  return item;
}

const refCanvases = [];
function initReferenceView() {
  refGrid.innerHTML = "";
  refCanvases.length = 0;
  ["idle", "coding", "thinking", "done"].forEach(id => {
    const act = getAction(id);
    const item = document.createElement("button");
    item.type = "button";
    item.className = "ref-item";
    const c = document.createElement("canvas");
    c.width = 120; c.height = 100;
    const lbl = document.createElement("span");
    lbl.className = "ref-label";
    lbl.textContent = act.name;
    item.appendChild(c); item.appendChild(lbl);
    item.addEventListener("click", () => {
      stopAllAuto();
      setAction(id);
      switchView("stage");
    });
    refGrid.appendChild(item);
    refCanvases.push(watchThumb(c, id));
  });
}

const galleryCanvases = [];
function initGalleryView() {
  galleryGrid.innerHTML = "";
  galleryCanvases.length = 0;
  ACTIONS.forEach(act => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "gallery-tile" + (act.id === state.actionId ? " active" : "");
    tile.dataset.id = act.id;
    const c = document.createElement("canvas");
    c.width = 120; c.height = 100;
    const name = document.createElement("span");
    name.className = "gallery-name"; name.textContent = act.name;
    const sub = document.createElement("span");
    sub.className = "gallery-sub"; sub.textContent = act.id;
    tile.appendChild(c); tile.appendChild(name); tile.appendChild(sub);
    tile.addEventListener("click", () => {
      stopAllAuto();
      setAction(act.id);
      switchView("stage");
    });
    galleryGrid.appendChild(tile);
    galleryCanvases.push(watchThumb(c, act.id));
  });
}

function switchView(view) {
  state.view = view;
  document.getElementById("viewStage").classList.toggle("hidden", view !== "stage");
  document.getElementById("viewReference").classList.toggle("hidden", view !== "reference");
  document.getElementById("viewGallery").classList.toggle("hidden", view !== "gallery");
  document.querySelectorAll(".seg-btn[data-view]").forEach(b => {
    b.classList.toggle("active", b.dataset.view === view);
  });
}


const ICO = {
  play: '<svg class="m3-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 6.82v10.36c0 .79.87 1.27 1.54.84l8.14-5.18a1 1 0 0 0 0-1.69L9.54 5.98A.998.998 0 0 0 8 6.82z"/></svg>',
  stop: '<svg class="m3-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="3"/></svg>',
  volOff: '<svg class="m3-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>',
  volOn: '<svg class="m3-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>'
};

function syncWorkflowUI() {
  workflowBtn.classList.toggle("active", state.workflowOn);
  workflowBtn.innerHTML = state.workflowOn ? `${ICO.stop}<span>停止演播</span>` : `${ICO.play}<span>模拟开发流</span>`;
  mobWorkflowBtn.classList.toggle("active", state.workflowOn);
  mobWorkflowBtn.innerHTML = state.workflowOn ? `${ICO.stop}<span>停止</span>` : `${ICO.play}<span>演播</span>`;
}

function stopAllAuto() {
  if (state.workflowOn) {
    state.workflowOn = false;
    clearInterval(state.workflowTimer);
    state.workflowTimer = null;
    syncWorkflowUI();
  }
  if (state.comboTimer) {
    clearInterval(state.comboTimer);
    state.comboTimer = null;
    state.activeCombo = null;
    document.querySelectorAll(".combo-btn").forEach(b => b.classList.remove("active"));
  }
}

function toggleWorkflow() {
  if (state.workflowOn) {
    stopAllAuto();
    showToast("已停止自动开发流");
    return;
  }
  stopAllAuto();
  state.workflowOn = true;
  syncWorkflowUI();
  let idx = 0;
  if (state.view !== "stage") switchView("stage");
  setAction(WORKFLOW_SEQUENCE[0]);
  showToast("开始无缝演播完整开发流");
  state.workflowTimer = setInterval(() => {
    idx = (idx + 1) % WORKFLOW_SEQUENCE.length;
    setAction(WORKFLOW_SEQUENCE[idx]);
  }, 2300);
}

function runCombo(key, btnEl) {
  const seq = COMBOS[key];
  if (!seq) return;
  const already = state.activeCombo === key;
  stopAllAuto();
  if (already) return;
  state.activeCombo = key;
  btnEl.classList.add("active");
  if (state.view !== "stage") switchView("stage");
  let idx = 0;
  setAction(seq[0]);
  state.comboTimer = setInterval(() => {
    idx++;
    if (idx >= seq.length) { stopAllAuto(); return; }
    setAction(seq[idx]);
  }, Math.max(1500, state.transDurationMs + 1150));
}

document.querySelectorAll(".combo-btn").forEach(btn => {
  btn.addEventListener("click", () => runCombo(btn.dataset.combo, btn));
});

function toggleSound() {
  state.sound = !state.sound;
  soundBtn.classList.toggle("active", state.sound);
  soundBtn.innerHTML = state.sound ? `${ICO.volOn}<span>音效：开</span>` : `${ICO.volOff}<span>音效：关</span>`;
  mobSoundBtn.classList.toggle("active", state.sound);
  mobSoundBtn.innerHTML = state.sound ? ICO.volOn : ICO.volOff;
  if (state.sound) playTone([523, 659], 0.06, "triangle", 0.05);
}

function triggerPetInteraction() {
  stopAllAuto();
  if (state.view !== "stage") switchView("stage");
  setAction("pet");
  showToast("摸摸头，Aimo 小吉祥物很开心");
}

function stepAction(delta) {
  stopAllAuto();
  if (state.view !== "stage") switchView("stage");
  const idx = ACTIONS.findIndex(a => a.id === state.actionId);
  const next = (idx + delta + ACTIONS.length) % ACTIONS.length;
  setAction(ACTIONS[next].id);
}

function downloadCanvas(canvas, filename) {
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

document.getElementById("exportFrameBtn").addEventListener("click", () => {
  const tmp = document.createElement("canvas");
  tmp.width = GRID_W * 8; tmp.height = GRID_H * 8;
  renderStaticScene(tmp.getContext("2d"), state.actionId, state.cycleU, 8);
  downloadCanvas(tmp, `aimo-pet-${state.actionId}-frame.png`);
  showToast(`已导出 ${getAction(state.actionId).name} PNG`);
});

document.getElementById("exportSheetBtn").addEventListener("click", () => {
  const fw = GRID_W * 6, fh = GRID_H * 6;
  const sheet = document.createElement("canvas");
  sheet.width = fw * 8; sheet.height = fh;
  const sctx = sheet.getContext("2d");
  const tmp = document.createElement("canvas");
  tmp.width = fw; tmp.height = fh;
  const tctx = tmp.getContext("2d");
  for (let i = 0; i < 8; i++) {
    renderStaticScene(tctx, state.actionId, i / 8, 6);
    sctx.drawImage(tmp, i * fw, 0);
  }
  downloadCanvas(sheet, `aimo-pet-${state.actionId}-spritesheet-8f.png`);
  showToast(`已导出 ${getAction(state.actionId).name} 8 帧精灵图`);
});

document.querySelectorAll(".seg-btn[data-view]").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.querySelectorAll(".cat-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    state.category = tab.dataset.cat;
    document.querySelectorAll(".cat-tab").forEach(t => t.classList.toggle("active", t === tab));
    renderActionButtons();
  });
});

workflowBtn.addEventListener("click", toggleWorkflow);
mobWorkflowBtn.addEventListener("click", toggleWorkflow);
soundBtn.addEventListener("click", toggleSound);
mobSoundBtn.addEventListener("click", toggleSound);
petBtn.addEventListener("click", triggerPetInteraction);
mobPetBtn.addEventListener("click", triggerPetInteraction);
petCanvas.addEventListener("click", triggerPetInteraction);

document.getElementById("prevActionBtn").addEventListener("click", () => stepAction(-1));
document.getElementById("nextActionBtn").addEventListener("click", () => stepAction(1));
document.getElementById("mobPrevBtn").addEventListener("click", () => stepAction(-1));
document.getElementById("mobNextBtn").addEventListener("click", () => stepAction(1));

window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.tagName === "INPUT") return;
  if (e.key === " " && e.target.closest("button, a, select, textarea")) return;
  if (e.key === "ArrowRight") stepAction(1);
  else if (e.key === "ArrowLeft") stepAction(-1);
  else if (e.key === " ") { e.preventDefault(); triggerPetInteraction(); }
});

document.querySelectorAll(".swatch").forEach(sw => {
  sw.addEventListener("click", () => {
    document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
    sw.classList.add("active");
    if (sw.dataset.color === "shiny") {
      state.shiny = true;
      colorLabel.textContent = "SHINY";
    } else {
      state.shiny = false;
      state.bodyColor = sw.dataset.color;
      colorLabel.textContent = sw.dataset.color.toUpperCase();
      customColorInput.value = sw.dataset.color;
    }
  });
});

customColorInput.addEventListener("input", (e) => {
  state.shiny = false;
  state.bodyColor = e.target.value;
  colorLabel.textContent = e.target.value.toUpperCase();
  document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
});

document.querySelectorAll(".trans-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    state.transDurationMs = parseInt(btn.dataset.ms, 10);
    transLabel.textContent = state.transDurationMs + "ms";
    document.querySelectorAll(".trans-btn").forEach(b => b.classList.toggle("active", b === btn));
  });
});

document.querySelectorAll(".speed-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    state.speed = parseFloat(btn.dataset.speed);
    speedLabel.textContent = state.speed.toFixed(1) + "x";
    document.querySelectorAll(".speed-btn").forEach(b => b.classList.toggle("active", b === btn));
  });
});

document.querySelectorAll(".art-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    state.art = btn.dataset.art;
    document.querySelectorAll(".art-btn").forEach(b => b.classList.toggle("active", b === btn));
  });
});

document.querySelectorAll(".bg-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    state.bg = btn.dataset.bg;
    document.querySelectorAll(".bg-btn").forEach(b => b.classList.toggle("active", b === btn));
    stageViewport.classList.remove("bg-terminal", "bg-checker");
    if (state.bg === "terminal") stageViewport.classList.add("bg-terminal");
    else if (state.bg === "checker") stageViewport.classList.add("bg-checker");
  });
});
