// =========================================================
// 4. 离屏整数像素精灵缓冲（100% 根治过渡期身体散架！）
// =========================================================
const GRID_W = 30;
const GRID_H = 25;
const BASE_X = 9;
const BASE_Y = 10;
const GROUND_Y = 19;

// 专用离屏缓冲：15x12 整数像素格 × 8px = 120x96（内部永远纯整数坐标，绝对零裂隙）
const SPRITE_S = 8;
const SPRITE_PAD_X = 2;
const SPRITE_PAD_Y = 2;
const spriteBuf = document.createElement("canvas");
spriteBuf.width = 15 * SPRITE_S;
spriteBuf.height = 12 * SPRITE_S;
const spriteCtx = spriteBuf.getContext("2d");

function getBodyColor(shiftHue = 0) {
  if (state.shiny) {
    return `hsl(${(state.shinyHue + shiftHue) % 360}, 58%, 76%)`;
  }
  return state.bodyColor;
}

// 整数像素块绘制（对相邻块不产生缝隙）
function ipx(ctx, x, y, w, h, color, s) {
  ctx.fillStyle = color;
  ctx.fillRect(x * s, y * s, w * s, h * s);
}

// 浮点画布上的像素块（用于粒子与道具，宽高严格取整，并用整体平移避免行间缝隙）
function px(ctx, x, y, w, h, color, scale) {
  ctx.fillStyle = color;
  const rx = Math.round(x * scale);
  const ry = Math.round(y * scale);
  const rw = Math.max(1, Math.round((x + w) * scale) - rx);
  const rh = Math.max(1, Math.round((y + h) * scale) - ry);
  ctx.fillRect(rx, ry, rw, rh);
}

