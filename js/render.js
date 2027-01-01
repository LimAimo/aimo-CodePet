// =========================================================
// 6. 主舞台渲染（离屏整块身体 + 首尾闭环道具 + 持久粒子）
// =========================================================
function renderLiveStage(ctx, scale) {
  ctx.clearRect(0, 0, GRID_W * scale, GRID_H * scale);
  ctx.imageSmoothingEnabled = false;

  if (state.art === "new") {
    drawNewScene(ctx, state.actionId, state.cycleU, scale, rig.squashY);
    return;
  }
  const u = state.cycleU;
  const target = getActionPose(state.actionId, u);
  const t = state.transProgress;

  drawShadow(ctx, rig.x + 5.5, GROUND_Y, rig.shadowW, scale);

  const transBlink = t > 0.22 && t < 0.40;
  const hideLegs = (state.actionId === "coding" && t > 0.45) || (state.prevActionId === "coding" && t < 0.4);

  drawAimoBody(ctx, rig.x, rig.y, scale, {
    eyeDx: rig.eyeDx,
    eyeDy: rig.eyeDy,
    eyeMode: t < 0.32 && state.prevActionId ? getActionPose(state.prevActionId, u).eyeMode : target.eyeMode,
    blink: target.blink || transBlink,
    leftArmDy: rig.lArmDy,
    rightArmDy: rig.rArmDy,
    hideLegs,
    legStep: target.legStep,
    blush: target.blush,
    squashY: reducedMotion.matches ? 1 : rig.squashY * (target.loopSquash || 1)
  });

  const sameDocGroup = state.prevActionId && DOC_ACTIONS.has(state.prevActionId) && DOC_ACTIONS.has(state.actionId);
  if (state.prevActionId && t < 1) {
    if (sameDocGroup) {
      drawActionProps(ctx, state.prevActionId, u, scale, rig.x, rig.y, 1 - t, 1, false);
      drawActionProps(ctx, state.actionId, u, scale, rig.x, rig.y, t, 1, false);
    } else {
      const outT = clamp01(1 - t / 0.52);
      if (outT > 0) drawActionProps(ctx, state.prevActionId, u, scale, rig.x, rig.y, easeOutCubic(outT), outT, false);
      const inT = clamp01((t - 0.34) / 0.66);
      if (inT > 0) drawActionProps(ctx, state.actionId, u, scale, rig.x, rig.y, easeOutCubic(inT), inT, false);
    }
  } else {
    drawActionProps(ctx, state.actionId, u, scale, rig.x, rig.y, 1, 1, false);
  }

  drawParticles(ctx, scale);
}

function renderStaticScene(ctx, actionId, uRaw, scale) {
  ctx.clearRect(0, 0, GRID_W * scale, GRID_H * scale);
  ctx.imageSmoothingEnabled = false;
  const u = normU(uRaw);
  if (state.art === "new") {
    drawNewScene(ctx, actionId, u, scale);
    return;
  }
  const p = getActionPose(actionId, u);
  drawShadow(ctx, p.x + 5.5, GROUND_Y, p.shadowW, scale);
  drawAimoBody(ctx, p.x, p.y, scale, {
    eyeDx: p.eyeDx, eyeDy: p.eyeDy, eyeMode: p.eyeMode, blink: p.blink,
    leftArmDy: p.leftArmDy, rightArmDy: p.rightArmDy,
    hideLegs: p.hideLegs, legStep: p.legStep, blush: p.blush,
    squashY: reducedMotion.matches ? 1 : p.loopSquash || 1
  });
  drawActionProps(ctx, actionId, u, scale, p.x, p.y, 1, 1, true);
}
