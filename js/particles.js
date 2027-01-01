function emitActionParticles(actionId, f, bx, by) {
  if (actionId === "coding") {
    const colors = ["#7fd4eb", "#8ad69a", "#d1c1f7", "#ffe082"];
    spawnParticle({
      x: bx + 2 + Math.random() * 7, y: by - 1,
      vx: (Math.random() - 0.5) * 1.4, vy: -3.2 - Math.random() * 1.4,
      life: 0.75, color: colors[f % colors.length], kind: f % 2 === 0 ? "bar" : "dot"
    });
  } else if (actionId === "done" && (f === 1 || f === 4)) {
    const colors = ["#ffe082", "#f1b7ce", "#7fd4eb", "#8ad69a"];
    for (let i = 0; i < 3; i++) {
      spawnParticle({
        x: bx + 5 + (Math.random() - 0.5) * 6, y: by - 1,
        vx: (Math.random() - 0.5) * 6, vy: -5 - Math.random() * 3, gravity: 9,
        life: 0.95, color: colors[(f + i) % colors.length], kind: i === 0 ? "sparkle" : "dot"
      });
    }
  } else if (actionId === "pet" && f % 2 === 0) {
    spawnParticle({
      x: bx + 1 + Math.random() * 8, y: by - 3,
      vx: (Math.random() - 0.5) * 1.2, vy: -2.6,
      life: 0.95, color: f % 4 === 0 ? "#f48fb1" : "#ff80ab", kind: "heart"
    });
  } else if (actionId === "write_file" && f < 6 && f % 2 === 0) {
    spawnParticle({ x: BASE_X + 12 + (f % 3), y: BASE_Y + 3, vx: 1.5, vy: -2.4, life: 0.5, color: "#ffe082", kind: "dot" });
  } else if (actionId === "create_file" && f % 2 === 0) {
    spawnParticle({ x: bx + 2 + Math.random() * 7, y: by - 6, vx: (Math.random() - 0.5) * 2.5, vy: -2.2, life: 0.7, color: f % 4 === 0 ? "#ffe082" : "#a7e8bd", kind: "sparkle" });
  } else if (actionId === "delete_file" && f === 5) {
    for (let i = 0; i < 2; i++) spawnParticle({ x: BASE_X + 12 + i * 2, y: BASE_Y + 1, vx: (Math.random() - 0.5) * 1.2, vy: -2.4, life: 0.75, color: "#9a97b0", kind: "dot" });
  } else if (actionId === "building" && f % 2 === 0) {
    spawnParticle({ x: BASE_X + 11, y: BASE_Y + 2, vx: -2 - Math.random() * 2, vy: -3 - Math.random() * 2, gravity: 10, life: 0.55, color: "#ffe082", kind: "dot" });
  } else if (actionId === "testing" && f % 2 === 1) {
    spawnParticle({ x: BASE_X + 11.5, y: BASE_Y + 1, vx: (Math.random() - 0.5) * 0.8, vy: -2.5, life: 0.8, color: "#a7e8bd", kind: "dot" });
  } else if (actionId === "error" && f % 3 === 0) {
    spawnParticle({ x: bx + 10, y: by + 1, vx: 0.3, vy: 2.2, gravity: 4, life: 0.6, color: "#7fd4eb", kind: "drop" });
  } else if (actionId === "git_commit" && f % 2 === 0) {
    spawnParticle({ x: BASE_X + 12, y: BASE_Y - 1, vx: (Math.random() - 0.5) * 0.8, vy: -4.2, life: 0.75, color: "#7fd4eb", kind: "bar" });
  } else if (actionId === "sleep" && f % 4 === 0) {
    spawnParticle({ x: bx + 10, y: by - 1, vx: 0.9, vy: -1.7, life: 1.35, color: "#9a94b8", kind: "zzz" });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

function drawParticles(ctx, scale) {
  particles.forEach(p => {
    const alpha = clamp01(p.life / (p.maxLife * 0.45));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === "heart") drawHeart(ctx, p.x, p.y, scale, p.color);
    else if (p.kind === "sparkle") drawSparkle(ctx, p.x, p.y, scale, p.color);
    else if (p.kind === "bar") px(ctx, p.x, p.y, 2, 1, p.color, scale);
    else if (p.kind === "drop") px(ctx, p.x, p.y, 1, 2, p.color, scale);
    else if (p.kind === "zzz") {
      px(ctx, p.x, p.y, 3, 1, p.color, scale);
      px(ctx, p.x + 1, p.y + 1, 1, 1, p.color, scale);
      px(ctx, p.x, p.y + 2, 3, 1, p.color, scale);
    } else px(ctx, p.x, p.y, 1, 1, p.color, scale);
    ctx.restore();
  });
}
