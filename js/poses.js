// =========================================================
// 5. 全动作首尾无缝闭环姿态 & 道具引擎 (u ∈ [0, 1), f(0) === f(1))
// =========================================================
const TAU = Math.PI * 2;
function normU(u) { return ((u % 1) + 1) % 1; }
function bell(u, start, end) {
  if (u <= start || u >= end) return 0;
  return Math.sin(Math.PI * (u - start) / (end - start));
}

function getActionPose(actionId, uRaw) {
  const u = normU(uRaw);
  const ph = u * TAU;
  const pose = {
    x: BASE_X, y: BASE_Y,
    eyeDx: 0, eyeDy: 0, eyeMode: "normal", blink: false,
    leftArmDy: 0, rightArmDy: 0, hideLegs: false, legStep: 0, blush: false, shadowW: 7,
    loopSquash: 1
  };

  switch (actionId) {
    // 1. 待机：cos 呼吸首尾完全闭合，中段眨眼与轻张望后平滑回中
    case "idle":
      pose.y = BASE_Y - 0.5 * (1 - Math.cos(ph));
      pose.blink = u > 0.54 && u < 0.62;
      pose.eyeDx = Math.sin(ph) * (u > 0.15 && u < 0.45 ? 0.6 : 0);
      pose.leftArmDy = -0.6 * bell(u, 0.25, 0.55);
      pose.shadowW = 7 - 0.8 * (1 - Math.cos(ph)) * 0.5;
      break;

    // 2. 编程：4 倍频正弦敲击，左右手反相交替，首尾精确对齐
    case "coding":
      pose.y = BASE_Y - 0.35 * (1 - Math.cos(4 * ph));
      pose.hideLegs = true;
      pose.leftArmDy = 0.7 * Math.sin(4 * ph);
      pose.rightArmDy = -0.7 * Math.sin(4 * ph);
      pose.eyeDx = 0.45 * (1 - Math.cos(ph));
      pose.shadowW = 9;
      break;

    // 3. 思考：温和左右摇摆，首尾完全重合
    case "thinking":
      pose.x = BASE_X + 0.55 * Math.sin(ph);
      pose.eyeDx = 0.55 * (1 - Math.cos(ph)) * 0.5;
      pose.eyeDy = -0.8;
      pose.rightArmDy = -0.8;
      break;

    // 4. 完成：大跳 + 小弹跳双峰闭环，起止均稳稳落地为 0
    case "done": {
      const bigJump = u < 0.55 ? Math.sin(Math.PI * u / 0.55) * 2.8 : 0;
      const smallHop = u >= 0.55 && u < 0.9 ? Math.sin(Math.PI * (u - 0.55) / 0.35) * 1.1 : 0;
      const lift = bigJump + smallHop;
      pose.y = BASE_Y - lift;
      pose.eyeMode = "happy";
      pose.leftArmDy = -0.9 - lift * 0.12;
      pose.rightArmDy = -0.9 - lift * 0.12;
      pose.blush = true;
      pose.shadowW = Math.max(4.6, 7 - lift * 0.75);
      pose.loopSquash = lift > 0.3 ? 1 + lift * 0.035 : 1 - bell(u, 0.50, 0.60) * 0.08;
      break;
    }

    // 5. 读取文件：眼球随扫视线平滑来回扫视，首尾一致
    case "read_file":
      pose.x = BASE_X - 2;
      pose.eyeDx = 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(2 * ph));
      pose.eyeDy = -0.25 + 0.5 * (0.5 - 0.5 * Math.cos(ph));
      break;

    // 6. 写入文件：随笔尖节奏起伏，换页瞬间优雅回到起笔点
    case "write_file":
      pose.x = BASE_X - 2;
      pose.y = BASE_Y - 0.3 * (1 - Math.cos(4 * ph));
      pose.eyeDx = 0.85;
      pose.rightArmDy = -0.7 * Math.sin(4 * ph);
      break;

    // 7. 编辑文件：专注微动，首尾闭合
    case "edit_file":
      pose.x = BASE_X - 2;
      pose.y = BASE_Y - 0.25 * (1 - Math.cos(2 * ph));
      pose.eyeDx = 0.9;
      pose.rightArmDy = -0.6 * (0.5 - 0.5 * Math.cos(2 * ph));
      break;

    // 8. 新建文件：双手托举随文件悬浮正弦呼吸
    case "create_file":
      pose.y = BASE_Y - 0.45 * (1 - Math.cos(ph));
      pose.eyeDy = -0.9;
      pose.leftArmDy = -1;
      pose.rightArmDy = -1;
      pose.eyeMode = (u > 0.35 && u < 0.75) ? "happy" : "wide";
      break;

    // 9. 删除文件：抛掷前蓄力抬手、丢出后顺滑回位，首尾一致
    case "delete_file":
      pose.x = BASE_X - 3 + 0.4 * bell(u, 0.15, 0.50);
      pose.eyeDx = 0.9;
      pose.rightArmDy = -1.0 * bell(u, 0.10, 0.52);
      break;

    // 10. 运行命令：跟随终端滚屏轻快点头，首尾闭合
    case "run_bash":
      pose.x = BASE_X - 2;
      pose.y = BASE_Y - 0.35 * (1 - Math.cos(4 * ph));
      pose.eyeDx = 0.9;
      pose.rightArmDy = -0.5 * (1 - Math.cos(4 * ph));
      pose.shadowW = 8.5;
      break;

    // 11. 搜索代码：钟摆式正弦左右侦察，首尾都在正中且速度方向一致
    case "grep_search": {
      const dx = 1.55 * Math.sin(ph);
      pose.x = BASE_X + dx;
      pose.eyeDx = Math.sin(ph) * 0.85;
      pose.eyeMode = "wide";
      pose.rightArmDy = -0.9;
      break;
    }

    // 12. 联网检索：轻盈悬浮接收信号波，首尾闭合
    case "web_search":
      pose.y = BASE_Y - 0.45 * (1 - Math.cos(2 * ph));
      pose.eyeDy = -0.9;
      pose.leftArmDy = -1;
      pose.rightArmDy = -1;
      break;

    // 13. 安装依赖：配合双箱子下落节奏接箱缓冲，首尾一致
    case "install_pkg": {
      const catchDip = Math.max(0, Math.sin(2 * ph)) * 0.6;
      pose.y = BASE_Y + catchDip;
      pose.eyeDy = -0.9;
      pose.leftArmDy = -1 + catchDip * 0.5;
      pose.rightArmDy = -1 + catchDip * 0.5;
      pose.shadowW = 8 + catchDip * 0.6;
      pose.loopSquash = 1 - catchDip * 0.08;
      break;
    }

    // 14. 编译构建：规律敲打节拍，首尾无缝
    case "building":
      pose.x = BASE_X - 1;
      pose.y = BASE_Y - 0.25 * (1 - Math.cos(4 * ph));
      pose.eyeDx = 0.85;
      pose.rightArmDy = -0.85 * Math.sin(4 * ph);
      break;

    // 15. 运行测试：匀速晃动烧瓶，首尾一致
    case "testing":
      pose.x = BASE_X - 2;
      pose.eyeDx = 0.9;
      pose.rightArmDy = -0.75 * Math.sin(4 * ph);
      break;

    // 16. 抓虫调试：正弦追击小步快跑，首尾位置与步态完全闭合
    case "debugging":
      pose.x = BASE_X - 1.6 + 0.65 * Math.sin(ph);
      pose.y = BASE_Y - 0.45 * Math.abs(Math.sin(2 * ph));
      pose.eyeDx = 0.95;
      pose.eyeMode = "wide";
      pose.legStep = Math.sin(4 * ph) >= 0 ? -1 : 1;
      pose.rightArmDy = -0.9;
      break;

    // 17. 报错卡壳：6 倍频正弦高频颤抖（整数周期，首尾归零）
    case "error":
      pose.x = BASE_X + 0.45 * Math.sin(6 * ph);
      pose.y = BASE_Y + 0.65;
      pose.eyeMode = "dizzy";
      pose.leftArmDy = 0.9;
      pose.rightArmDy = 0.9;
      break;

    // 18. Git 提交：开心注视节点合并升空，首尾闭合
    case "git_commit":
      pose.x = BASE_X - 2;
      pose.y = BASE_Y - 0.35 * (1 - Math.cos(2 * ph));
      pose.eyeMode = "happy";
      pose.eyeDx = 0.9;
      pose.rightArmDy = -0.9;
      break;

    // 19. 摸摸头：双倍舒缓压扁回弹，首尾完全一致
    case "pet": {
      const pWave = 0.5 - 0.5 * Math.cos(2 * ph);
      pose.y = BASE_Y + 0.45 * pWave;
      pose.eyeMode = "happy";
      pose.blush = true;
      pose.leftArmDy = -1;
      pose.rightArmDy = -1;
      pose.shadowW = 7.4 + pWave * 1.1;
      pose.loopSquash = 1 - pWave * 0.1;
      break;
    }

    // 20. 打盹摸鱼：慢速深沉呼吸正弦波，首尾无缝
    case "sleep": {
      const breath = 0.5 - 0.5 * Math.cos(ph);
      pose.y = BASE_Y + 0.55 * breath;
      pose.eyeMode = "sleep";
      pose.leftArmDy = 0.9;
      pose.rightArmDy = 0.9;
      pose.shadowW = 7.6 + breath * 0.8;
      pose.loopSquash = 1 - breath * 0.06;
      break;
    }
  }
  return pose;
}

// 道具层（每个道具的运动、进度与透明度都满足 u=0 与 u=1 严格闭环无缝！）
