# DeerLu Video Workflow（横屏知识综艺 MG 视频端到端工作流）

一套面向 AI Coding Agent 与创作者的 **1920×1080 横屏知识综艺 MG 视频端到端制作工作流**。  
基于 **Remotion + ElevenLabs（含字/词级时间戳）+ 新波普 × 新粗野主义动效库 + 自动化抽帧质检**，将视频制作收敛为**可断点续传的 6 阶段状态机**，并在关键节点设置人工确认闸门，兼顾自动化效率与成片品质。

---

## 核心特性

- **6 阶段可断点续传状态机**：每个项目通过 `projects/<slug>/pipeline.json` 追踪进度，支持随时中断与跨会话恢复。
- **4 个人工确认闸门**：在大纲与分镜定稿、人工素材补齐、抽帧 QA 与草稿审片、动效资产沉淀 4 个关键点停顿确认，避免 AI 盲跑返工。
- **双舞台视觉体系（`deerlu-video-style`）**：
  - **Studio 浅色综艺演播厅**（暖奶油波点底 `#FFF7E6` + `3.5px` 粗黑描边 + 硬边投影 + 高饱和撞色卡片），适合讲解、观点、对比与流程拆解。
  - **Arena 深色剧场**（深靛青 `#0F1120` + 顶部四色综艺彩条），适合软件界面、作品画面与深色截图展映。
- **52 个可复用动效组件库（`src/motion/`）**：涵盖背景、特效、数据可视化、焦点标注、设备框、综艺花字字幕与转场；提供约 1.5k tokens 的 `manifest.json` 轻量索引，并附带可离线打开的 `docs/motion-visualizer.html` 交互式预览页与四端一致性校验脚本。
- **精准音画同步配音（`elevenlabs-tts`）**：零第三方 npm 依赖的 Node 脚本，调用 ElevenLabs `/with-timestamps` 接口生成逐分镜音频、字符/词级时间戳、整片合并音轨与 Remotion `timeline.json`；内置 SHA-256 文本哈希缓存、单句 `--only` 局部重生成与 FFmpeg `atempo` 不改音高倍速。
- **轻量综艺 SFX + 无 BGM 交付**：内置 13 个开箱即用的高频综艺音效（`public/shared-sfx/`），默认输出**干净无 BGM 成片**，方便在剪映或发布端自由配乐；严格执行 `草稿/` 与 `成品/` 目录隔离。

---

## 流程总览与人工闸门

```mermaid
flowchart LR
    S0["阶段 0\n环境预检与自动补齐"] --> S1["阶段 1\n建项与材料消化"]
    S1 --> S2["阶段 2\n大纲与视听分镜\n(闸门 1)"]
    S2 --> S3["阶段 3\n素材清单与入库\n(闸门 2)"]
    S3 --> S4["阶段 4\nElevenLabs 配音\n& 时间戳对齐"]
    S4 --> S5["阶段 5\nRemotion MG 合成\n& 抽帧 QA (闸门 3)"]
    S5 --> S55["阶段 5.5\n动效复盘与沉淀\n(闸门 4)"]
    S55 --> S6["阶段 6\n标题简介与双封面"]
```

| 阶段 | 核心产出 | 人工确认闸门 |
| :--- | :--- | :--- |
| **阶段 0：环境预检与自动补齐** | 运行 `check_env.mjs` 校验环境，缺失项由 Agent 自动安装 | 仅在需系统授权或填写 API Key 时提示 |
| **阶段 1：建项与材料消化** | `projects/<slug>/pipeline.json`、`01-brief.md` | — |
| **阶段 2：文案大纲 → 定稿与分镜** | `02-script.md`（结构大纲 + 视听分镜双栏表） | **闸门 1**：确认大纲 → 确认口播稿与分镜 |
| **阶段 3：素材清单与采集入库** | `03-assets.md`、`03-assets-manifest.json`、`public/<slug>/assets/` | **闸门 2**：补齐 `[人工提供]` 的录屏/私有素材 |
| **阶段 4：ElevenLabs 配音与对齐** | `04-audio/narration.json`、`narration-full.mp3`、`timeline.json` | 可选：试听后用 `--only` 局部校正读音 |
| **阶段 5：Remotion MG 合成与质检** | `src/<slug>/`、`草稿/qa-v1/contact-sheet.jpg`、`成品/<标题>_无BGM成片.mp4` | **闸门 3**：审阅 QA 抽帧拼图与草稿视频 |
| **阶段 5.5：动效资产复盘与沉淀** | 通用动效沉淀至 `src/motion/` 并同步索引与预览页 | **闸门 4**：确认新增通用组件是否入库 |
| **阶段 6：发布包装与封面收尾** | `06-publish.md`（标题 ≤ 20 字、简介 ≤ 300 字）+ 3:4 / 4:3 双封面 | — |

