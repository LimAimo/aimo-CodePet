// =========================================================
// 1. 20 种编程与互动状态定义
// =========================================================
const ACTIONS = [
  { id: "idle", name: "待机", short: "待机", cat: "core", badge: "原版", dot: "#d1c1f7",
    cmd: "> aimo-pet --state idle", log: "[idle] 正在安静待机，随时准备响应你的指令", speech: "准备就绪，今天打算写点什么？" },
  { id: "coding", name: "编程", short: "编程", cat: "core", badge: "原版", dot: "#d1c1f7",
    cmd: "> aimo-pet --coding src/main.ts", log: "[coding] 噼里啪啦疯狂输出代码中...", speech: "灵感来了，键盘都要敲冒烟啦！" },
  { id: "thinking", name: "思考", short: "思考", cat: "core", badge: "原版", dot: "#d1c1f7",
    cmd: "> aimo-pet --think architecture", log: "[thinking] 正在推演边界条件与最优方案...", speech: "唔……让我仔细想想这里怎么写更优雅。" },
  { id: "done", name: "完成", short: "完成", cat: "core", badge: "原版", dot: "#8ad69a",
    cmd: "> aimo-pet --status success", log: "[done] 所有任务已顺利完成", speech: "搞定啦！零报错一次过~" },
  { id: "read_file", name: "读取文件", short: "读取", cat: "file", badge: "文件", dot: "#7fd4eb",
    cmd: "> read_file ./src/pet/engine.ts (1-240)", log: "[fs:read] 正在逐行扫描上下文与类型定义...", speech: "我先仔细读一遍源码，别漏掉细节。" },
  { id: "write_file", name: "写入文件", short: "写入", cat: "file", badge: "文件", dot: "#8ad69a",
    cmd: "> write_file ./src/pet/sprites.ts", log: "[fs:write] 正在逐行写入新代码并格式化...", speech: "沙沙沙……把新模块一行行写进去！" },
  { id: "edit_file", name: "编辑文件", short: "编辑", cat: "file", badge: "文件", dot: "#f5c37a",
    cmd: "> apply_diff ./src/ui/stage.ts (+18 -6)", log: "[fs:edit] 替换旧逻辑块并应用精准补丁...", speech: "红的删掉，绿的补上，精准微创手术~" },
  { id: "create_file", name: "新建文件", short: "新建", cat: "file", badge: "文件", dot: "#a7e8bd",
    cmd: "> touch ./src/components/Mascot.tsx", log: "[fs:create] 创建全新文件并初始化模板", speech: "叮！诞生了一个崭新的文件~" },
  { id: "delete_file", name: "删除文件", short: "删除", cat: "file", badge: "文件", dot: "#f28b82",
    cmd: "> rm ./legacy/old_demo.tmp", log: "[fs:delete] 清理过期临时文件与废弃代码", speech: "把没用的旧文件揉成一团丢进垃圾桶！" },
  { id: "run_bash", name: "运行命令", short: "命令", cat: "dev", badge: "终端", dot: "#8ad69a",
    cmd: "> bash -c \"npm run dev -- --port 5173\"", log: "[shell] 正在执行终端命令并监听标准输出...", speech: "终端跑起来了，日志刷刷刷地滚！" },
  { id: "grep_search", name: "搜索代码", short: "搜索", cat: "dev", badge: "检索", dot: "#7fd4eb",
    cmd: "> grep -rn \"renderSprite\" ./src", log: "[search] 正在全仓库定位函数引用与符号...", speech: "拿着放大镜找找那个函数藏在哪儿了…" },
  { id: "web_search", name: "联网检索", short: "联网", cat: "dev", badge: "网络", dot: "#8ebeff",
    cmd: "> fetch https://docs.example.dev/api", log: "[net] 正在检索最新文档与版本说明...", speech: "发射信号！去网上查一下最新官方文档~" },
  { id: "install_pkg", name: "安装依赖", short: "依赖", cat: "dev", badge: "依赖", dot: "#f5c37a",
    cmd: "> pnpm install (42 packages)", log: "[pkg] 正在解包并校验依赖树完整性...", speech: "接住！好多依赖小箱子从天而降！" },
  { id: "building", name: "编译构建", short: "构建", cat: "dev", badge: "构建", dot: "#f4b87e",
    cmd: "> vite build --mode production", log: "[build] 正在打包压缩资源并生成产物...", speech: "戴好安全帽，叮叮当当开始打包构建！" },
  { id: "testing", name: "运行测试", short: "测试", cat: "debug", badge: "测试", dot: "#7fd4eb",
    cmd: "> vitest run --reporter=verbose", log: "[test] 正在运行单元测试用例 (12/12 PASS)", speech: "摇一摇测试烧瓶，祈祷全部绿灯通过！" },
  { id: "debugging", name: "抓虫调试", short: "抓虫", cat: "debug", badge: "调试", dot: "#ff8a80",
    cmd: "> debug --breakpoint line:108", log: "[debug] 发现可疑状态异常，正在围堵 Bug...", speech: "别跑！一只野生红色小 Bug 被我盯上了！" },
  { id: "error", name: "报错卡壳", short: "报错", cat: "debug", badge: "异常", dot: "#f28b82",
    cmd: "> Exit code 1: TypeError: undefined", log: "[error] 运行遇到异常，需要检查堆栈信息", speech: "呜哇！冒红字报错了，先别慌让我看看！" },
  { id: "git_commit", name: "Git 提交", short: "Git", cat: "debug", badge: "Git", dot: "#d1c1f7",
    cmd: "> git commit -m \"feat: 离屏整块缓冲\" && git push", log: "[git] 分支节点已合并并推送到远程仓库", speech: "打包提交，分支合并，小火箭推送起飞！" },
  { id: "pet", name: "摸摸头", short: "摸头", cat: "fun", badge: "互动", dot: "#f1b7ce",
    cmd: "> aimo-pet --interact pat", log: "[mood] 好感度 +10，干劲满满！", speech: "嘿嘿被摸头了，写代码更有动力啦" },
  { id: "sleep", name: "打盹摸鱼", short: "打盹", cat: "fun", badge: "休息", dot: "#9e98b8",
    cmd: "> aimo-pet --sleep zzz", log: "[sleep] 暂时没有新任务，先眯一会儿...", speech: "Zzz… 梦里也在重构没有 Bug 的世界…" }
];

const WORKFLOW_SEQUENCE = [
  "read_file", "thinking", "grep_search", "create_file",
  "write_file", "edit_file", "install_pkg", "run_bash",
  "building", "testing", "debugging", "coding",
  "git_commit", "done"
];

const COMBOS = {
  file: ["read_file", "write_file", "edit_file", "done"],
  dev: ["thinking", "coding", "testing", "done"],
  bug: ["debugging", "error", "edit_file", "done"],
  ship: ["building", "git_commit", "done", "idle"]
};

const DOC_ACTIONS = new Set(["read_file", "write_file", "edit_file"]);
