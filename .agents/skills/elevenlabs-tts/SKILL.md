---
name: elevenlabs-tts
description: >-
  调用 ElevenLabs API 为视频分镜生成分段配音、字/词级时间戳、合并音轨与 Remotion 时间轴数据（timeline.json）。
  支持按文本哈希缓存与单句局部重生成，适用于任何需要音画精准同步的视频配音环节。
---

# ElevenLabs 配音与时间戳生成（`elevenlabs-tts`）

本 Skill 封装了确定性的 Node 脚本 [tts_elevenlabs.mjs](scripts/tts_elevenlabs.mjs)，零第三方 npm 依赖，自动读取仓库根目录 `.env` 配置并对接 ElevenLabs `/with-timestamps` 接口。

## 1. 环境配置

仓库根目录提供 [`.env.example`](../../../../.env.example)。运行前请确保根目录存在 `.env`（已被 `.gitignore` 忽略，切勿提交到版本库）：

```env
ELEVENLABS_API_KEY=你的_API_KEY
ELEVENLABS_VOICE_ID=你的_VOICE_ID
ELEVENLABS_MODEL_ID=eleven_v4
ELEVENLABS_OUTPUT_FORMAT=mp3_44100_128
```

如需确认当前账号可用模型 ID（例如核实 `eleven_v4` 或其他模型标识），先执行免费元信息查询（不消耗配额）：

```powershell
node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs --list-models
```

## 2. 输入规范（`narration.json`）

按分镜逐条编写输入文件，区分「字幕展示文本」和「TTS 朗读校正文本」：

```json
{
  "voiceId": "your_elevenlabs_voice_id_here",
  "modelId": "eleven_v4",
  "gapMs": 280,
  "scenes": [
    {
      "id": "s01-hook",
      "displayText": "很多人用 Remotion 做视频，其实第一步就做重了。",
      "ttsText": "很多人用 Remotion 做视频，其实第一步就做重了。",
      "pauseAfterMs": 300,
      "voiceSettings": {
        "stability": 0.5,
        "similarity_boost": 0.75
      }
    }
  ]
}
```

### 中英混排朗读纠错技巧

- **`displayText`**：展示在画面字幕与花字中的规范文本（保留英文原词、数字、符号）。
- **`ttsText`**（可选，省略时默认等于 `displayText`）：专供 ElevenLabs 朗读。若试听发现缩写或术语读偏，仅改 `ttsText`，不影响画面字幕：
  - 字母逐读：`CLI` → `C-L-I`，`MCP` → `M-C-P`，`API` → `A-P-I`
  - 停顿控制：适当加逗号或 `...` 增加自然换气
  - 数字读法：`v4` → `v4` 或 `版本四`；`16:9` → `十六比九`

## 3. 常用命令

### 干跑校验（不花额度）

检查 JSON 结构、字符总量与缓存命中情况：

```powershell
node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs `
  --input projects/<slug>/04-audio/narration.json `
  --out-dir projects/<slug>/04-audio `
  --dry-run
```

### 正式生成并同步到 Remotion `public/`

```powershell
node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs `
  --input projects/<slug>/04-audio/narration.json `
  --out-dir projects/<slug>/04-audio `
  --public-dir public/<slug>/audio
```

### 快节奏不改音高倍速（复用缓存，零额外额度）

对已缓存的 1.0x 音频应用 FFmpeg `atempo` 加速（如 `1.22` 倍），并自动重算 `timeline.json`：

```powershell
node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs `
  --input projects/<slug>/04-audio/narration.json `
  --out-dir projects/<slug>/04-audio `
  --public-dir public/<slug>/audio `
  --speed 1.22
```

### 局部修改某几句后重生成

只重新合成指定的 `scene.id`（其余句直接复用本地缓存），并自动重新拼接整条音轨与 `timeline.json`：

```powershell
node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs `
  --input projects/<slug>/04-audio/narration.json `
  --out-dir projects/<slug>/04-audio `
  --public-dir public/<slug>/audio `
  --only s02-pain,s04-demo `
  --force
```

## 4. 产物说明

| 文件 | 位置 | 用途 |
| :--- | :--- | :--- |
| `<id>.mp3` | `04-audio/` 与 `public/<slug>/audio/` | 单分镜独立音频 |
| `<id>.timestamps.json` | `04-audio/` | 单分镜字符级（`chars`）与词组级（`tokens`）时间戳 |
| `.tts-cache.json` | `04-audio/` | 基于文本/音色/模型/参数计算的 SHA-256 缓存索引 |
| `narration-full.mp3` | `04-audio/` 与 `public/<slug>/audio/` | 按 `pauseAfterMs` 拼接好的整片人声音轨 |
| `timeline.json` | `04-audio/` 与 `public/<slug>/audio/` | Remotion 时间轴总表（含全局/局部秒数、帧号与词级时间戳） |
