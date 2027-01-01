# aimo-CodePet

一只像素风的编程小宠物，带 20 种编程与互动动作。纯 HTML、CSS 和 JavaScript，无依赖、无需构建。

## 运行

下载或克隆仓库后，直接用浏览器打开 `index.html`。也可以启动本地服务器：

```bash
python3 -m http.server 8000
# 访问 http://localhost:8000
```

## 功能

- **三个视图**：交互舞台、原版四态、全部动作
- **模拟开发流**：自动按开发过程轮播动作
- **连招**：读→写→改、思→编→测→完、抓虫→报错→修好、构建→Git→完成
- **自定义**：配色（含彩虹）、过渡时长、节拍速度、舞台背景、新版/旧版画风，刷新后保留
- **音效**：Web Audio 实时合成，默认关闭
- **导出**：当前动作的单帧 PNG 或 8 帧精灵图
- **无障碍**：支持键盘操作；系统开启“减弱动态效果”时，关闭弹跳、粒子、彩虹变色和界面过渡

## 操作

| 操作 | 效果 |
| --- | --- |
| `←` / `→` | 上一个 / 下一个动作 |
| `空格`（焦点不在按钮等控件上时） | 摸摸头 |
| 点击舞台上的宠物 | 摸摸头 |

## 动作列表

| 类别 | 动作 |
| --- | --- |
| 基础 | `idle` `coding` `thinking` `done` |
| 文件 | `read_file` `write_file` `edit_file` `create_file` `delete_file` |
| 终端与检索 | `run_bash` `grep_search` `web_search` `install_pkg` `building` `testing` |
| 调试与 Git | `debugging` `error` `git_commit` |
| 互动 | `pet` `sleep` |

## 目录结构

```
index.html        页面结构
css/style.css     样式
js/actions.js     动作、开发流与连招的数据
js/state.js       应用状态与粒子生成
js/audio.js       音效
js/sprite.js      身体与基础图形绘制
js/poses.js       各动作的姿态
js/props.js       各动作的道具
js/particles.js   粒子效果
js/render.js      舞台与静态画面渲染
js/art-new.js     新版画风
js/ui.js          界面绑定与交互
js/prefs.js       偏好保存与恢复
js/main.js        动画主循环与启动
```

脚本是普通 `<script>`（不是 ES 模块），共享全局作用域，因此可以直接双击打开；`index.html` 里的引入顺序不要随意调整。

## 添加新动作

1. 在 `js/actions.js` 的 `ACTIONS` 中添加条目
2. 在 `js/poses.js` 中定义姿态
3. 按需在 `js/props.js`、`js/particles.js`、`js/audio.js` 中添加道具、粒子和音效

页面里写有动作数量的文字（`index.html`）也要同步更新。
