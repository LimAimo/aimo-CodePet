// 新版画风：大轮廓道具，宠物靠左，手与道具互动。网格 30x25
const PAL = { k: "#4a4466", w: "#eeeaf8", g: "#8f8aa6", G: "#7fd99a", r: "#f0706a",
  y: "#ffd86b", b: "#6fc8ee", n: "#c4925c", p: "#f48fb1", s: "#f3c7a6" };

const ART = {
  laptop: ["....ggggggg", "....gkkkkkg", "....gkGGkkg", "....gkbbbkg", "....gkkkkkg", "....ggggggg", "......ggg..", "wwwwwwwwwww"],
  book: [".wwww..wwww.", "wkkkww.wkkkw", "wwwwww.wwwww", "wkkkww.wkkkw", "wwwwwwwwwwww", "nnnnnnnnnnnn"],
  paper: ["wwwwww..", "wwwwwww.", "wwwwwwww", "wwwwwwww", "wwwwwwww", "wwwwwwww", "wwwwwwww", "wwwwwwww", "wwwwwwww"],
  pencil: ["...pp", "..ypp", ".yyy.", "syy..", "ks..."],
  bin: ["...ggg...", "ggggggggg", ".wgwgwgw.", ".wgwgwgw.", ".wgwgwgw.", ".wgwgwgw.", ".wwwwwww."],
  ball: [".ww.", "wgww", "wwgw", ".ww."],
  term: ["gggggggggggg", "grgygGgggggg", "gkkkkkkkkkkg", "gkGkkkkkkkkg", "gkkGkkkkkkkg", "gkGkkkkkkkkg", "gkkkkkkkkkkg", "gggggggggggg"],
  lens: [".wwww..", "wbbbbw.", "wbwbbw.", "wbbbbw.", ".wwww..", "....nn.", ".....nn"],
  globe: ["...bbbb...", ".bbGGbbbb.", ".bGGGbbGb.", "bbGGbbbGGb", "bbbGbbbGGb", "bbbbbbbGbb", ".bbbGGbbb.", ".bbbGbbbb.", "...bbbb..."],
  box: ["nnnnyynnnn", "nnnnyynnnn", "kkkkyykkkk", "nnnnyynnnn", "nnnnnnnnnn", "nnnnnnnnnn", "nnnnnnnnnn"],
  hat: ["...yy...", ".yyyyyy.", ".yyyyyy.", "yyyyyyyy"],
  brick: ["rrrrr", "rrrrr"],
  bug: ["k.....k", ".k...k.", "..rrr..", "krrkrrk", ".rrkrr.", "krrkrrk", "..rrr.."],
  branch: [".ww......", "wwww..GG.", ".ww..GGGG", ".g....GG.", ".g...g...", ".gggg....", ".g.......", ".ww......", "wwww.....", ".ww......"],
  check: ["........GG", ".......GG.", "......GG..", "GG...GG...", ".GG.GG....", "..GGG.....", "...G......"],
  cross: ["rr...rr", ".rr.rr.", "..rrr..", ".rr.rr.", "rr...rr"],
  q: [".yyy.", "y...y", "...y.", "..y..", ".....", "..y.."],
  bulb: [".yyy.", "yywyy", "yyyyy", ".yyy.", ".ggg.", "..g.."],
  heart: [".p.p.", "ppppp", "ppppp", ".ppp.", "..p.."],
  hand: ["...ss", "sssss", "sssss", "s.s.s"],
  z: ["wwww", "..w.", ".w..", "wwww"],
  plus: ["..G..", "..G..", "GGGGG", "..G..", "..G.."]
};

const NEW_OX = { coding: 5, read_file: 5, debugging: 5, run_bash: 6, grep_search: 6,
  write_file: 7, edit_file: 7, create_file: 7 };
const newOx = id => NEW_OX[id] || 4;

// live 为 true 时使用弹簧值、过渡进度和粒子；否则按姿态画静态帧
function drawNewScene(ctx, id, u, scale, live = false) {
  const calm = reducedMotion.matches;
  const pose = getActionPose(id, u);
  const m = live ? { ...rig, leftArmDy: rig.lArmDy, rightArmDy: rig.rArmDy } : { ...pose, squashY: 1 };
  const t = live ? state.transProgress : 1;
  const prev = live && t < 1 ? state.prevActionId : null;
  const ox = prev ? lerp(newOx(prev), newOx(id), easeOutCubic(t)) : newOx(id);
  const x = ox + m.x - BASE_X;
  const y = 11 + m.y - BASE_Y;

  drawShadow(ctx, x + 5.5, GROUND_Y, m.shadowW, scale);
  drawAimoBody(ctx, x, y, scale, {
    eyeMode: pose.eyeMode, eyeDx: m.eyeDx, eyeDy: m.eyeDy,
    blink: pose.blink || (t > 0.22 && t < 0.4),
    blush: pose.blush, legStep: pose.legStep,
    leftArmDy: m.leftArmDy, rightArmDy: m.rightArmDy,
    squashY: calm ? 1 : m.squashY * (pose.loopSquash || 1)
  });

  const layer = (actionId, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(0, Math.round(((1 - alpha) * 2 + (calm ? 0 : Math.sin(u * Math.PI * 2) * 0.25)) * scale));
    drawNewProps(ctx, actionId, u, scale, newOx(actionId), y);
    ctx.restore();
  };
  if (prev) {
    const out = clamp01(1 - t / 0.52);
    if (out > 0) layer(prev, out);
    const enter = clamp01((t - 0.34) / 0.66);
    if (enter > 0) layer(id, easeOutCubic(enter));
  } else layer(id, 1);

  // 只保留跟随身体的粒子
  if (live && ["coding", "done", "create_file"].includes(id)) {
    ctx.save();
    ctx.translate((ox - BASE_X) * scale, scale);
    drawParticles(ctx, scale);
    ctx.restore();
  }
}

