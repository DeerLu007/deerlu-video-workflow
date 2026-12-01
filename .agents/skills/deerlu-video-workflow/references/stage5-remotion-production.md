# 阶段 5 规范：Remotion 制作、音效装配、抽帧 QA 与归档

## 1. 硬性工程规格

- **画幅与帧率**：`1920×1080`，`30fps`，渲染质量 `--crf=18`（若需更高并发可加 `--concurrency=4`）。
- **视觉风格**：严格遵守 [deerlu-video-style](../../deerlu-video-style/SKILL.md) 与 [docs/deerlu-video-style.md](../../../../docs/deerlu-video-style.md)：
  - 浅色 Studio（`#FFF7E6` 奶油底 + 36px 波点 + `#14151F` `3.5px` 描边 + 硬边偏移投影 `8px 8px 0px #14151F`）与深色 Arena（`#0F1120` + 顶部四色细条）双舞台切换。
  - 关键词胶囊花字高亮（来自 `02-script.md` 的「关键花字词」与 `timeline.json` 的词级时间戳）。
  - **1920×1080 标准字幕规范**：字幕胶囊统一锚定在 `bottom: 52px`、`fontSize: 40px`、`fontWeight: 900`、`padding: 14px 38px`（`#14151F` 底 + `3.5px solid #FFD60A` 描边）；主舞台内容底边距须保持 `bottom ≥ 156px`；单行短句控制长度以防省略号截断。
  - **快节奏配音倍速**：若要求快节奏输出，可在 `elevenlabs-tts` 中通过 `--speed 1.15`–`1.25` 对人声做不改音高加速，并同步缩短分镜停顿。
  - **优先检索并复用公共动效库**：编写组件前，先读取 [src/motion/manifest.json](../../../../src/motion/manifest.json) 检索可复用组件，优先从 `../motion` 导入（已沉淀 `varietyTheme`、`VarietyBackdrop`、`PopCard`、`VarietyStamp`、`ConfettiBurst`、`VarietyTransitionCard`、`PipelineRibbon`、`BrowserShowcase`、`VarietyCaptionBar` 等完整综艺/MG 组件），仅在 `src/<slug>/` 编写本期专属分镜与业务组件。
- **目录与入口**：
  - 源码目录：`src/<slug>/`（如 `src/my-topic/MyTopicVideo.tsx`、`theme.ts`、`scenes/`）。
  - 在 `src/index.tsx` 注册 `<Composition id="<CompositionId>" ... />`，使用 `calculateMetadata` 根据 `timeline.json` 的 `totalFrames` 动态计算总帧数，并预留片尾定格缓冲（例如 +20~30 帧）。
- **静态素材读取**：一律使用 `staticFile('<slug>/assets/...')` 和 `staticFile('<slug>/audio/narration-full.mp3')`，配合 `03-assets-manifest.json` 的宽高比防止画面裁切或变形。

## 2. 声音装配规则（有 SFX，严格无 BGM）

1. **人声主轨**：使用 `public/<slug>/audio/narration-full.mp3`（或按分镜 `<Audio>` 精准对齐 `timeline.json` 的 `startFrame`），音量设为 `1.0`。
2. **轻量综艺动效 SFX（必加）**：
   - 先查阅 [public/shared-sfx/README.md](../../../../public/shared-sfx/README.md)，通过 `staticFile('shared-sfx/<file>.wav')` 在以下卡点挂载轻量音效：
     - 章节过场卡切入：`whip.wav` / `whoosh.wav`
     - 舞台深浅切换：`switch.wav`
     - 盖章 / 重点结论砸入：`ding.wav` / `vine-boom.wav`（重音音量控制在 `0.22–0.28`）
     - 结果揭晓 / 正向高亮：`reveal-chime.wav`
     - 光标点击 / UI 演示：`mouse-click.wav`
     - 纸质卡片翻页：`page-turn.wav`
   - 若共享音效库不够用，再调用全局 `sound` Skill 检索下载，并放入 `public/<slug>/sfx/`。
3. **无 BGM 原则**：成片中**禁止**加入背景音乐（BGM），保持人声 + 动效 SFX 干净交付，方便后续在剪映/发布端配乐。

## 3. 质量检查闭环（QA Loop）

在渲染整片视频前，必须按顺序通过以下检查：

1. **类型校验**：
   ```powershell
   npx tsc --noEmit
   ```
2. **抽帧拼图检查**：
   ```powershell
   node .agents/skills/deerlu-video-workflow/scripts/qa_contact_sheet.mjs `
     --slug <slug> `
     --composition <CompositionId>
   ```
   然后用 `read_file` 工具实际查看生成的 `projects/<slug>/草稿/qa-v1/contact-sheet.jpg`（必要时查看单张 `qa-*.png`），重点核查：
   - 标题、花字字幕是否换行错乱、超出安全边距或遮挡关键截图；
   - 中文字体是否正常渲染、硬边投影和 `3.5px` 描边是否一致；
   - 素材画面比例是否自然，Arena 深色与 Studio 浅色切换是否协调。
3. **初稿渲染（落盘到 `草稿/`）**：
   ```powershell
   npx remotion render src/index.tsx <CompositionId> "projects/<slug>/草稿/<slug>-v1.mp4" --concurrency=4 --crf=18
   ```
   通知用户试看确认；若需调整，修复后更新 `--out-subdir qa-v2` 复查，再出新版草稿。
4. **最终成片归档（落盘到 `成品/`）**：
   - 严格遵守 [video-project-folders](../../video-project-folders/SKILL.md)：
   - 若 `projects/<slug>/成品/` 已有旧成片，先将其移入 `projects/<slug>/草稿/`；
   - 导出最终版本到：`projects/<slug>/成品/<项目标题>_无BGM成片.mp4`。

## 4. 视频定稿后动效沉淀清单（进入阶段 6 前）

1. **检索新增候选**：对照 [src/motion/manifest.json](../../../../src/motion/manifest.json)，检查 `src/<slug>/` 内新增的可复用动效或 UI 容器。
2. **征求确认（默认沉淀）**：向用户展示候选清单与目标模块，确认后（默认执行沉淀）将组件去业务化（通过 `theme` / `props` / `frame?` 传参，不含具体项目 `staticFile` 或 `<Audio>`）移入 `src/motion/`。
3. **四端同步与校验**：
   - 同步更新 `src/motion/index.ts`、`src/motion/manifest.json`、`src/motion/README.md` 与 `docs/motion-visualizer.html`。
   - 依次执行 `npx tsc --noEmit` 与 `npm run check:motion`，全部通过后再进入阶段 6 生成标题与封面。
