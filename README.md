# 丝带蝴蝶结设计器

轻量级网页版丝带蝴蝶结造型设计与配色预览工具，用于实物制作前的造型设计。
选择不同形状的蝴蝶结主体、垂带和中心饰品，多图层叠加，调整尺寸、颜色、角度和位置，实时预览完整蝴蝶结。

- 纯前端：React + TypeScript + Vite，SVG 渲染，LocalStorage 本地保存
- 无后端、无登录；部署到 Vercel 后手机浏览器打开即可使用
- 支持 PWA（添加到主屏幕、离线打开）和分享链接（设计参数编码在 URL 中）

## 功能

| 模块 | 功能 |
| --- | --- |
| 素材库 | 蝴蝶结主体 6 种、垂带 5 种、中心饰品 6 种；点击即添加为新图层并自动对齐到蝴蝶结中心 |
| 图层 | 添加 / 删除 / 复制、上移 / 下移 / 置顶 / 置底、显示 / 隐藏；点击画布部件直接选中图层，选中后可拖动 |
| 属性 | 形状、颜色、宽度、高度、旋转角度、水平 / 垂直位置、水平 / 垂直翻转、锁定宽高比 |
| 配色 | 24 色预设色卡、自定义颜色选择器和十六进制输入、批量换色、画布背景（含透明） |
| 设计管理 | 新建（模板 / 空白）、撤销 / 重做、自动保存、「我的设计」多方案保存、另存为副本 / 复制已有设计 |
| 导出 | PNG（800 / 1600 / 2400px，可透明背景）、SVG、JSON；导入 JSON 恢复设计；手机上可通过系统分享保存图片 |
| 分享 | 生成分享链接，其他设备打开即恢复设计 |

桌面端快捷键：`Ctrl/⌘+Z` 撤销、`Ctrl/⌘+Shift+Z` 或 `Ctrl+Y` 重做、`Delete` 删除图层、`Ctrl/⌘+D` 复制图层、方向键微调位置（`Shift` 加速）、`Esc` 取消选择。所有核心功能都可以通过触屏按钮完成，不依赖键盘和鼠标悬停。

## 运行

需要 Node.js 20 或更高版本。

```bash
npm install        # 安装依赖
npm run dev        # 开发模式，默认 http://localhost:5173（同一局域网手机可用终端显示的 Network 地址访问）
npm test           # 运行单元测试
npm run build      # 类型检查 + 生产构建，输出到 dist/
npm run preview    # 本地预览生产构建（Service Worker 只在生产构建中注册）
npm run icons      # 重新生成 PWA 图标（public/icons/）
```

## 目录结构

```
├── index.html                 入口 HTML（PWA meta、manifest）
├── public/
│   ├── manifest.webmanifest   PWA 清单
│   ├── sw.js                  Service Worker（离线缓存）
│   ├── favicon.svg
│   └── icons/                 PWA / iOS 图标（由 scripts/generate-icons.mjs 生成）
├── scripts/generate-icons.mjs 无依赖的图标生成脚本
├── src/
│   ├── shapes/                素材定义（与渲染逻辑分离）
│   │   ├── types.ts           素材数据结构与坐标规范
│   │   ├── pathUtils.ts       左右对称镜像工具
│   │   ├── bodies.ts          蝴蝶结主体
│   │   ├── tails.ts           垂带
│   │   ├── centers.ts         中心饰品
│   │   └── index.ts           素材注册表、分类
│   ├── model/                 数据模型
│   │   ├── types.ts           Layer / Design 类型
│   │   ├── factory.ts         新建图层、设计、复制设计
│   │   ├── validate.ts        导入 / 读取数据的校验与规范化
│   │   ├── limits.ts          画布坐标与参数范围
│   │   ├── color.ts           颜色工具、预设色卡
│   │   └── id.ts
│   ├── state/                 图层管理
│   │   ├── layerOps.ts        纯函数图层操作
│   │   └── editorReducer.ts   编辑器状态、撤销 / 重做历史
│   ├── render/                SVG 渲染
│   │   ├── geometry.ts        图层变换与渲染数据（画布和导出共用）
│   │   ├── BowCanvas.tsx      实时预览画布（点选、拖动）
│   │   ├── svgString.ts       导出 SVG 文本
│   │   ├── exportPng.ts       SVG → PNG
│   │   ├── ShapeThumb.tsx / DesignThumb.tsx  缩略图
│   ├── storage/               数据保存
│   │   ├── localStore.ts      自动保存、「我的设计」列表
│   │   ├── fileIO.ts          文件下载、JSON 导入导出
│   │   └── shareLink.ts       分享链接编码 / 解码
│   ├── hooks/                 useEditor（状态 + 自动保存 + 分享链接加载）等
│   ├── components/            UI 组件（素材库、图层列表、属性、配色、弹窗等）
│   ├── App.tsx                布局（桌面三栏 / 手机上下布局）
│   └── styles.css
├── tests/                     Vitest 单元测试
└── vercel.json                Vercel 部署配置
```

