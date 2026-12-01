---
name: deerlu-video-workflow
description: >-
  DeerLu 横屏知识综艺 MG 视频端到端工作流。从材料整理、AI 辅助文案与分镜定稿、素材清单表格与自动/人工收集、
  ElevenLabs TTS 含时间戳配音、到 1920x1080 Remotion MG+SFX（无 BGM）视频合成、抽帧质检、以及标题简介与
  deerlu-cover 封面收尾。当用户启动新视频项目、推进视频制作各阶段或恢复既有项目时使用。
---

# DeerLu 视频制作全流程（`deerlu-video-workflow`）

本 Skill 将视频制作收敛为**可断点续传的 6 阶段状态机**（附带启动前「阶段 0 环境预检与自动补齐」）。每次被调用时，**先执行阶段 0 环境预检**，再判断是「新建项目」还是「继续既有项目」：
- 若用户指定了已有项目（或存在对应 `projects/<slug>/pipeline.json`），先读取 `pipeline.json` 确认 `currentStage` 与已完成阶段，直接从当前阶段继续。
- 若为全新选题，从**阶段 1** 开始执行。

## 核心默认规格（已锁定）

- **画面规格**：`1920×1080` 横屏，`30fps`，渲染 `--crf=18`
- **视觉规范**：复用 [deerlu-video-style](../deerlu-video-style/SKILL.md)（Studio 浅色综艺演播厅 × Arena 深色剧场 + MG 信息图主导）
- **配音方案**：复用 [elevenlabs-tts](../elevenlabs-tts/SKILL.md)（从根目录 `.env` 读取 `ELEVENLABS_VOICE_ID` 与 `ELEVENLABS_MODEL_ID`，默认模型 `eleven_v4`）
- **声音原则**：自动装配轻量综艺动效 SFX（优先 [public/shared-sfx/](../../../public/shared-sfx/README.md)，按需调 `sound` Skill 补充），**成片保持无 BGM**
- **工程目录**：严格遵守 [video-project-folders](../video-project-folders/SKILL.md)（`草稿/` 与 `成品/` 严格分离）

---

## 阶段总览与人工闸门

| 阶段 | 核心产出 | 人工确认闸门 |
| :--- | :--- | :--- |
| **阶段 0：环境预检与自动补齐** | 校验 Node / FFmpeg / Remotion / 浏览器 / `.env`，缺失项由 Agent 自动安装 | 若需系统级安装权限或填写 API Key 时提示用户 |
| **阶段 1：建项与材料消化** | `projects/<slug>/pipeline.json`、`01-brief.md` | — |
| **阶段 2：文案大纲 → 定稿与分镜** | `02-script.md`（大纲 + 视听分镜双栏表） | **闸门 1**：确认大纲 → 确认最终口播稿与分镜 |
| **阶段 3：素材清单与采集入库** | `03-assets.md`、`03-assets-manifest.json`、`public/<slug>/assets/` | **闸门 2**：补齐标注为 `[人工提供]` 的素材 |
| **阶段 4：ElevenLabs 配音与对齐** | `04-audio/narration.json`、`narration-full.mp3`、`timeline.json` | 可选：试听后局部 `--only` 重生成校正读音 |
| **阶段 5：Remotion MG 合成与质检** | `src/<slug>/`、`草稿/qa-v1/contact-sheet.jpg`、`成品/<标题>_无BGM成片.mp4` | **闸门 3**：抽帧图 & 草稿视频审阅确认 |
| **阶段 5.5：动效资产复盘与沉淀** | 复用校验与通用动效反哺 `src/motion/` + `manifest.json` + `docs/motion-visualizer.html` | **闸门 4**：确认新动效是否沉淀进 `src/motion/`（默认沉淀） |
| **阶段 6：发布包装与封面收尾** | `06-publish.md`（标题 ≤20 字、简介 ≤300 字）+ `deerlu-cover` 双封面 | — |

---

## 各阶段执行细则

### 阶段 0：环境预检与自动补齐（每次启动必先执行）

在正式建项或继续既有项目前，Agent **必须先运行环境预检脚本**：

```bash
node .agents/skills/deerlu-video-workflow/scripts/check_env.mjs --json
```

根据返回的 `checks` 结果按以下策略自动处理，无需让用户手动排查：

1. **Remotion 与 npm 依赖缺失（`remotion_packages` 为 `missing`）**：
   - Agent 直接在仓库根目录执行 `npm install`（Windows PowerShell 下若遇脚本执行策略限制，改用 `npm.cmd install`），自动安装 `remotion`、`@remotion/cli`、`@remotion/bundler`、`@remotion/renderer` 等全部项目依赖。
2. **Remotion 无头浏览器未缓存（`remotion_browser` 为 `missing` 或 `warn`）**：
   - 依赖安装完成后，Agent 执行 `npx remotion browser ensure`（Windows 下可用 `npx.cmd remotion browser ensure`）预先下载 Headless Chrome 内核，避免阶段 5 首次抽帧/渲染卡顿。
