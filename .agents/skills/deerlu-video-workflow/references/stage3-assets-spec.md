# 阶段 3 规范：素材收集表与自动化边界（`03-assets.md`）

## 1. 标准表格字段（`stage_assets.mjs` 强依赖表头顺序）

`projects/<slug>/03-assets.md` 中的表格必须严格保留以下 7 列：

```markdown
| 素材ID | 对应分镜 | 类型 | 来源/说明 | 采集方式 | 原始路径 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `a01-site-home` | `s02-showcase` | 网页截图 | 官方首页 1920×1080 干净截图 | `[自动抓取]` | `https://example.com` | 待收集 |
| `a02-app-record` | `s03-demo` | 录屏视频 | 本地客户端操作 15s 演示 | `[人工提供]` | | 待收集 |
```

- **素材ID**：kebab-case 命名（如 `a01-site-home`、`a02-logo`），入库后将成为 `public/<slug>/assets/<素材ID>.<ext>` 的文件名。
- **类型**：`网页截图` / `图标Logo` / `产品UI图` / `录屏视频` / `参考图` 等。
- **采集方式**：
  - `[自动抓取]`：公开网站、开源仓库、官方图标/Logo、公开文档页，且数量较少（通常 ≤ 8 个）时，可直接由系统自动采集。
  - `[人工提供]`：需要账号登录的私有后台、桌面端软件操作录屏、本地私有文件、需真人实操演示的长片段。
- **原始路径**：
  - 未抓取前可填 URL 或留空；
  - 采集完成后必须更新为本地真实路径（如 `projects/<slug>/raw-assets/a01.png` 或绝对路径），并把状态改为 `已收集`。
- **状态**：`待收集` / `已收集` / `可选` / `跳过`。

## 2. 自动抓取执行准则（复用 `ego-browser`）

当决定执行 `[自动抓取]` 时：

1. 优先使用全局 `ego-browser` Skill（或 Playwright）打开目标公开链接，设置视口为 **`1440×900` 或 `1920×1080`**（高 DPI 清晰截图）。
2. **画面洁净度要求**：截图前先关掉 Cookie 弹窗、公告浮层或多余广告条；滚动到核心内容区再截图，确保文字清晰可读。
3. **遇到登录墙 / 人机验证 / 复杂交互立即停手**：切勿强行绕过，将该条采集方式改为 `[人工提供]` 并在清单中提示用户补充。
4. 抓取下来的原始图片建议存放在 `projects/<slug>/草稿/raw-assets/`（或用户指定的素材目录），再回填到 `03-assets.md` 的 `原始路径`。

## 3. 素材入库与校验（必跑）

所有素材就位后运行：

```powershell
node .agents/skills/deerlu-video-workflow/scripts/stage_assets.mjs --slug <slug> --strict
```

脚本会自动：
1. 复制所有已收集素材到 `public/<slug>/assets/<asset-id><ext>`；
2. 用 `ffprobe` 读取图片/视频的真实 `width`、`height`、`durationSec`；
3. 生成 `projects/<slug>/03-assets-manifest.json` 和 `public/<slug>/assets-manifest.json`，供第 5 步 Remotion 代码读取尺寸并避免拉伸变形。
