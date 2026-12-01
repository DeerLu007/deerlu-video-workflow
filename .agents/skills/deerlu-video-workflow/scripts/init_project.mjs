#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

function printHelp() {
  console.log(`DeerLu Video Workflow - Project Initializer

Usage:
  node .agents/skills/deerlu-video-workflow/scripts/init_project.mjs [options]

Options:
  --slug <kebab-case>    Required project slug (e.g. ai-agent-demo)
  --title "<text>"       Required project title
  --source-dir "<path>"  Optional folder of initial reference materials (scanned depth <= 2)
  --notes "<text>"       Optional raw text, links, or viewpoints
  --force                Overwrite existing starter templates (pipeline.json & md files)
  --help                 Show this help message and exit
`);
}

function parseArgs(argv) {
  const opts = {
    slug: '',
    title: '',
    sourceDir: '',
    notes: '',
    force: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--slug') {
      opts.slug = argv[++i] || '';
    } else if (arg === '--title') {
      opts.title = argv[++i] || '';
    } else if (arg === '--source-dir') {
      opts.sourceDir = argv[++i] || '';
    } else if (arg === '--notes') {
      opts.notes = argv[++i] || '';
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function toPascalCase(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function scanDirectory(dirPath, maxDepth = 2) {
  const results = [];
  function walk(currentDir, depth) {
    if (depth > maxDepth) return;
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(currentDir, entry.name);
      const relPath = path.relative(dirPath, fullPath).replace(/\\/g, '/');
      if (entry.isDirectory()) {
        results.push({ relPath: `${relPath}/`, type: 'dir', size: '-' });
        walk(fullPath, depth + 1);
      } else {
        const stat = fs.statSync(fullPath);
        const kb = `${Math.max(1, Math.round(stat.size / 1024))} KB`;
        const ext = path.extname(entry.name).toLowerCase() || '-';
        results.push({ relPath, type: ext, size: kb });
      }
    }
  }
  walk(dirPath, 1);
  return results;
}

function writeIfAllowed(filePath, content, force) {
  if (fs.existsSync(filePath) && !force) {
    console.log(`[keep] ${path.relative(REPO_ROOT, filePath)}`);
    return false;
  }
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`[write] ${path.relative(REPO_ROOT, filePath)}`);
  return true;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  if (!opts.slug || !/^[a-z0-9][a-z0-9-]*$/.test(opts.slug)) {
    throw new Error('--slug is required and must match /^[a-z0-9][a-z0-9-]*$/ (kebab-case).');
  }
  if (!opts.title || !opts.title.trim()) {
    throw new Error('--title is required.');
  }

  const title = opts.title.trim();
  const compositionId = toPascalCase(opts.slug);
  const projectDir = path.join(REPO_ROOT, 'projects', opts.slug);
  const publicDir = path.join(REPO_ROOT, 'public', opts.slug);

  const dirs = [
    path.join(projectDir, '草稿'),
    path.join(projectDir, '成品'),
    path.join(projectDir, '04-audio'),
    path.join(projectDir, 'scripts'),
    path.join(publicDir, 'assets'),
    path.join(publicDir, 'audio'),
  ];
  for (const dir of dirs) {
    fs.mkdirSync(dir, { recursive: true });
  }

  let resolvedSourceDir = null;
  let scannedFiles = [];
  if (opts.sourceDir) {
    resolvedSourceDir = path.isAbsolute(opts.sourceDir)
      ? opts.sourceDir
      : path.resolve(process.cwd(), opts.sourceDir);
    if (!fs.existsSync(resolvedSourceDir) || !fs.statSync(resolvedSourceDir).isDirectory()) {
      throw new Error(`--source-dir does not exist or is not a directory: ${resolvedSourceDir}`);
    }
    scannedFiles = scanDirectory(resolvedSourceDir, 2);
  }

  const pipeline = {
    slug: opts.slug,
    title,
    compositionId,
    createdAt: new Date().toISOString(),
    sourceDir: resolvedSourceDir,
    spec: {
      width: 1920,
      height: 1080,
      fps: 30,
      crf: 18,
      bgm: false,
      sfx: true,
    },
    tts: {
      provider: 'elevenlabs',
      voiceId: process.env.ELEVENLABS_VOICE_ID || 'your_elevenlabs_voice_id_here',
      modelId: process.env.ELEVENLABS_MODEL_ID || 'eleven_v4',
      outputFormat: process.env.ELEVENLABS_OUTPUT_FORMAT || 'mp3_44100_128',
    },
    currentStage: 1,
    stages: {
      1: 'in_progress',
      2: 'pending',
      3: 'pending',
      4: 'pending',
      5: 'pending',
      6: 'pending',
    },
  };

  writeIfAllowed(
    path.join(projectDir, 'pipeline.json'),
    JSON.stringify(pipeline, null, 2),
    opts.force
  );

  const sourceInventorySection = resolvedSourceDir
    ? [
        `## 材料目录扫描（\`${resolvedSourceDir}\`，深度 ≤ 2）`,
        '',
        '| 相对路径 | 类型 | 大小 | 备注 |',
        '| :--- | :--- | :--- | :--- |',
        ...(scannedFiles.length > 0
          ? scannedFiles.map((f) => `| \`${f.relPath}\` | ${f.type} | ${f.size} | |`)
          : ['| （目录为空） | - | - | |']),
        '',
      ].join('\n')
    : '## 材料目录\n\n（未指定外部素材目录）\n';

  const notesSection = opts.notes
    ? `## 原始文字 / 链接 / 观点\n\n${opts.notes.trim()}\n`
    : '## 原始文字 / 链接 / 观点\n\n（待补充）\n';

  const briefMd = [
    `# ${title} — 前期材料与选题整理（01-brief）`,
    '',
    `- **项目标识（slug）**：\`${opts.slug}\``,
    `- **视频规格**：1920×1080 @ 30fps（横屏 / 轻综艺 MG 信息图 / 无 BGM 成片）`,
    `- **Remotion 合成 ID**：\`${compositionId}\``,
    '',
    sourceInventorySection,
    notesSection,
    '## 核心提炼（待 AI 与用户确认）',
    '',
    '- **目标观众与痛点**：',
    '- **一句话核心结论**：',
    '- **预计拆解要点（3–5 个）**：',
    '',
  ].join('\n');
  writeIfAllowed(path.join(projectDir, '01-brief.md'), briefMd, opts.force);

  const scriptMd = [
    `# ${title} — 口播文案与视听分镜（02-script）`,
    '',
    '## 1. 结构大纲（待确认）',
    '',
    '1. 开场 Hook（3–8 秒）：',
    '2. 背景与痛点：',
    '3. 核心拆解 / 实操对比：',
    '4. 总结与收尾：',
    '',
    '## 2. 视听分镜双栏表',
    '',
    '| 分镜ID | 舞台(Studio浅/Arena深) | 口播文案(displayText) | 朗读校正(ttsText) | 关键花字词 | 画面与MG动效构思 | 动效SFX建议 | 所需素材ID |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    '| `s01-hook` | Studio浅 | （待撰写） | | | 强对比标题卡片 + 弹性盖章 | `whip.wav` | |',
    '',
  ].join('\n');
  writeIfAllowed(path.join(projectDir, '02-script.md'), scriptMd, opts.force);

  const assetsMd = [
    `# ${title} — 素材收集清单（03-assets）`,
    '',
    '> 由 `stage_assets.mjs` 自动解析下表。`原始路径` 支持项目相对路径、仓库相对路径或本地绝对路径；纯网页链接在采集完成前请先保留 URL，抓取落地后替换为本地图片/视频路径并把状态改为 `已收集`。',
    '',
    '| 素材ID | 对应分镜 | 类型 | 来源/说明 | 采集方式 | 原始路径 | 状态 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    '| `a01-example` | `s01-hook` | 截图 | 示例占位行（请替换为真实素材或删除） | `[自动抓取]` | | 待收集 |',
    '',
  ].join('\n');
  writeIfAllowed(path.join(projectDir, '03-assets.md'), assetsMd, opts.force);

  const publishMd = [
    `# ${title} — 发布包装与封面交付（06-publish）`,
    '',
    '## 1. 视频标题（≤ 20 字）',
    '',
    '- 候选 1： （字数：0/20）',
    '- 候选 2： （字数：0/20）',
    '',
    '## 2. 视频简介（≤ 300 字）',
    '',
    '> （字数：0/300）',
    '',
    '## 3. 封面交付（`deerlu-cover`）',
    '',
    '- 3:4 竖版封面：',
    '- 4:3 横版封面：',
    '',
  ].join('\n');
  writeIfAllowed(path.join(projectDir, '06-publish.md'), publishMd, opts.force);

  console.log(`\n[done] Initialized project at projects/${opts.slug}/`);
}

try {
  main();
} catch (err) {
  console.error(`[error] ${err.message}`);
  process.exit(1);
}