---

## 仓库目录结构

```text
deerlu-video-workflow-opensource/
├── .agents/skills/                     # 工作流核心 Agent Skills（可被主流 AI IDE 自动发现）
│   ├── deerlu-video-workflow/          # 主状态机编排 Skill + 阶段规范 + 3 个自动化脚本
│   │   ├── SKILL.md
│   │   ├── references/                 # 阶段 2 / 3 / 5 详细规范文档
│   │   └── scripts/                    # check_env.mjs / init_project.mjs / stage_assets.mjs / qa_contact_sheet.mjs
│   ├── deerlu-video-style/             # 新波普 × 新粗野主义双舞台视觉与字幕规范
│   ├── elevenlabs-tts/                 # ElevenLabs 配音、时间戳与合并音轨 Skill + 脚本
│   ├── video-project-folders/          # 项目目录隔离规范（草稿/ 与 成品/ 严格分离）
│   └── deerlu-cover/                   # 纯排版暖白纸纹封面规范（3:4 与 4:3）
├── src/
│   ├── index.tsx                       # Remotion 根入口（默认注册 MotionCatalog）
│   ├── AGENTS.md                       # 动效库复用与四端同步规则
│   └── motion/                         # 公共动效库（52 个组件 + 4 个 Hooks + 3 套主题）
│       ├── manifest.json               # 轻量索引（~1.5k tokens，供 AI 快速检索）
│       ├── index.ts                    # 统一桶导出
│       ├── MotionCatalog.tsx           # Remotion Studio 内置预览合成
│       └── *.tsx / *.ts                # backgrounds / data / devices / effects / focus / primitives / text / hooks / theme
├── public/
│   └── shared-sfx/                     # 13 个内置综艺动效 WAV + 使用音量说明 README.md
├── docs/
│   ├── deerlu-video-style.md           # 完整色板 Hex、投影与动效参数文档
│   └── motion-visualizer.html          # 离线交互式动效库预览页（直接双击浏览器打开）
├── scripts/
│   └── check-motion-sync.mjs           # 校验 src/motion、manifest、README、visualizer 四端同步
├── projects/                           # 视频项目工作区（运行 init_project.mjs 后自动创建子目录）
├── .env.example                        # 环境变量模板（ElevenLabs API 配置）
├── package.json
└── tsconfig.json
```

---

## 一、前提条件（Prerequisites）

> **懒人省心模式（支持 Agent 自动补齐）**：  
> 本工作流已内置 **阶段 0 环境预检脚本（`check_env.mjs`）**。只要你本机安装了 **Node.js ≥ 18** 并在支持 Agent Skills 的 AI IDE 中调用本工作流，Agent 会**自动检测** Remotion 依赖、Headless Chrome 浏览器、FFmpeg/FFprobe 与 `.env` 配置，并自动帮你执行缺失项的下载安装（仅在需要填写 ElevenLabs API Key 或系统包管理器授权时提醒你）。

如果你希望提前了解或手动配好全部环境，清单分为「系统级环境」和「项目级依赖（含 Remotion）」两类：

### 1. Node.js（系统级，必需）