3. **FFmpeg / FFprobe 缺失（`ffmpeg` 或 `ffprobe` 为 `missing`）**：
   - Agent 按检测报告中的 `fixCommand` 自动安装（Windows：`winget install Gyan.FFmpeg`；macOS：`brew install ffmpeg`；Linux：`sudo apt update && sudo apt install -y ffmpeg`）。若涉及系统包管理器授权或需重启终端刷新 `PATH`，向用户简短说明并确认后再执行。
4. **`.env` 缺失或 ElevenLabs 凭证未填写（`env_file` 为 `missing` / `needs_user_input`）**：
   - 若 `.env` 不存在，Agent 自动从 `.env.example` 复制创建 `.env`。
   - 若 `ELEVENLABS_API_KEY` 或 `ELEVENLABS_VOICE_ID` 仍为占位符，**提醒用户在进入阶段 4（配音）前填写 `.env`**；阶段 1–3 不依赖 ElevenLabs API，可不阻塞用户先推进前期文案与素材。
5. 补齐完成后，再次运行 `node .agents/skills/deerlu-video-workflow/scripts/check_env.mjs` 确认所有阻塞项（`missing`）清零，再进入阶段 1 或恢复 `currentStage`。

---

### 阶段 1：建项与材料消化

1. 根据选题拟定简洁的英文 kebab-case 项目标识 `slug` 与中文标题 `title`，运行初始化脚本：
   ```powershell
   node .agents/skills/deerlu-video-workflow/scripts/init_project.mjs `
     --slug <slug> `
     --title "<项目标题>" `
     --source-dir "<可选素材文件夹路径>" `
     --notes "<可选原始文字/链接>"
   ```
2. 认真阅读用户提供的所有原始材料（文件夹里的文档/图片、链接或零散观点），整理并完善 `projects/<slug>/01-brief.md` 中的「目标观众与痛点」「一句话核心结论」「预计拆解要点」。
3. 更新 `pipeline.json` 中 `stages["1"] = "done"`、`currentStage = 2`。

---

### 阶段 2：AI 辅助文案与视听分镜（含闸门 1）

按需阅读 [references/stage2-script-storyboard.md](references/stage2-script-storyboard.md)：

1. **先给大纲/摘要**：基于 `01-brief.md` 给出一版简洁的结构大纲与核心切入角度，**先征求用户修改意见，不要直接跳过大纲写完整逐字稿**。
2. **定稿与分镜**：用户确认或修改大纲后，撰写完整口播逐字稿，并按规范拆成 `02-script.md` 中的**视听分镜双栏表**（含 `分镜ID`、`舞台 Studio浅/Arena深`、`displayText`、`ttsText`、`关键花字词`、`画面与MG动效构思`、`动效SFX建议`、`所需素材ID`）。
3. 请用户最终拍板稿件后，更新 `pipeline.json`：`stages["2"] = "done"`、`currentStage = 3`。

---

### 阶段 3：素材清单表格与采集入库（含闸门 2）

按需阅读 [references/stage3-assets-spec.md](references/stage3-assets-spec.md)：

1. 根据 `02-script.md` 的「所需素材ID」，整理出 `projects/<slug>/03-assets.md` 7 列表格，并明确区分 `[自动抓取]` 与 `[人工提供]`。
2. **自动采集判断**：
   - 若 `[自动抓取]` 类素材（公开网页截图、官网图标/Logo、公开文档）数量较少，直接调用全局 `ego-browser` Skill（或 Playwright）打开页面抓取干净截图，保存本地路径并更新 `03-assets.md` 状态为 `已收集`。
   - 遇到登录墙、私有后台或需要实际录屏操作的内容，保持 `[人工提供]` 并在对话中用清晰清单提醒用户补充对应文件。
3. 待用户补齐人工素材并更新 `03-assets.md` 路径后，执行严格入库校验：
   ```powershell
   node .agents/skills/deerlu-video-workflow/scripts/stage_assets.mjs --slug <slug> --strict
   ```
4. 确认 `03-assets-manifest.json` 全部通过后，更新 `pipeline.json`：`stages["3"] = "done"`、`currentStage = 4`。

---

### 阶段 4：ElevenLabs 配音与时间戳生成

1. 将已定稿的 `02-script.md` 分镜文案导出为 `projects/<slug>/04-audio/narration.json`（参见 [elevenlabs-tts](../elevenlabs-tts/SKILL.md)）。
2. 先执行一次免费干跑校验，确认文本条数与字符量：
   ```powershell
   node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs `
     --input projects/<slug>/04-audio/narration.json `
     --out-dir projects/<slug>/04-audio `
     --dry-run
   ```
3. 正式生成配音、时间戳与合并音轨，并同步到 `public/<slug>/audio/`：
   ```powershell
   node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs `
     --input projects/<slug>/04-audio/narration.json `
     --out-dir projects/<slug>/04-audio `
     --public-dir public/<slug>/audio
   ```
