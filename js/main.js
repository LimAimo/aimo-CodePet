// =========================================================
// 8. 60fps 物理插值 + 像素节拍主循环
// =========================================================
let rafId = null;
let lastThumbTs = 0;
function loop(ts) {
  if (!state.lastRafTime) state.lastRafTime = ts;
  const dt = Math.min(0.05, (ts - state.lastRafTime) / 1000);
  state.lastRafTime = ts;

  if (state.shiny && !reducedMotion.matches) state.shinyHue = (state.shinyHue + dt * 110) % 360;

  // 连续循环相位 cycleU: 每周期约 1.68s / speed，0 -> 1 严格无缝回绕
  const cycleDur = 1.68 / state.speed;
  state.cycleU = (state.cycleU + dt / cycleDur) % 1;

  const tickDur = cycleDur / 8;
  state.tickAccum += dt;
  if (state.tickAccum >= tickDur) {
    state.tickAccum -= tickDur;
    state.tick = (state.tick + 1) % 8000;
    if (state.view === "stage") emitActionParticles(state.actionId, state.tick % 8, rig.x, rig.y);
  }

  if (state.transProgress < 1) {
    const transSec = Math.max(0.08, state.transDurationMs / 1000);
    state.transProgress = Math.min(1, state.transProgress + dt / transSec);
    if (state.transProgress >= 1) state.prevActionId = null;
  }

  const f = Math.floor(state.cycleU * 8) % 8;
  const target = getActionPose(state.actionId, state.cycleU);
  const followRate = Math.min(1, dt * (14 + 6 * state.speed));

  rig.x = lerp(rig.x, target.x, followRate);
  rig.y = lerp(rig.y, target.y, followRate);
  rig.eyeDx = lerp(rig.eyeDx, target.eyeDx, followRate * 1.2);
  rig.eyeDy = lerp(rig.eyeDy, target.eyeDy, followRate * 1.2);
  rig.lArmDy = lerp(rig.lArmDy, target.leftArmDy, followRate * 1.2);
  rig.rArmDy = lerp(rig.rArmDy, target.rightArmDy, followRate * 1.2);
  rig.shadowW = lerp(rig.shadowW, target.shadowW, followRate);

  const force = (1 - rig.squashY) * 150 - rig.squashVel * 14;
  rig.squashVel += force * dt;
  rig.squashY += rig.squashVel * dt;

  if (reducedMotion.matches) {
    rig.squashY = 1;
    rig.squashVel = 0;
    particles.length = 0;
  }
  updateParticles(dt);

  if (state.view === "stage") {
    renderLiveStage(petCtx, 8);
    renderLiveStage(miniCliCtx, 2);

    if (state.transProgress < 1 && state.prevActionId) {
      const pct = Math.round(state.transProgress * 100);
      const fromShort = getAction(state.prevActionId).short;
      const toShort = getAction(state.actionId).short;
      frameBadge.textContent = `${fromShort} → ${toShort} · ${pct}%`;
      frameBadge.classList.add("transitioning");
      transBar.style.width = `${pct}%`;
      transBar.classList.add("active");
    } else {
      frameBadge.textContent = `F${f + 1}/8`;
      frameBadge.classList.remove("transitioning");
      transBar.classList.remove("active");
      transBar.style.width = "0%";
    }
  } else if (ts - lastThumbTs >= 1000 / 12) {
    lastThumbTs = ts;
    const list = state.view === "reference" ? refCanvases : galleryCanvases;
    list.forEach(item => {
      if (item.visible) renderStaticScene(item.ctx, item.id, state.cycleU, 4);
    });
  }

  rafId = requestAnimationFrame(loop);
}

restorePrefs();
renderActionButtons();
initReferenceView();
initGalleryView();
setAction("idle", true);
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