- **版本要求**：`Node.js >= 18.0.0`（推荐 **Node.js 20 LTS / 22 LTS / 24+**；脚本依赖原生 `fetch` 与 ESM 模块）。
- **安装方式**：前往 [nodejs.org](https://nodejs.org/) 下载安装，或使用 `nvm` / `fnm`。
- **验证命令**：
  ```bash
  node -v
  npm -v
  ```

### 2. Remotion 与无头浏览器内核（项目级依赖，必需，随 `npm install` 自动安装）

- **不需要单独去官网下载桌面客户端**：Remotion 本身是声明在 [`package.json`](./package.json) 中的 npm 依赖包（包含 `remotion`、`@remotion/cli`、`@remotion/bundler`、`@remotion/renderer`、`@remotion/player`、`@remotion/transitions`）。
- **无头浏览器（Chrome Headless Shell）**：Remotion 渲染 MP4 和生成 QA 抽帧图依赖内置的无头 Chromium，首次渲染时会自动下载（约 100–200 MB），也可以通过 `npm run setup:browser`（即 `npx remotion browser ensure`）提前一键下载；调用 Skill 时阶段 0 会自动帮你处理。

### 3. FFmpeg 与 FFprobe（系统级，必需，支持 Agent 自动安装）

本工作流有 **3 个核心脚本强依赖系统 `PATH` 中的 `ffmpeg` 和 `ffprobe`**：
- `stage_assets.mjs`：调用 `ffprobe` 自动读取图片/视频素材的真实宽高与时长，防止 Remotion 画面拉伸。
- `tts_elevenlabs.mjs`：调用 `ffprobe` 测算每段配音精确时长，调用 `ffmpeg` 按 `pauseAfterMs` 拼接整片人声音轨及执行 `--speed` 不改音高倍速。
- `qa_contact_sheet.mjs`：调用 `ffmpeg` 将关键帧截图拼接成质检拼图 `contact-sheet.jpg`。

**安装方式**：
- **Windows（推荐 winget）**：
  ```powershell
  winget install Gyan.FFmpeg
  ```
  安装完成后**重启终端**使其生效。
- **macOS（Homebrew）**：
  ```bash
  brew install ffmpeg
  ```
- **Ubuntu / Debian**：
  ```bash
  sudo apt update && sudo apt install -y ffmpeg
  ```

**验证命令**（两条均需正常输出版本号）：
```bash
ffmpeg -version
ffprobe -version
```

### 4. 支持 Agent Skills 的 AI 编程工具（推荐）

本仓库将工作流封装在 `.agents/skills/` 下，遵循通用的 `SKILL.md` 规范，可直接用于：
- **Google Antigravity** / **Claude Code** / **OpenAI Codex** / **Cursor** / **Windsurf** 等支持加载项目内 `.agents/skills/`（或手动引用 `SKILL.md`）的 AI 编程助手。
- 如果你仅使用命令行手动运行，所有自动化脚本（`init_project.mjs`、`stage_assets.mjs`、`tts_elevenlabs.mjs`、`qa_contact_sheet.mjs`、`check-motion-sync.mjs`）也均可独立执行。

### 5. 系统字体（推荐）

视觉规范优先使用以下无衬线粗体与等宽字体：
- **中文字体**：`HarmonyOS Sans SC`、`MiSans`、`PingFang SC`（macOS 内置）、`Microsoft YaHei UI`（Windows 内置）。
- **等宽字体**：`Cascadia Code`、`JetBrains Mono`、`Consolas`。
- **Linux 无头环境注意**：若在 Linux 服务器上渲染中文视频，请务必安装中文字体包（否则渲染会出现方块乱码）：
  ```bash
  sudo apt install -y fonts-noto-cjk
  ```

---

## 二、安装与环境自检

### 1. 一键环境预检（推荐先跑）

在仓库根目录运行预检脚本，查看当前缺失项及对应修复命令（也可以直接让 AI Agent 在阶段 0 自动运行并补齐）：

```bash
node .agents/skills/deerlu-video-workflow/scripts/check_env.mjs
```

### 2. 手动安装 Remotion 及项目依赖（若未让 Agent 自动安装）

进入仓库根目录并安装 `package.json` 中的 Remotion / React / TypeScript 依赖，并提前下载 Remotion 渲染用的无头浏览器：

```bash
cd deerlu-video-workflow-opensource
npm install
npm run setup:browser
```

### 3. 初始化环境变量文件

复制 `.env.example` 为 `.env`（`.env` 已被 `.gitignore` 忽略，请勿提交到 Git）：

- **macOS / Linux**：
  ```bash
  cp .env.example .env
  ```
- **Windows PowerShell**：
  ```powershell
  Copy-Item .env.example .env
  ```

然后按下一节说明填入你的 ElevenLabs API Key 与 Voice ID。

### 4. 运行本地环境自检（零 API 消耗）

执行以下命令确认环境预检、TypeScript、动效库与 Remotion Studio 均可正常工作：

```bash
# 1. 环境预检（Node / FFmpeg / Remotion / 浏览器 / .env）
npm run check:env

# 2. TypeScript 类型校验
npm run typecheck

# 3. 校验 src/motion/ 四端同步状态
npm run check:motion

# 4. 启动 Remotion Studio，在浏览器中预览内置的 MotionCatalog 合成
npm start
```

此外，你可以直接用浏览器双击打开 [`docs/motion-visualizer.html`](./docs/motion-visualizer.html)，无需启动服务器即可离线交互浏览全部 52 个动效组件、切换 `techTheme` / `paperTheme` / `varietyTheme` 并复制调用代码。

---

## 三、额外 API 与可选工具配置

| 能力 | 对应阶段 | 是否必需 | 说明 |
| :--- | :--- | :--- | :--- |
| **ElevenLabs API** | 阶段 4 | **必需** | 用于生成分镜人声配音及字符/词级时间戳 |
| **浏览器截图工具（`ego-browser` / Playwright）** | 阶段 3 | 可选 | 自动抓取公开网页截图；不配置可手动截图入库 |
| **Freesound / `sound` Skill** | 阶段 5 | 可选 | 仓库已自带 13 个综艺音效，不够用时再扩展 |
| **AI 生图工具（`image_gen` 等）** | 阶段 6 | 可选 | 按 `deerlu-cover` 规范生成 3:4 与 4:3 双封面 |

### 1. 配置 ElevenLabs API（必需）

1. 注册并登录 [ElevenLabs](https://elevenlabs.io/)。
2. 在右上角 **Profile → API Keys** 创建并复制你的 API Key，填入 `.env` 的 `ELEVENLABS_API_KEY`。
3. 在 **Voices** 页面选择或克隆你想要的音色，复制其 **Voice ID**，填入 `.env` 的 `ELEVENLABS_VOICE_ID`。
4. 完整 `.env` 示例：
   ```env
   ELEVENLABS_API_KEY=sk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ELEVENLABS_VOICE_ID=你的_VOICE_ID
   ELEVENLABS_MODEL_ID=eleven_v4
   ELEVENLABS_OUTPUT_FORMAT=mp3_44100_128
   ```
5. **免费验证 API 连通性与账号可用模型**（不消耗任何字符额度）：
   ```bash
   node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs --list-models
   ```
   > **提示**：如果你的账号暂不支持 `eleven_v4`，可在输出列表中选择支持中文的 TTS 模型（例如 `eleven_v3` 或 `eleven_multilingual_v2`），写入 `.env` 的 `ELEVENLABS_MODEL_ID`。

### 2. 网页自动截图（可选，阶段 3）

- 阶段 3 的 `[自动抓取]` 素材支持调用 `ego-browser` 或 Playwright 对公开网页进行干净的 `1920×1080` / `1440×900` 截图。
- 如果未安装浏览器自动化工具，将素材改为 `[人工提供]`，手动截好图放到本地并把路径填入 `projects/<slug>/03-assets.md` 即可，完全不影响后续流程。

### 3. 扩展音效库（可选，阶段 5）

- 仓库内置的 [`public/shared-sfx/`](./public/shared-sfx/README.md) 已覆盖 13 种高频综艺动效（`whoosh`、`whip`、`ding`、`reveal-chime`、`vine-boom`、`switch`、`mouse-click`、`riser`、`countdown-tick`、`countdown-next`、`page-turn`、`record-scratch`、`windows-xp-error`），**零额外配置即可开箱使用**。
- 如需补充特色音效，可将自行下载的 `.wav` / `.mp3` 放入 `public/<slug>/sfx/`，或搭配支持 Freesound API 的音效 Skill 自动检索。

### 4. 双封面生成（可选，阶段 6）

- 仓库已在 `.agents/skills/deerlu-cover/SKILL.md` 内置去个人化的纯排版封面规范（暖白纸纹 + 极粗黑字 + 薄荷绿强调 + 简洁主题图形，无真人出镜）。
- 若你的 AI Agent 环境配有内置生图工具（如 `image_gen` / Gemini Imagen / Flux MCP 等），阶段 6 会自动按规范输出 3:4 与 4:3 两张封面并保存到 `projects/<slug>/成品/covers/`；若无生图工具，可直接使用 Agent 输出的提示词到任意绘图平台生成。

---

## 四、端到端实操教程

### 方式 A：AI Agent 驱动模式（推荐）

在支持 `.agents/skills/` 的 AI IDE（如 Antigravity、Claude Code、Codex、Cursor）中打开本仓库，直接向 Agent 发送指令即可触发 `deerlu-video-workflow` 状态机：

**新建项目示例提示词**：
> 使用 `deerlu-video-workflow` 启动一个新视频项目。  
> 选题：《3 分钟看懂 MCP 协议为什么火了》  
> 参考材料目录：`./my-notes/mcp/`（或直接粘贴文字、网页链接、大纲要点）  
> 请先完成阶段 1 建项和材料消化，并给我阶段 2 的结构大纲确认。

**断点续传示例提示词**：
> 继续推进 `projects/mcp-explained` 视频项目，先读一下 `pipeline.json` 看目前卡在哪个阶段，接着往下做。

Agent 会严格按照 4 个人工确认闸门与你协作：
1. **闸门 1**：先给大纲 → 你修改/确认 → 再写逐字口播稿和分镜双栏表 → 你定稿。
2. **闸门 2**：自动整理素材表、抓取公开截图，并列出需要你补充的录屏/私有图 → 你补齐后自动入库校验。
3. **闸门 3**：写完 Remotion 代码后自动运行类型检查与抽帧拼图 `contact-sheet.jpg`，并渲染草稿 MP4 到 `草稿/` → 你审阅确认后再导出正式成片到 `成品/`。
4. **闸门 4**：视频定稿后，Agent 自动扫描本次新写的通用动效组件，询问你是否沉淀进 `src/motion/` 供下期复用。

---

### 方式 B：逐阶段手动命令与产出详解

如果你想完全掌控每一步细节，以下是 6 个阶段的完整命令参考（以项目 `slug = mcp-intro` 为例）：

#### 阶段 1：建项与材料消化

运行初始化脚本，自动创建项目目录、`pipeline.json` 和各阶段模板文档：

```bash
node .agents/skills/deerlu-video-workflow/scripts/init_project.mjs \
  --slug mcp-intro \
  --title "3分钟看懂MCP协议" \
  --source-dir "./raw-materials" \
  --notes "核心讲清楚 MCP 解决的 N×M 工具对接痛点，以及 3 个真实案例"
```

生成的目录结构：
```text
projects/mcp-intro/
├── pipeline.json       # 状态机进度与规格配置
├── 01-brief.md         # 材料扫描清单与选题提炼
├── 02-script.md        # 大纲 + 视听分镜双栏表模板
├── 03-assets.md        # 7 列素材收集表模板
├── 04-audio/           # 配音输入与输出目录
├── 06-publish.md       # 标题、简介与封面记录
├── 草稿/                # QA 抽帧图、过程渲染草稿
├── 成品/                # 最终交付的无 BGM 成片 MP4
└── scripts/            # 本项目专用辅助脚本（可选）
```

完善 `projects/mcp-intro/01-brief.md` 后，将 `pipeline.json` 的 `stages["1"]` 设为 `"done"`、`currentStage` 设为 `2`。

---

#### 阶段 2：大纲与视听分镜双栏表（`02-script.md`）

1. 先在 `02-script.md` 确定 4 段式大纲（开场 Hook 3–8s → 背景与痛点 → 核心拆解 2–4 回合 → 总结收尾）。
2. 定稿后拆分为 8 列视听分镜表（单句建议 15–45 字，单行字幕控制在 16–18 个汉字以内避免截断）：

| 分镜ID | 舞台(Studio浅/Arena深) | 口播文案(displayText) | 朗读校正(ttsText) | 关键花字词 | 画面与MG动效构思 | 动效SFX建议 | 所需素材ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `s01-hook` | Studio浅 | 为什么今年所有人都在聊 MCP？ | 为什么今年所有人都在聊 M-C-P？ | MCP | 奶油波点底 + 居中大字弹入 + 珊瑚红微倾盖章 | `whip.wav` | - |
| `s02-demo` | Arena深 | 直接看它连上本地工具的真实界面。 | | 真实界面 | 切深色剧场 + 顶部四色条 + `BrowserShowcase` | `switch.wav` | `a01-mcp-ui` |

> **中英混排配音技巧**：`displayText` 保留规范写法用于字幕展示；若英文缩写或术语容易读偏，在 `ttsText` 中改写为 `M-C-P`、`A-P-I`、`十六比九` 等，不影响画面字幕。

---

#### 阶段 3：素材清单与严格入库校验（`03-assets.md`）

1. 按分镜填写 `projects/mcp-intro/03-assets.md`（**必须保留 7 列表头顺序**）：
   ```markdown
   | 素材ID | 对应分镜 | 类型 | 来源/说明 | 采集方式 | 原始路径 | 状态 |
   | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
   | `a01-mcp-ui` | `s02-demo` | 网页截图 | MCP 官方架构图 1920×1080 | `[自动抓取]` | `projects/mcp-intro/草稿/raw-assets/a01.png` | 已收集 |
   | `a02-demo-rec` | `s03-run` | 录屏视频 | 本地客户端操作 10s 录屏 | `[人工提供]` | `projects/mcp-intro/草稿/raw-assets/a02.mp4` | 已收集 |
   ```
2. 执行严格入库脚本（复制素材到 `public/mcp-intro/assets/`，并用 `ffprobe` 自动写入分辨率与时长到 `03-assets-manifest.json`）：
   ```bash
   node .agents/skills/deerlu-video-workflow/scripts/stage_assets.mjs --slug mcp-intro --strict
   ```

---

#### 阶段 4：ElevenLabs 配音与时间戳生成

1. 将分镜文案写入 `projects/mcp-intro/04-audio/narration.json`：
   ```json
   {
     "gapMs": 280,
     "scenes": [
       {
         "id": "s01-hook",
         "displayText": "为什么今年所有人都在聊 MCP？",
         "ttsText": "为什么今年所有人都在聊 M-C-P？",
         "pauseAfterMs": 300
       },
       {
         "id": "s02-demo",
         "displayText": "直接看它连上本地工具的真实界面。",
         "pauseAfterMs": 400
       }
     ]
   }
   ```
2. **先执行免费干跑校验**（检查 JSON 格式、字符总数与缓存命中，不花额度）：
   ```bash
   node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs \
     --input projects/mcp-intro/04-audio/narration.json \
     --out-dir projects/mcp-intro/04-audio \
     --dry-run
   ```
3. **正式生成并自动镜像到 `public/mcp-intro/audio/`**：
   ```bash
   node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs \
     --input projects/mcp-intro/04-audio/narration.json \
     --out-dir projects/mcp-intro/04-audio \
     --public-dir public/mcp-intro/audio
   ```
4. **实用进阶参数**：
   - **快节奏不改音高倍速**（复用本地 1.0x 缓存，零额外 API 费用）：
     ```bash
     node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs \
       --input projects/mcp-intro/04-audio/narration.json \
       --out-dir projects/mcp-intro/04-audio \
       --public-dir public/mcp-intro/audio \
       --speed 1.2
     ```
   - **仅重跑个别读音不满意的分镜**（其余分镜自动命中缓存）：
     ```bash
     node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs \
       --input projects/mcp-intro/04-audio/narration.json \
       --out-dir projects/mcp-intro/04-audio \
       --public-dir public/mcp-intro/audio \
       --only s01-hook \
       --force
     ```

---

#### 阶段 5：Remotion MG 合成、QA 抽帧与交付

1. **优先复用动效库**：先查阅 [`src/motion/manifest.json`](./src/motion/manifest.json)，直接从 `../motion` 导入 `VarietyBackdrop`、`PopCard`、`VarietyStamp`、`ConfettiBurst`、`VarietyTransitionCard`、`PipelineRibbon`、`BrowserShowcase`、`VarietyCaptionBar`、`varietyTheme` 等组件。
2. 在 `src/mcp-intro/` 编写 `1920×1080 @ 30fps` 合成代码，读取 `timeline.json` 与 `03-assets-manifest.json`，通过 `staticFile('mcp-intro/audio/narration-full.mp3')` 挂载人声，通过 `staticFile('shared-sfx/whip.wav')` 等挂载轻量音效（**严禁加入 BGM**），并在 `src/index.tsx` 注册 `<Composition id="McpIntro" ... />`。
3. **类型检查**：
   ```bash
   npm run typecheck
   ```
4. **自动抽帧生成 QA 拼图**（自动按 `timeline.json` 在每个分镜中点抽帧并拼成 `contact-sheet.jpg`）：
   ```bash
   node .agents/skills/deerlu-video-workflow/scripts/qa_contact_sheet.mjs \
     --slug mcp-intro \
     --composition McpIntro
   ```
   打开 `projects/mcp-intro/草稿/qa-v1/contact-sheet.jpg`，检查字幕是否越界、是否与主卡片重叠、画面比例与双舞台配色是否准确。
5. **渲染草稿视频**（写入 `草稿/`）：
   ```bash
   npx remotion render src/index.tsx McpIntro "projects/mcp-intro/草稿/mcp-intro-v1.mp4" --concurrency=4 --crf=18
   ```
6. **导出最终成片**（审片无误后写入 `成品/`）：
   ```bash
   npx remotion render src/index.tsx McpIntro "projects/mcp-intro/成品/3分钟看懂MCP协议_无BGM成片.mp4" --concurrency=4 --crf=18
   ```

---

#### 阶段 5.5：动效资产复盘与沉淀

如果本期在 `src/mcp-intro/` 中新写了具备跨项目复用价值的通用组件：
1. 去业务化（通过 `theme` / `props` / `frame?` 传参，不含具体项目路径或 `<Audio>`），放入对应的 `src/motion/*.tsx`。
2. 同步更新以下 4 处：
   - `src/motion/index.ts`
   - `src/motion/manifest.json`
   - `src/motion/README.md`
   - `docs/motion-visualizer.html`
3. 运行四端同步校验与类型校验：
   ```bash
   npm run typecheck
   npm run check:motion
   ```

---

#### 阶段 6：发布文案与双封面收尾

1. 在 `projects/mcp-intro/06-publish.md` 中输出：
   - 2–3 个候选标题（每条严格 **≤ 20 字**，标注准确字数）
   - 1 版发布简介（严格 **≤ 300 字**，标注准确字数）
2. 按 `.agents/skills/deerlu-cover/SKILL.md` 生成 **3:4 竖版** 与 **4:3 横版** 纯排版封面（暖白纸纹 + 极粗黑字 + 薄荷绿强调 + 简洁主题图形），保存至 `projects/mcp-intro/成品/covers/` 并更新 `pipeline.json`。

---

## 五、常见问题排查（FAQ）

<details>
<summary><b>1. Windows PowerShell 运行 npm / npx 报错：无法加载文件，因为在此系统上禁止运行脚本</b></summary>

这是 Windows 默认 PowerShell 执行策略限制。可使用以下任一方案解决：
- 临时使用 `npm.cmd` / `npx.cmd`（如 `npm.cmd install`、`npx.cmd remotion render ...`）；
- 或在当前用户下放行本地脚本执行策略：
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```
</details>

<details>
<summary><b>2. 运行 stage_assets.mjs / tts_elevenlabs.mjs / qa_contact_sheet.mjs 时提示 ffmpeg / ffprobe 失败或未找到</b></summary>

请先确认命令行中直接输入 `ffmpeg -version` 和 `ffprobe -version` 均有输出。若刚通过 `winget` / `brew` 安装完成，请关闭并重新打开终端（或重启 IDE）以刷新 `PATH` 环境变量。
</details>

<details>
<summary><b>3. ElevenLabs 接口返回 400 / 422（模型不支持）或 404（Voice ID 不存在）</b></summary>

- 请确认 `.env` 中的 `ELEVENLABS_VOICE_ID` 已替换为你自己 ElevenLabs 账号下可用的 Voice ID（公开音色或你本人克隆的音色）。
- 运行 `node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs --list-models` 查看当前账号支持的 `model_id`，并将 `.env` 中的 `ELEVENLABS_MODEL_ID` 修改为列表中标注 `[TTS]` 的模型（如 `eleven_v4`、`eleven_v3` 或 `eleven_multilingual_v2`）。
</details>

<details>
<summary><b>4. 首次运行 Remotion 渲染或抽帧时卡住较久</b></summary>

Remotion 首次执行渲染或 `qa_contact_sheet.mjs` 时会自动下载 Chrome Headless Shell（约 100–200 MB），属于正常现象；下载完成后会缓存到本地，后续渲染将直接复用。
</details>

---

## License

欢迎基于本工作流自由定制你的个人视觉主题、动效库与视频管线。如用于公开发布，请自行遵守 ElevenLabs、Remotion 及所使用字体/素材的各自授权协议。