## 坐标规范与添加新素材

**画布坐标**：画布为 400×400 单位，原点 `(0,0)` 是蝴蝶结中心（可视区域略微下移，以便容纳垂带）。图层的 `x / y` 表示素材**锚点**在画布中的位置，默认为 `(0,0)`，因此所有素材默认都对齐到蝴蝶结中心；旋转和翻转都以锚点为参考点。

**素材坐标**：每个素材在自己的局部坐标盒 `(0,0)–(width,height)` 内绘制，并声明锚点：

- 蝴蝶结主体：坐标盒 200×120，锚点 `(100,60)`（中心）
- 垂带：坐标盒 120×160，锚点 `(60,4)`（顶部中央，从中心向下垂落）
- 中心饰品：锚点为形状中心

**添加素材只需修改 `src/shapes/` 下对应的分类文件**，在数组中追加一个对象：

```ts
// src/shapes/bodies.ts
{
  id: 'body-heart-loop',          // 唯一 id（保存在设计数据中，发布后不要修改）
  category: 'body',               // body | tail | center
  name: '心形翼',                  // 界面显示名称
  width: W, height: H,            // 局部坐标盒
  anchor,                         // 连接锚点
  defaultSize: { width: 260, height: 156 },   // 新建图层时的默认尺寸（画布单位）
  paths: symmetric(W, {
    base: ['M100,60 C80,20 20,10 10,40 C4,70 60,90 100,60 Z'], // 左半边，自动镜像出右半边
    detail: ['M96,60 C70,52 40,46 28,50'],                      // 可选：褶皱线（只描边）
  }),
},
```

- `base` 路径用图层颜色填充；`detail` 路径是褶皱 / 装饰线，只描边，颜色自动加深。
- `symmetric()` 只接受绝对坐标命令 `M L C Q S T H V Z`。非对称形状（如中心饰品）可以直接写 `paths: [{ role: 'base', d: '...' }]`，此时可以使用 `A` 弧线等任意命令。
- 素材会自动出现在素材库和属性面板中，无需修改 UI 或渲染代码。
- 运行 `npm test` 会检查 id 唯一、每类至少 5 种、锚点和路径坐标在坐标盒内。

## 数据保存说明

- 当前设计实时自动保存在浏览器 LocalStorage 中，刷新或关闭页面后仍会保留。
- 「我的设计」可保存多个方案，也保存在当前浏览器中；不同浏览器 / 设备之间不共享。跨设备请使用分享链接或 JSON 文件。
- 打开分享链接时，如果本机已有设计，原设计会先存入「我的设计」，再载入分享的设计。
- 分享链接的参数位于 `#` 之后，不会发送到服务器。

## 部署到 Vercel

项目已包含 `vercel.json`，Vercel 会自动识别为 Vite 项目（构建命令 `npm run build`，输出目录 `dist`）。

1. 把项目推送到 GitHub 仓库（`node_modules`、`dist` 已在 `.gitignore` 中排除）。
2. 登录 <https://vercel.com>（可直接用 GitHub 账号登录），点击 **Add New… → Project**，选择该仓库并 **Import**。
3. Framework Preset 会自动识别为 **Vite**，其余设置保持默认，点击 **Deploy**。
4. 部署完成后会得到固定的 HTTPS 地址，例如 `https://<项目名>.vercel.app`。如需更短的名字，可在项目 **Settings → Domains** 中修改 `*.vercel.app` 子域名或绑定自己的域名。
5. 之后每次推送到主分支，Vercel 都会自动重新部署，地址不变。

也可以不用 GitHub，直接使用 Vercel CLI：`npm i -g vercel`，然后在项目目录执行 `vercel` 并按提示操作，执行 `vercel --prod` 发布正式版本。

### 手机添加到主屏幕

- **iPhone（Safari）**：打开网址 → 分享按钮 → 「添加到主屏幕」。
- **Android（Chrome）**：打开网址 → 右上角菜单 → 「添加到主屏幕」或「安装应用」。

添加后从主屏幕打开即为全屏应用，离线时也能打开已缓存的版本。