function drawNewProps(ctx, id, u, scale, ox, y) {
  const f = Math.floor(u * 4) % 4;
  const beat = f % 2;
  const wave = Math.sin(u * Math.PI * 2);
  const swing = (1 - Math.cos(u * Math.PI * 2)) / 2; // 0→1→0 平滑往返
  const R = (x, y, w, h, c) => px(ctx, x, y, w, h, PAL[c] || c, scale);
  const S = (name, x, y) => ART[name].forEach((row, j) =>
    [...row].forEach((c, i) => c !== "." && R(x + i, y + j, 1, 1, c)));
  const lines = (x, ly, n, c = "k") => { for (let i = 0; i < n; i++) R(x, ly + i * 2, i % 2 ? 4 : 5, 1, c); };

  switch (id) {
    case "coding":
      S("laptop", 16, 11);
      R(17, 4 + beat, 5, 1, "G"); R(19, 6 + beat, 6, 1, "b"); R(17, 8 + beat, 3, 1, "y"); break;
    case "thinking":
      R(16, 10, 1, 1, "w"); R(18, 8, 2, 2, "w"); S(f < 3 ? "q" : "bulb", 21, 2 + wave * 0.6); break;
    case "done": S("check", 18, 5); [[2, 6], [16, 3], [27, 14], [6, 2]].forEach(([a, b], i) => R(a, b + f, 1, 1, "ybpG"[i])); break;
    case "read_file": S("book", 16, 12); R(17 + swing * 6, 13 + (u > 0.5 ? 2 : 0), 3, 1, "b"); break;
    case "write_file":
      S("paper", 18, 9); lines(19, 11, f + 1); S("pencil", 20 + Math.sin(u * Math.PI * 12) + 1, 7 + f * 2); break;
    case "edit_file":
      S("paper", 18, 9); lines(19, 11, 3); R(19, 13, 6, 1, f < 2 ? "r" : "G"); S("pencil", 22 + swing * 2, 9); break;
    case "create_file":
      S("paper", 18, 10); if (f > 0) S("plus", 19, 12); S("plus", 24, 2 + wave); break;
    case "delete_file":
      S("bin", 20, 12); S("ball", 15 + Math.min(1, u * 1.4) * 7, 11 - Math.sin(Math.min(1, u * 1.4) * Math.PI) * 6); break;
    case "run_bash": S("term", 17, 10); if (beat) R(22, 14, 3, 1, "w"); break;
    case "grep_search": {
      S("paper", 20, 9); lines(21, 11, 4);
      S("lens", 18 + swing * 3, 8 + swing * 5); break;
    }
    case "web_search":
      S("globe", 18, 5); R(22 + Math.cos(u * Math.PI * 2) * 6, 9 + wave * 6, 2, 2, "y"); break;
    case "install_pkg":
      S("box", 18, 4 + easeOutBack(clamp01(u * 1.8)) * 8); R(16, 20, 14, 1, "k"); R(16, 20, Math.max(1, u * 14), 1, "G"); break;
    case "building":
      S("hat", ox + 1, y - 3);
      [[18, 17], [24, 17], [21, 14], [27, 14], [18, 11], [24, 11]].slice(0, 3 + f).forEach(([a, b]) => S("brick", a, b)); break;
    case "testing":
      S("paper", 19, 9);
      for (let i = 0; i < 3; i++) { R(20, 11 + i * 2, 1, 1, i < f ? "G" : "g"); R(22, 11 + i * 2, 4, 1, "k"); }
      if (f === 3) S("check", 19, 1); break;
    case "debugging": S("bug", 19 + swing * 3, 12 + beat); S("lens", 17 + swing * 3, 10 + wave * 0.5); break;
    case "error": S("cross", 19, 5 + beat); S("term", 17, 11); R(21, 14, 4, 3, "r"); R(ox + 9, y + 1 + u * 4, 1, 2, "b"); break;
    case "git_commit":
      S("branch", 18, 8); if (f > 1) R(25, 11, 2, 2, "y"); S("check", 19, 1); break;
    case "pet": S("hand", 7 + swing * 4, 7); S("heart", 19, 8 - u * 4); S("heart", 23, 11 - swing * 2); break;
    case "sleep": S("z", 16 + wave, 9 - swing); S("z", 21 - wave, 4 - swing); R(3, 19, 13, 1, "b"); break;
  }
}
