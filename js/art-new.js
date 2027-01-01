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

function drawNewScene(ctx, id, u, scale, squash = 1) {
  const f = Math.floor(u * 4) % 4;
  const beat = f % 2;
  const R = (x, y, w, h, c) => px(ctx, x, y, w, h, PAL[c] || c, scale);
  const S = (name, x, y) => ART[name].forEach((row, j) =>
    [...row].forEach((c, i) => c !== "." && R(x + i, y + j, 1, 1, c)));

  const calm = reducedMotion.matches;
  const eyes = { done: "happy", pet: "happy", git_commit: "happy", sleep: "sleep", error: "dizzy", debugging: "wide" }[id];
  const hop = id === "done" && !calm ? [0, 2, 3, 1][f] : 0;
  const working = ["coding", "write_file", "edit_file", "run_bash", "building"].includes(id);
  const y = 11 - hop;

  drawShadow(ctx, 9.5, 19, 8, scale);
  drawAimoBody(ctx, 4, y, scale, {
    eyeMode: eyes || "normal",
    eyeDx: ["idle", "pet", "sleep", "done", "error"].includes(id) ? 0 : 1,
    blink: id === "idle" && f === 3,
    blush: id === "done" || id === "pet",
    leftArmDy: id === "done" ? -2 : working ? beat : 0,
    rightArmDy: id === "done" ? -2 : working ? 1 - beat : 0,
    squashY: calm ? 1 : squash
  });
  const hand = (x, hy) => { R(14, hy, x - 14, 1, getBodyColor()); R(x, hy, 2, 2, getBodyColor()); };
  const lines = (x, ly, n, c = "k") => { for (let i = 0; i < n; i++) R(x, ly + i * 2, i % 2 ? 4 : 5, 1, c); };

  switch (id) {
    case "coding":
      S("laptop", 16, 11); hand(17 + beat * 2, 15 + beat);
      R(17, 4 + beat, 5, 1, "G"); R(19, 6 + beat, 6, 1, "b"); R(17, 8 + beat, 3, 1, "y"); break;
    case "thinking":
      R(16, 10, 1, 1, "w"); R(18, 8, 2, 2, "w"); S(f < 3 ? "q" : "bulb", 21, 2); break;
    case "done": S("check", 18, 5); [[2, 6], [16, 3], [27, 14], [6, 2]].forEach(([a, b], i) => R(a, b + f, 1, 1, "ybpG"[i])); break;
    case "read_file": S("book", 16, 12); hand(15, 16); R(17 + (f % 2) * 6, 13 + Math.floor(f / 2) * 2, 3, 1, "b"); break;
    case "write_file":
      S("paper", 18, 9); lines(19, 11, f + 1); S("pencil", 20 + beat * 2, 7 + f * 2); hand(16, 15); break;
    case "edit_file":
      S("paper", 18, 9); lines(19, 11, 3); R(19, 13, 6, 1, f < 2 ? "r" : "G"); S("pencil", 23 + beat, 9); hand(16, 15); break;
    case "create_file":
      S("paper", 18, 10); if (f > 0) S("plus", 19, 12); S("plus", 24, 2 + beat); hand(16, 16); break;
    case "delete_file":
      S("bin", 20, 12); S("ball", ...[[15, 11], [18, 6], [22, 7], [22, 11]][f]); break;
    case "run_bash": S("term", 17, 10); if (beat) R(22, 14, 3, 1, "w"); hand(15, 16); break;
    case "grep_search": {
      S("paper", 20, 9); lines(21, 11, 4);
      const ly = 8 + [0, 3, 5, 3][f]; S("lens", 18 + beat * 3, ly); hand(16, 15); break;
    }
    case "web_search":
      S("globe", 18, 5); R([17, 22, 28, 22][f], [9, 3, 9, 15][f], 2, 2, "y"); break;
    case "install_pkg":
      S("box", 18, [4, 8, 12, 12][f]); R(16, 20, 14, 1, "k"); R(16, 20, [3, 7, 11, 14][f], 1, "G"); break;
    case "building":
      S("hat", 5, y - 3);
      [[18, 17], [24, 17], [21, 14], [27, 14], [18, 11], [24, 11]].slice(0, 3 + f).forEach(([a, b]) => S("brick", a, b)); break;
    case "testing":
      S("paper", 19, 9);
      for (let i = 0; i < 3; i++) { R(20, 11 + i * 2, 1, 1, i < f ? "G" : "g"); R(22, 11 + i * 2, 4, 1, "k"); }
      if (f === 3) S("check", 19, 1); break;
    case "debugging": S("bug", 19 + f, 12 + beat); S("lens", 17 + f, 10); hand(15, 15); break;
    case "error": S("cross", 19, 5 + beat); S("term", 17, 11); R(21, 14, 4, 3, "r"); R(13, y + 1 + f, 1, 2, "b"); break;
    case "git_commit":
      S("branch", 18, 8); if (f > 1) R(25, 11, 2, 2, "y"); S("check", 19, 1); break;
    case "pet": S("hand", 7 + [0, 2, 4, 2][f], 7); S("heart", 19, 7 - f); S("heart", 23, 11 - beat); break;
    case "sleep": S("z", 16, 9 - beat); S("z", 21, 4 - beat); R(3, 19, 13, 1, "b"); break;
  }
}