4. 若试听中发现个别英文缩写或术语发音不够自然，仅更新对应分镜的 `ttsText`，使用 `--only <id1,id2> --force` 局部重生成。
5. 更新 `pipeline.json`：`stages["4"] = "done"`、`currentStage = 5`。

---

### 阶段 5：Remotion MG 视频合成、质检与交付（含闸门 3）

按需阅读 [references/stage5-remotion-production.md](references/stage5-remotion-production.md)：

1. **优先检索并复用公共动效库（低 Token 原则）**：开始编写 `src/<slug>/` 前，先阅读 [src/motion/manifest.json](../../../src/motion/manifest.json)（约 1.5k tokens 轻量索引，**不要通读全部 `src/motion/*.tsx` 源码**）。遇到已有组件（如 `VarietyBackdrop`、`PopCard`、`VarietyStamp`、`ConfettiBurst`、`VarietyTransitionCard`、`PipelineRibbon`、`BrowserShowcase`、`VarietyCaptionBar` 等）直接从 `../motion` 导入复用，仅按需查看目标组件接口，避免重复造轮子。
2. 依据 `deerlu-video-style`、`timeline.json` 和 `03-assets-manifest.json`，在 `src/<slug>/` 编写 `1920×1080 @ 30fps` Remotion 合成并在 `src/index.tsx` 注册。
3. 为关键动效卡点装配 [public/shared-sfx/](../../../public/shared-sfx/README.md) 音效（必要时用 `sound` Skill 补充），**确保完全不包含 BGM**。
4. 运行闭环质检：
   - `npx tsc --noEmit`
   - `node .agents/skills/deerlu-video-workflow/scripts/qa_contact_sheet.mjs --slug <slug> --composition <CompositionId>`
   - 使用 `read_file` 审视 `projects/<slug>/草稿/qa-v1/contact-sheet.jpg` 确认排版无遮挡、无溢出、配色符合规范。
5. 渲染初稿至 `projects/<slug>/草稿/<slug>-v1.mp4` 供用户审看；用户确认满意后，导出最终成片至 `projects/<slug>/成品/<项目标题>_无BGM成片.mp4`（遵守 `草稿/` 与 `成品/` 分离）。
6. 更新 `pipeline.json`：`stages["5"] = "done"`、`currentStage = "5.5"`。

---

### 阶段 5.5：动效资产复盘与沉淀（视频定稿后、生成封面前，含闸门 4）

在最终成片 `projects/<slug>/成品/<项目标题>_无BGM成片.mp4` 确认定稿后、**进入阶段 6 生成标题与封面之前**，执行本步骤：

1. **自动扫描可复用动效**：Agent 扫描 `src/<slug>/`，对比 `src/motion/manifest.json`，识别本次新写且具备跨项目通用价值的动效/UI 组件（排除仅属于本期的业务逻辑、文案或特定图片素材）。
2. **询问确认（默认沉淀）**：
   - 若本次未产生新的可复用组件（全部复用了 `src/motion/` 或仅含业务页面），简短说明后直接进入阶段 6。
   - 若识别出候选组件，向用户列出清单（组件名、效果说明、拟归入的 `src/motion/<file>` 模块），询问是否按**默认方案（沉淀进 `src/motion/` 并同步更新预览页）**执行；用户确认或指示按默认处理后立即落地，若用户明确跳过则标记 `"skipped"` 进入阶段 6。
3. **沉淀与四端同步**：
   - 将确认后的组件去业务化（通过 `theme` / `props` / `frame?` 传参，不写死具体项目路径或 `<Audio>`），放入对应的 `src/motion/*.tsx`。
   - 同步更新 `src/motion/index.ts`、`src/motion/manifest.json`、`src/motion/README.md` 与 `docs/motion-visualizer.html`。
   - 运行校验并确认通过：`npx tsc --noEmit` 与 `npm run check:motion`。
4. 更新 `pipeline.json`：`stages["5.5"] = "done"`（或 `"skipped"`）、`currentStage = 6`。

---

### 阶段 6：发布文案与封面收尾

1. 基于定稿内容撰写 `projects/<slug>/06-publish.md`，并在回复中直接呈现给用户：
   - **标题**：给出 2–3 个候选，**每条严格 ≤ 20 个字**（标出准确字数）。
   - **简介**：给出 1 版可直接粘贴的发布简介，**严格 ≤ 300 个字**（标出准确字数）。
2. 自动衔接调用 `deerlu-cover` Skill（阅读 [deerlu-cover/SKILL.md](../deerlu-cover/SKILL.md)），传入本期定稿标题、主题要点与收集到的核心 Logo/素材，交付 3:4 与 4:3 两张封面，并记录路径到 `06-publish.md`。
   - **无真人出镜约束**：本工作流产出的是纯 MG 知识综艺视频，调用 `deerlu-cover` 时**必须明确指定不要真人出镜**，采用「暖白纸纹 + 极粗黑字 + 薄荷绿强调 + 简洁主题图形」的纯排版构图。
3. 更新 `pipeline.json`：`stages["6"] = "done"`。
