# 把日子折成一座岛

Three.js + papercraft 构建的可交互纸艺自然场景。无账号、后台或外部图片服务。

**在线体验**：<https://yanxin07.github.io/a-little-paper-island/>（GitHub Pages 免费托管，打开即用，无需安装）

一座由纸片折成的小岛：14 棵交叉纸片树、层叠草坡、溪流、野花、岩石，共 141 组弹起纸艺构件，全部程序生成。
点一下季节按钮，同一座岛会换成春、夏、秋、冬四种风貌；再点「此刻的光」，清晨或夕阳。
没有建筑，没有预制风景图，也没有任何外部图片资源——所有纹理都是运行时画出来的。

| 春 · 溪边初醒 | 夏 · 绿荫渐深 |
|---|---|
| ![春](docs/season-spring.jpg) | ![夏](docs/season-summer.jpg) |
| **秋 · 落叶沿溪** | **冬 · 薄雪留白** |
| ![秋](docs/season-autumn.jpg) | ![冬](docs/season-winter.jpg) |

## 本地启动

在本目录运行：

```powershell
npm install
npm start
```

浏览器打开 http://127.0.0.1:4173 。不能直接双击 index.html，因为 ES Modules 需要 HTTP 服务。
运行时不依赖 `node_modules`（three.js 已收录在 `vendor/three/`），`npm install` 只为验收脚本准备 Playwright。

## 操作

- 拖动旋转，滚轮缩放；触屏支持单指旋转、双指缩放。
- 春 / 夏 / 秋 / 冬：同一座岛的四种风貌（嫩叶 / 绿荫 / 落叶 / 薄雪）。
- 清晨 / 夕阳切换灯光，与季节独立。
- 点击草坡或「吹一阵风」让植物轻摇；点击溪流泛起涟漪（冬季薄冰区不产生水波）。
- 「重置视角」恢复默认镜头，保留当前季节和时段。
- 「收藏这一刻」下载当前季节、当前光线、当前视角的 PNG（文件名形如 `纸间-夏-清晨.png`，不含界面文字）。
- 聚焦画布后可用方向键旋转、加减号缩放；尊重系统减少动态效果设置。

## 文件

- `src/scene.js`：场景、原创植物轮廓和纹理、动画、交互，开头包含纸艺视觉规范。
- `src/seasons/config.js`：四季颜色、植物数量、天气和光线参数。
- `src/harness.js`：papercraft 原始运行框架，保持原样。
- `vendor/lib/`：papercraft 运行库，许可证见 `vendor/LICENSE-papercraft`。
- `vendor/three/`：Three.js 0.187.0 构建产物（`three.module.js` + `three.core.js`），使项目可静态托管，许可证见 `vendor/three/LICENSE-three`。
- `style.css` / `index.html`：中文界面与响应式布局。
- `server.mjs`：仅监听 127.0.0.1 的静态预览服务。
- `verify.mjs`：使用本机 Chrome 的浏览器验收脚本，运行 `npm test`。
- `tools/final.mjs`：生成四季同机位成品图，输出到 `frames/`。
- `docs/`：本 README 使用的四季截图。
- `frames/`：验收截图与 `verification.json` 输出目录，由 `npm test` 生成，不随仓库分发。

## 实现与验证说明

14 棵交叉纸片树、层叠草坡、溪流、野花、草叶、岩石、蝴蝶和飘叶，共 141 组弹起纸艺构件。全部程序生成，无建筑或预制风景图。

已在本机 Chrome 实际渲染并测试：页面加载、灯光、旋转、缩放、重置、风、涟漪、四季切换、PNG 下载和 390px 手机布局。运行 `npm test` 后，截图与检查结果输出到 `frames/`（含 `verification.json`）。手机测试为浏览器模拟视口，未声称实体手机性能已验证。

为兼容本机 Windows 图形驱动，场景层在启动后改用标准 PCF 阴影，关闭后期渲染目标的 MSAA 深度解析，并限制像素比到 1.25；未改动上游 harness 与运行库。与技能高质量 PCSS 模式相比，阴影边缘稍硬，但连续渲染稳定。

画面度量工具的全屏结果包含大面积刻意保留的浅色留白与 HTML 界面，因此密度、明暗和焦点指标有警告；以实际桌面、手机和材质截图复核，未将这些警告称为通过。

已部署到 GitHub Pages（main 分支根目录，`legacy` 构建）。线上地址已用真实浏览器验证：页面加载、141 组构件展开、四季切换均正常，零失败请求、零报错。

来源：<https://github.com/xikhar/papercraft>（MIT）、Three.js 0.187.0（MIT）。

## 许可

本项目代码以 MIT 许可发布，见 `LICENSE`。`vendor/lib/` 与 `src/harness.js` 来自 papercraft，版权归原作者所有，许可见 `vendor/LICENSE-papercraft`。
