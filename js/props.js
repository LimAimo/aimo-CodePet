function drawActionProps(ctx, actionId, uRaw, scale, bx, by, alpha = 1, enterT = 1, staticMode = false) {
  if (alpha <= 0.02) return;
  const u = normU(uRaw);
  const ph = u * TAU;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  const pop = easeOutBack(clamp01(enterT));
  const slideY = (1 - pop) * 2.4;
  const slideX = (1 - pop) * 2.0;

  switch (actionId) {
    case "coding": {
      const ly = by + slideY;
      const glow = Math.cos(4 * ph) > 0;
      px(ctx, bx + 1, ly + 5, 9, 4, "#74747b", scale);
      px(ctx, bx + 2, ly + 6, 7, 2, glow ? "#efeefe" : "#dcdce8", scale);
      if (glow) px(ctx, bx + 3, ly + 6, 2, 1, "#ffffff", scale);
      if (staticMode) {
        // 首尾无缝飘浮代码小点
        for (let i = 0; i < 2; i++) {
          const pu = normU(u + i * 0.5);
          ctx.save();
          ctx.globalAlpha = alpha * Math.sin(Math.PI * pu);
          px(ctx, bx + (i === 0 ? 2 : 8), by - 1 - pu * 4, 1, 1, i === 0 ? "#7fd4eb" : "#8ad69a", scale);
          ctx.restore();
        }
      }
      break;
    }

    case "thinking": {
      // 3 颗思考气泡沿斜上路径首尾淡入淡出无缝冒泡
      const bubbleColor = getBodyColor();
      for (let i = 0; i < 3; i++) {
        const bu = normU(u + i / 3);
        const bAlpha = Math.sin(Math.PI * bu);
        const sz = bu < 0.35 ? 1 : (bu < 0.78 ? 2 : 1);
        ctx.save();
        ctx.globalAlpha = alpha * bAlpha;
        px(ctx, bx + 10.5 + bu * 5.2, by - 0.5 - bu * 4.8 + slideY * 0.5, sz, sz, bubbleColor, scale);
        ctx.restore();
      }
      break;
    }

    case "done": {
      // 绿色像素对勾随 2 倍频正弦轻盈悬浮，首尾高度速度一致
      const gx = bx + 10;
      const gy = BASE_Y - 2.3 - 0.55 * Math.sin(2 * ph);
      const steps = Math.max(1, Math.ceil(clamp01(enterT) * 5));
      const pts = [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]];
      for (let i = 0; i < steps; i++) px(ctx, gx + pts[i][0], gy + pts[i][1], 1, 1, "#76b982", scale);
      if (staticMode) {
        for (let i = 0; i < 2; i++) {
          const su = normU(u + i * 0.5);
          ctx.save();
          ctx.globalAlpha = alpha * Math.sin(Math.PI * su);
          px(ctx, bx + (i === 0 ? -2 : 5), by - 1 - su * 3.5, 1, 1, i === 0 ? "#ffe082" : "#f2a6c2", scale);
          ctx.restore();
        }
      }
      break;
    }

    case "read_file": {
      // 扫描线往返 ping-pong 扫描（0 -> 5 -> 0），头尾完美闭合
      const dx = BASE_X + 10 + slideX;
      const dy = BASE_Y + 1;
      drawDoc(ctx, dx, dy, scale, 3, "#7fd4eb");
      const scanY = 2.6 * (1 - Math.cos(ph));
      px(ctx, dx - 1, dy + scanY, 8, 1, "rgba(127, 212, 235, 0.88)", scale);
      break;
    }

    case "write_file": {
      // 0..0.75 逐行流畅落笔写满 4 行；0.75..1.0 整页平滑淡出上卷、笔尖优雅弧线回顶！
      const dx = BASE_X + 10 + slideX;
      const dy = BASE_Y + 1;
      px(ctx, dx, dy, 6, 7, "#e2e2ee", scale);

      let penX = dx + 1;
      let penY = dy + 1;

      if (u < 0.75) {
        const p = u / 0.75; // 0..1 写 4 行
        const total = p * 4;
        const fullLines = Math.floor(total);
        const curFrac = total - fullLines;
        for (let i = 0; i < fullLines; i++) {
          px(ctx, dx + 1, dy + 1 + i * 1.4, 4, 1, "#52a868", scale);
        }
        if (fullLines < 4) {
          const lw = Math.max(0.6, curFrac * 4);
          px(ctx, dx + 1, dy + 1 + fullLines * 1.4, lw, 1, "#52a868", scale);
          penX = dx + 1 + lw;
          penY = dy + 1 + fullLines * 1.4;
        } else {
          penX = dx + 5;
          penY = dy + 5.2;
        }
      } else {
        // 换页过渡：文字淡出上滑，笔尖沿优雅弧线返回第 1 行起点
        const r = (u - 0.75) / 0.25; // 0..1
        const fade = 1 - easeOutCubic(r);
        ctx.save();
        ctx.globalAlpha = alpha * fade;
        for (let i = 0; i < 4; i++) {
          px(ctx, dx + 1, dy + 1 + i * 1.4 - r * 1.2, 4, 1, "#52a868", scale);
        }
        ctx.restore();
        const back = easeOutCubic(r);
        penX = lerp(dx + 5, dx + 1, back);
        penY = lerp(dy + 5.2, dy + 1, back) - Math.sin(Math.PI * r) * 1.4;
      }

      px(ctx, penX, penY, 1, 1, "#ffe082", scale);
      px(ctx, penX + 1, penY - 1, 1, 1, "#f0b86e", scale);
      px(ctx, penX + 2, penY - 2, 1, 1, "#e57373", scale);
      break;
    }

    case "edit_file": {
      // 红删 -> 绿增 -> 平滑归灰并浮现下一行红删，完全无跳变
      const dx = BASE_X + 10 + slideX;
      const dy = BASE_Y + 1;
      px(ctx, dx, dy, 7, 7, "#1e1e2a", scale);
      px(ctx, dx + 1, dy + 1, 5, 1, "#5e5b73", scale);
      px(ctx, dx + 1, dy + 5, 4, 1, "#5e5b73", scale);

      if (u < 0.42) {
        // 红行逐渐从右向左擦除
        const erase = easeOutCubic(u / 0.42);
        const w = Math.max(0, 5 * (1 - erase));
        if (w > 0.2) px(ctx, dx + 1, dy + 3, w, 1, "#f28b82", scale);
      } else if (u < 0.82) {
        // 绿行从左向右写入并点亮星光
        const add = easeOutCubic((u - 0.42) / 0.40);
        const w = Math.max(0.5, 5 * add);
        px(ctx, dx + 1, dy + 3, w, 1, "#8ad69a", scale);
        if (u > 0.62) {
          ctx.save();
          ctx.globalAlpha = alpha * bell(u, 0.62, 0.86);
          drawSparkle(ctx, dx + 6, dy - 1, scale, "#8ad69a");
          ctx.restore();
        }
      } else {
        // 绿行柔和淡出，同时新红行柔和淡入，与 u=0 完美衔接
        const m = (u - 0.82) / 0.18;
        ctx.save();
        ctx.globalAlpha = alpha * (1 - m);
        px(ctx, dx + 1, dy + 3, 5, 1, "#8ad69a", scale);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = alpha * m;
        px(ctx, dx + 1, dy + 3, 5, 1, "#f28b82", scale);
        ctx.restore();
      }
      break;
    }

    case "create_file": {
      // 纯正弦悬浮，首尾位置和速度 100% 闭合
      const floatY = by - 7.3 - 1.15 * Math.sin(ph) + slideY;
      const fx = bx + 3;
      px(ctx, fx, floatY, 5, 6, "#eef0ff", scale);
      px(ctx, fx + 2, floatY + 1, 1, 3, "#76b982", scale);
      px(ctx, fx + 1, floatY + 2, 3, 1, "#76b982", scale);
      if (staticMode) {
        ctx.save();
        ctx.globalAlpha = alpha * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(2 * ph)));
        drawSparkle(ctx, fx - 3, floatY + 1, scale, "#ffe082");
        drawSparkle(ctx, fx + 6, floatY - 1, scale, "#a7e8bd");
        ctx.restore();
      }
      break;
    }

    case "delete_file": {
      // 完整闭环：0..0.15 淡入废纸 -> 0.15..0.65 抛物线入桶 & 开盖 -> 0.65..0.85 合盖 -> 0.85..1.0 复位
      const tx = BASE_X + 11 + slideX;
      const ty = BASE_Y + 3;
      px(ctx, tx, ty + 1, 5, 5, "#68667a", scale);
      px(ctx, tx + 1, ty + 2, 1, 3, "#3f3d4d", scale);
      px(ctx, tx + 3, ty + 2, 1, 3, "#3f3d4d", scale);

      const lidLift = bell(u, 0.25, 0.78) * 1.4;
      px(ctx, tx - 1, ty - lidLift, 7, 1, "#8e8ba3", scale);

      if (u < 0.68) {
        const p = clamp01((u - 0.12) / 0.52);
        const fAlpha = u < 0.12 ? (u / 0.12) : (u > 0.58 ? clamp01((0.68 - u) / 0.10) : 1);
        const arcX = lerp(BASE_X + 7, tx + 1.5, p);
        const arcY = lerp(BASE_Y + 2.2, ty + 1.2, p) - Math.sin(Math.PI * p) * 4.2;
        ctx.save();
        ctx.globalAlpha = alpha * fAlpha;
        px(ctx, arcX, arcY, 2, 2, "#f28b82", scale);
        ctx.restore();
      }
      break;
    }

    case "run_bash": {
      // 终端内 4 行日志无限向上无缝滚屏（顶部淡出、底部淡入）
      const bx2 = BASE_X + 9 + slideX;
      const by2 = BASE_Y + 1;
      px(ctx, bx2, by2, 9, 7, "#2a2b38", scale);
      px(ctx, bx2 + 1, by2 + 1, 7, 5, "#0b0d12", scale);

      const lineWidths = [4, 3, 5, 2.5];
      const lineColors = ["#8ad69a", "#4d8a5b", "#7fd4eb", "#8ad69a"];
      for (let i = 0; i < 4; i++) {
        const lu = normU(u + i * 0.25); // 0(底) -> 1(顶)
        const ly = by2 + 4.8 - lu * 3.4;
        const lAlpha = Math.sin(Math.PI * lu);
        ctx.save();
        ctx.globalAlpha = alpha * lAlpha;
        px(ctx, bx2 + 2, ly, lineWidths[i], 1, lineColors[i], scale);
        ctx.restore();
      }
      if (Math.cos(4 * ph) > 0) px(ctx, bx2 + 6, by2 + 4.5, 1, 1, "#ffffff", scale);
      break;
    }

    case "grep_search": {
      const mx = bx + 9 + slideX * 0.6;
      const my = by + 1;
      px(ctx, mx, my, 4, 1, "#b4b8c8", scale);
      px(ctx, mx, my + 3, 4, 1, "#b4b8c8", scale);
      px(ctx, mx, my + 1, 1, 2, "#b4b8c8", scale);
      px(ctx, mx + 3, my + 1, 1, 2, "#b4b8c8", scale);
      px(ctx, mx + 1, my + 1, 2, 2, "rgba(127, 212, 235, 0.55)", scale);
      if (Math.sin(2 * ph) > 0.2) px(ctx, mx + 1, my + 1, 1, 1, "#ffffff", scale);
      px(ctx, mx + 3, my + 4, 1, 1, "#8b7355", scale);
      px(ctx, mx + 4, my + 5, 1, 1, "#8b7355", scale);
      const sp = bell(u, 0.18, 0.38);
      if (sp > 0.05) {
        ctx.save();
        ctx.globalAlpha = alpha * sp;
        drawSparkle(ctx, mx + 4, my - 2, scale, "#ffe082");
        ctx.restore();
      }
      break;
    }

    case "web_search": {
      // 3 道错峰扩散 Wi-Fi 波 + 两侧循环飞来淡出数据包，完全无缝
      const wx = bx + 5;
      const wy = by - 2 - slideY * 0.4;
      px(ctx, wx, wy, 1, 1, "#7fd4eb", scale);
      for (let i = 0; i < 3; i++) {
        const wu = normU(u + i / 3);
        const wAlpha = Math.sin(Math.PI * wu);
        const rad = 1 + wu * 2.8;
        ctx.save();
        ctx.globalAlpha = alpha * wAlpha;
        px(ctx, wx - rad, wy - 0.6 - wu * 3.2, rad * 2 + 1, 1, wu > 0.5 ? "#8ebeff" : "#7fd4eb", scale);
        ctx.restore();
      }
      for (let i = 0; i < 2; i++) {
        const pu = normU(u + i * 0.5);
        ctx.save();
        ctx.globalAlpha = alpha * Math.sin(Math.PI * pu);
        const pxL = bx - 4.5 + pu * 4.5;
        const pxR = bx + 13.5 - pu * 4.5;
        px(ctx, i === 0 ? pxL : pxR, by - 2.5 - i * 0.8, 2, 1, i === 0 ? "#ffe082" : "#a7e8bd", scale);
        ctx.restore();
      }
      break;
    }

    case "install_pkg": {
      // 双箱错峰无缝下落淡入淡出 + 进度条填满后平滑淡出归零
      for (let i = 0; i < 2; i++) {
        const du = normU(u + i * 0.5);
        ctx.save();
        ctx.globalAlpha = alpha * Math.sin(Math.PI * du);
        const dropY = by - 9 + du * 7.5;
        px(ctx, bx + 4, dropY, 3, 3, "#d99b52", scale);
        px(ctx, bx + 5, dropY, 1, 3, "#f4d092", scale);
        ctx.restore();
      }
      px(ctx, BASE_X, GROUND_Y + 1 + slideY * 0.5, 11, 2, "#272533", scale);
      if (u < 0.82) {
        const prog = (u / 0.82) * 9;
        if (prog > 0.2) px(ctx, BASE_X + 1, GROUND_Y + 1 + slideY * 0.5, prog, 2, "#8ad69a", scale);
      } else {
        const fade = 1 - (u - 0.82) / 0.18;
        ctx.save();
        ctx.globalAlpha = alpha * fade;
        px(ctx, BASE_X + 1, GROUND_Y + 1 + slideY * 0.5, 9, 2, "#b5f2c2", scale);
        ctx.restore();
      }
      break;
    }

    case "building": {
      const hatDrop = -(1 - pop) * 3.2;
      px(ctx, bx + 3, by - 1 + hatDrop, 5, 1, "#f5c542", scale);
      px(ctx, bx + 2, by + hatDrop, 7, 1, "#e5a920", scale);
      // 齿轮 4 倍频匀速旋转（头尾齿位完全重合，视觉无限连续旋转）
      const gx = BASE_X + 11 + slideX;
      const gy = BASE_Y + 2;
      const cx = gx + 2, cy = gy + 2;
      px(ctx, gx + 1, gy + 1, 3, 3, "#9896ad", scale);
      px(ctx, cx, cy, 1, 1, "#000000", scale);
      const rotAngle = ph; // 0..2π 完整旋转一周
      for (let k = 0; k < 4; k++) {
        const a = rotAngle + k * (Math.PI / 2);
        const tx = cx + Math.cos(a) * 2.05;
        const ty = cy + Math.sin(a) * 2.05;
        px(ctx, tx, ty, 1, 1, "#c8c6da", scale);
      }
      break;
    }

    case "testing": {
      const shake = -0.6 * Math.sin(4 * ph);
      const fx = BASE_X + 10 + slideX;
      const fy = BASE_Y + 2 + shake;
      px(ctx, fx + 1, fy, 2, 2, "#cfd8dc", scale);
      px(ctx, fx, fy + 2, 4, 3, "#7fd4eb", scale);
      px(ctx, fx + 1, fy + 3, 2, 1, "#b2ebf2", scale);
      // 3 颗 PASS 测试灯平滑依次亮起、结尾柔和淡出归零
      const resetFade = u > 0.84 ? 1 - (u - 0.84) / 0.16 : 1;
      for (let i = 0; i < 3; i++) {
        const th = 0.12 + i * 0.22;
        const litAlpha = clamp01((u - th) / 0.10) * resetFade;
        px(ctx, BASE_X + 1 + i * 3, BASE_Y - 3 - slideY * 0.4, 2, 1, "#2c2c38", scale);
        if (litAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = alpha * litAlpha;
          px(ctx, BASE_X + 1 + i * 3, BASE_Y - 3 - slideY * 0.4, 2, 1, "#8ad69a", scale);
          ctx.restore();
        }
      }
      break;
    }

    case "debugging": {
      // 红色小 Bug 沿正弦平滑来回爬，捕虫网平滑俯冲再抬起，首尾完全重合
      const bugX = BASE_X + 11.4 + 1.15 * Math.sin(ph) + slideX;
      const bugY = GROUND_Y - 2 - 0.45 * Math.abs(Math.sin(2 * ph));
      px(ctx, bugX, bugY, 3, 2, "#e55353", scale);
      px(ctx, bugX - 1, bugY + 1, 1, 1, "#ff9e9e", scale);
      px(ctx, bugX + 3, bugY + 1, 1, 1, "#ff9e9e", scale);
      const swoop = 0.5 - 0.5 * Math.cos(ph); // 0(高) -> 1(低) -> 0(高)
      const netY = bugY - 4 + swoop * 2.8;
      px(ctx, bugX - 1, netY, 5, 1, "#ffe082", scale);
      px(ctx, bugX - 1, netY + 1, 1, 2, "#ffe082", scale);
      px(ctx, bugX + 3, netY + 1, 1, 2, "#ffe082", scale);
      break;
    }

    case "error": {
      const ex = bx + 5;
      const ey = by - 5.2 + 0.45 * Math.sin(2 * ph) - slideY * 0.5;
      px(ctx, ex, ey, 1, 3, "#f28b82", scale);
      px(ctx, ex, ey + 4, 1, 1, "#f28b82", scale);
      if (staticMode) {
        ctx.save();
        ctx.globalAlpha = alpha * Math.sin(Math.PI * u);
        px(ctx, bx + 10, by + 1 + u * 3.5, 1, 2, "#7fd4eb", scale);
        ctx.restore();
      }
      break;
    }

    case "git_commit": {
      // Git 分支树 + 发光数据包沿分支平滑升空并淡出，首尾无限无缝闭环
      const gx = BASE_X + 11 + slideX;
      const gy = BASE_Y;
      px(ctx, gx + 1, gy, 1, 8, "#6a6485", scale);
      px(ctx, gx + 3, gy + 2, 1, 4, "#c792ea", scale);
      px(ctx, gx + 2, gy + 2, 1, 1, "#c792ea", scale);
      px(ctx, gx, gy + 6, 3, 2, "#8ad69a", scale);
      px(ctx, gx + 2, gy + 3, 3, 2, "#c792ea", scale);
      const topGlow = bell(u, 0.45, 0.85);
      px(ctx, gx, gy - 1, 3, 2, topGlow > 0.4 ? "#ffe082" : "#b8a9dc", scale);
      // 发光提交脉冲从底部沿分支上升并推送升空
      ctx.save();
      ctx.globalAlpha = alpha * Math.sin(Math.PI * u);
      const pushY = gy + 6 - u * 10.5;
      px(ctx, gx + 1, pushY, 1, 2, "#7fd4eb", scale);
      ctx.restore();
      break;
    }

    case "pet": {
      if (staticMode) {
        for (let i = 0; i < 2; i++) {
          const hu = normU(u + i * 0.5);
          ctx.save();
          ctx.globalAlpha = alpha * Math.sin(Math.PI * hu);
          drawHeart(ctx, bx + (i === 0 ? 1 : 8), by - 2.5 - hu * 4.2, scale, i === 0 ? "#f48fb1" : "#ff80ab");
          ctx.restore();
        }
      }
      break;
    }

    case "sleep": {
      if (staticMode) {
        for (let i = 0; i < 2; i++) {
          const zu = normU(u + i * 0.5);
          ctx.save();
          ctx.globalAlpha = alpha * Math.sin(Math.PI * zu);
          const zx = bx + 9.5 + zu * 3.5;
          const zy = by - 1 - zu * 4.5;
          px(ctx, zx, zy, 3, 1, "#9a94b8", scale);
          px(ctx, zx + 1, zy + 1, 1, 1, "#9a94b8", scale);
          px(ctx, zx, zy + 2, 3, 1, "#9a94b8", scale);
          ctx.restore();
        }
      }
      break;
    }
  }
  ctx.restore();
}
