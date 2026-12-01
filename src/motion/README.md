# Motion Library

`src/motion/` 是本项目固定的动效收纳目录。以后新增的可复用特效、动效、背景、文字动画、数据可视化、焦点标注和设备容器都放在这里；单个视频的文案、分镜和业务布局仍留在各自的 composition 中。

## 快速索引（低 Token 检索）

- **[manifest.json](./manifest.json)**：全库轻量元数据索引（52 个组件 + 4 个 Hooks + 3 套主题，约 1.5k tokens）。AI 制作新视频前先读此索引，优先复用已有组件，无需通读全部 `.tsx` 源码。
- **一致性校验**：在仓库根目录运行 `npm run check:motion`，校验 `src/motion/*.ts(x)`、`manifest.json`、`README.md` 与 `docs/motion-visualizer.html` 四处完全同步。

## 目录

| 文件 | 内容 |
| --- | --- |
| `theme.ts` | `MotionTheme` 主题类型，`techTheme` / `paperTheme` / `varietyTheme` |
| `hooks.ts` | `useEntrance`、`useStaggeredEntrance`、`useSceneFade` |
| `primitives.tsx` | `Reveal`、`Panel`、`Pill`、`Tag`、`Check`、`Arrow`、`ModelChip`、`MarkerHighlight`、`DashedPath`、`CardFlip3D`、`SlideWipeTransition`、`FlingOut`、`PopCard`、`VarietyStamp`、`VarietyTransitionCard`、`ChapterSlamCard`、`useSectionEntrance` |
| `backgrounds.tsx` | `TechBackground`、`StarField`、`WaterSparkles`、`GrainOverlay`、`ScanlineRadar`、`VarietyBackdrop` |
| `effects.tsx` | `Burst`、`Sparkle`、`OrbitSparkles`、`AudioWaveform`、`CameraShake`、`GlitchScanlines`、`ConfettiBurst` |
| `devices.tsx` | `BrowserWindow`、`PhoneFrame`、`NotificationToast`、`PiPMorphFrame`、`TerminalWindow`、`BrowserShowcase` |
| `text.tsx` | `SectionHeader`、`CaptionTrack`、`TypewriterText`、`KineticSplitTitle`、`TextScramble`、`VarietyCaptionBar` |
| `data.tsx` | `CountUpNumber`、`ProgressBar`、`CompareSplitBar`、`StepFlowTimeline`、`PipelineRibbon` |
| `focus.tsx` | `FocusBracket`、`CalloutBadge`、`SpotlightMask`、`CursorClick`、`ActionCallout`、`ScreenshotZoom` |
| `MotionCatalog.tsx` | 动效目录预览合成 `MotionCatalog`（含核心与扩展两幕） |

## 使用

```tsx
import {
  Reveal,
  Panel,
  TechBackground,
  Burst,
  PhoneFrame,
  PopCard,
  VarietyBackdrop,
  VarietyStamp,
  CountUpNumber,
  FocusBracket,
  KineticSplitTitle,
  techTheme,
  varietyTheme,
} from '../motion';
```

统一从 `index.ts` 的桶文件导入，不要直接引用内部文件。

## 约定

- 新动效先判断是否通用；通用才放进 `src/motion/`。
- 组件通过 `theme` 接收颜色和字体，不直接依赖某个项目的 `theme.ts`，也不硬编码具体项目音视频或图片路径。
- 依赖时间进度的组件支持可选的 `frame` 参数；不传时内部使用 `useCurrentFrame()`。
- 业务文案不要写进 `src/motion/`，用 props 传入。
- 新增或修改导出组件后，必须同步更新 `index.ts`、`manifest.json`、本文件的目录表以及 `docs/motion-visualizer.html`，并运行 `npx tsc --noEmit` 与 `npm run check:motion`。

## 预览

### 1. Remotion Studio 合成预览

```powershell
npm start
```

在 Remotion Studio 中选择 `MotionCatalog`。

### 2. 浏览器交互式动效预览页（离线可用）

直接用浏览器打开 [`docs/motion-visualizer.html`](../../docs/motion-visualizer.html)，可按分类筛选、拖动 30fps 时间轴、切换 `techTheme` / `paperTheme` / `varietyTheme`、单项重播并查看各组件的参数与调用代码。

## 已迁移与扩展

- `dsh-go` 的背景、面板、设备框、入场和字幕层
- `harness/full/design.tsx` 的 `Reveal`、`Tag`、`Check`、`Arrow`、`ModelChip`
- `StarryNightFlythrough` 的星空和水面闪光
- `HandrawStyleIntro` 的颗粒网格
- `BigFishUpgrade` 的环绕粒子
- `DshPluginsOpening` / `Wide` / `Explainer` 的爆发、闪光和马克笔高亮
- 通用高频扩展（16 项）：`data.tsx`（数字计数、进度条、对比双柱、步骤推进）、`focus.tsx`（取景框、引线标注、聚光灯、鼠标点击）、`text.tsx`（打字机、遮罩弹射标题、字符解码）、`backgrounds.tsx`（雷达扫描光束）、`effects.tsx`（语音柱状波形）、`primitives.tsx`（3D 翻牌、擦除转场）、`devices.tsx`（消息通知弹窗）
- `antigravity-opening` 沉淀（4 项）：`effects.tsx`（`CameraShake`、`GlitchScanlines`）、`primitives.tsx`（`FlingOut`）、`devices.tsx`（`PiPMorphFrame`）
- `gpt-vs-gemini` / `fronted-web-recommend` / `opencode-go` / `codex-tutorial` / `antigravity-body` 沉淀（1 套主题 + 12 项）：`varietyTheme`、`VarietyBackdrop`、`ConfettiBurst`、`PopCard`、`VarietyStamp`、`VarietyTransitionCard`、`ChapterSlamCard`、`PipelineRibbon`、`TerminalWindow`、`BrowserShowcase`、`ActionCallout`、`ScreenshotZoom`、`VarietyCaptionBar`
