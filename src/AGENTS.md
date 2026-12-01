# Motion library rule

- 新建视频合成前，先阅读 `src/motion/manifest.json` 检索已有动效与主题（无需通读全部 `src/motion/*.tsx` 源码），优先从 `../motion` 复用组件，避免重复造轮子。
- 所有可复用的特效、动效、背景、文字动画、数据可视化、焦点标注和设备容器统一放在 `src/motion/`。
- 单个视频的业务文案、分镜、素材路径和布局留在各自的 composition 中，不写入 `src/motion/`。
- 新增或调整 `src/motion/` 导出后，同步更新 `src/motion/index.ts`、`src/motion/manifest.json`、`src/motion/README.md` 与 `docs/motion-visualizer.html`。
- 修改通用组件后，运行 `npx tsc --noEmit` 与 `npm run check:motion`，并检查 `MotionCatalog` 预览合成。