// 先在离屏整数缓冲绘制“铁板一块”的完整 Aimo 身体，再整体贴到主画布做平移和弹性缩放！
function drawAimoBody(ctx, ox, oy, scale, opts = {}) {
  const s = SPRITE_S;
  const bx = SPRITE_PAD_X;
  const by = SPRITE_PAD_Y;

  spriteCtx.clearRect(0, 0, spriteBuf.width, spriteBuf.height);
  spriteCtx.imageSmoothingEnabled = false;

  const bodyColor = getBodyColor();
  const eyeColor = opts.eyeColor || "#463f5b";
  const blink = !!opts.blink;
  const eyeMode = opts.eyeMode || "normal";
  const eyeDx = Math.round(opts.eyeDx || 0);
  const eyeDy = Math.round(opts.eyeDy || 0);
  const lArmDy = Math.round(opts.leftArmDy || 0);
  const rArmDy = Math.round(opts.rightArmDy || 0);
  const hideLegs = !!opts.hideLegs;
  const legStep = opts.legStep || 0;
  const blush = !!opts.blush;

  // 100% 纯整数矩阵绘制（严丝合缝，绝不可能出现横纹/裂隙）
  ipx(spriteCtx, bx + 3, by + 0, 5, 1, bodyColor, s);
  ipx(spriteCtx, bx + 2, by + 1, 7, 1, bodyColor, s);
  ipx(spriteCtx, bx + 1, by + 2, 9, 3, bodyColor, s); // y=2,3,4 整块连续填充！
  ipx(spriteCtx, bx + 0, by + 3 + lArmDy, 1, 1, bodyColor, s);
  ipx(spriteCtx, bx + 10, by + 3 + rArmDy, 1, 1, bodyColor, s);
  ipx(spriteCtx, bx + 2, by + 5, 7, 1, bodyColor, s);
  ipx(spriteCtx, bx + 3, by + 6, 5, 1, bodyColor, s);

  if (!hideLegs) {
    const lLegY = by + 7 + (legStep === -1 ? -1 : 0);
    const rLegY = by + 7 + (legStep === 1 ? -1 : 0);
    ipx(spriteCtx, bx + 2, lLegY, 1, 1, bodyColor, s);
    ipx(spriteCtx, bx + 8, rLegY, 1, 1, bodyColor, s);
  }

  if (blush) {
    ipx(spriteCtx, bx + 2, by + 4, 1, 1, "#f29ab8", s);
    ipx(spriteCtx, bx + 8, by + 4, 1, 1, "#f29ab8", s);
  }

  const lx = bx + 3 + eyeDx;
  const rx = bx + 7 + eyeDx;
  const ey = by + 3 + eyeDy;

  if (blink || eyeMode === "sleep") {
    spriteCtx.fillStyle = eyeColor;
    spriteCtx.fillRect(lx * s, ey * s + Math.floor(s * 0.55), s, Math.ceil(s * 0.45));
    spriteCtx.fillRect(rx * s, ey * s + Math.floor(s * 0.55), s, Math.ceil(s * 0.45));
  } else if (eyeMode === "happy") {
    spriteCtx.fillStyle = eyeColor;
    [lx, rx].forEach(ex => {
      spriteCtx.fillRect(ex * s, ey * s, s, 4);
      spriteCtx.fillRect(ex * s - 2, ey * s + 3, 3, 3);
      spriteCtx.fillRect(ex * s + s - 1, ey * s + 3, 3, 3);
    });
  } else if (eyeMode === "dizzy") {
    spriteCtx.fillStyle = "#5c2b36";
    [lx, rx].forEach(ex => {
      const x0 = ex * s, y0 = ey * s;
      spriteCtx.fillRect(x0, y0, 3, 3);
      spriteCtx.fillRect(x0 + 5, y0, 3, 3);
      spriteCtx.fillRect(x0 + 3, y0 + 3, 2, 2);
      spriteCtx.fillRect(x0, y0 + 5, 3, 3);
      spriteCtx.fillRect(x0 + 5, y0 + 5, 3, 3);
    });
  } else {
    ipx(spriteCtx, lx, ey, 1, 1, eyeColor, s);
    ipx(spriteCtx, rx, ey, 1, 1, eyeColor, s);
    if (eyeMode === "wide") {
      spriteCtx.fillStyle = "#ffffff";
      spriteCtx.fillRect(lx * s, ey * s, 3, 3);
      spriteCtx.fillRect(rx * s, ey * s, 3, 3);
    }
  }

  // 将整张完整无裂隙的精灵图一次性绘制到主画布（带弹簧压扁拉伸）
  const squashY = opts.squashY || 1;
  const squashX = 1 + (1 - squashY) * 0.42;
  const drawW = (spriteBuf.width / s) * scale;
  const drawH = (spriteBuf.height / s) * scale;
  const destX = (ox - SPRITE_PAD_X) * scale;
  const destY = (oy - SPRITE_PAD_Y) * scale;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (Math.abs(squashY - 1) > 0.005) {
    const anchorX = (ox + 5.5) * scale;
    const anchorY = (oy + 8) * scale;
    ctx.translate(anchorX, anchorY);
    ctx.scale(squashX, squashY);
    ctx.translate(-anchorX, -anchorY);
  }
  ctx.drawImage(spriteBuf, destX, destY, drawW, drawH);
  ctx.restore();
}

function drawShadow(ctx, cx, y, w, scale) {
  ctx.fillStyle = "rgba(209, 193, 247, 0.16)";
  ctx.fillRect(
    Math.round((cx - w / 2) * scale),
    Math.round(y * scale),
    Math.round(w * scale),
    Math.max(2, Math.floor(scale * 0.45))
  );
}

function drawHeart(ctx, x, y, scale, color = "#f48fb1") {
  px(ctx, x, y, 1, 1, color, scale);
  px(ctx, x + 2, y, 1, 1, color, scale);
  px(ctx, x, y + 1, 3, 1, color, scale);
  px(ctx, x + 1, y + 2, 1, 1, color, scale);
}

function drawSparkle(ctx, x, y, scale, color = "#ffe082") {
  px(ctx, x + 1, y, 1, 1, color, scale);
  px(ctx, x, y + 1, 3, 1, color, scale);
  px(ctx, x + 1, y + 2, 1, 1, color, scale);
}

function drawDoc(ctx, x, y, scale, lines = 3, accent = "#b8a9dc") {
  px(ctx, x, y, 6, 7, "#e2e2ee", scale);
  px(ctx, x + 4, y, 2, 2, "#b5b5c8", scale);
  px(ctx, x + 5, y, 1, 1, "#0b0b10", scale);
  for (let i = 0; i < lines; i++) {
    const lw = i === 0 ? 3 : (i === 1 ? 4 : 3);
    px(ctx, x + 1, y + 2 + i * 2, lw, 1, i === lines - 1 ? accent : "#6d6a82", scale);
  }
}
