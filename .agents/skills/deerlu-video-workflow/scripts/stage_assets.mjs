#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

function printHelp() {
  console.log(`DeerLu Video Workflow - Asset Stager & Probe

Usage:
  node .agents/skills/deerlu-video-workflow/scripts/stage_assets.mjs [options]

Options:
  --slug <kebab-case>    Required project slug
  --strict               Exit non-zero if any non-optional asset is missing or unresolved
  --help                 Show this help message and exit
`);
}

function parseArgs(argv) {
  const opts = { slug: '', strict: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--slug') {
      opts.slug = argv[++i] || '';
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function stripCell(cell) {
  return cell.trim().replace(/^`+|`+$/g, '').trim();
}

function parseAssetTable(markdown) {
  const rows = [];
  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith('|') || !line.endsWith('|')) continue;
    const cells = line.slice(1, -1).split('|').map((c) => c.trim());
    if (cells.length < 7) continue;
    if (cells[0].includes('素材ID') || /^:?-+:?$/.test(cells[0])) continue;

    rows.push({
      assetId: stripCell(cells[0]),
      sceneId: stripCell(cells[1]),
      type: stripCell(cells[2]),
      description: stripCell(cells[3]),
      method: stripCell(cells[4]),
      sourcePath: stripCell(cells[5]),
      status: stripCell(cells[6]),
    });
  }
  return rows;
}

function probeMedia(filePath) {
  const res = spawnSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'stream=width,height,codec_type',
      '-show_entries',
      'format=duration',
      '-of',
      'json',
      filePath,
    ],
    { encoding: 'utf8' }
  );

  if (res.status !== 0) {
    return { width: null, height: null, durationSec: null, hasVideo: false, hasAudio: false };
  }
  try {
    const data = JSON.parse(res.stdout || '{}');
    const streams = Array.isArray(data.streams) ? data.streams : [];
    const videoStream = streams.find((s) => s.codec_type === 'video' || (s.width && s.height));
    const audioStream = streams.find((s) => s.codec_type === 'audio');
    const durationRaw = data.format?.duration ? Number.parseFloat(data.format.duration) : null;
    return {
      width: videoStream?.width ?? null,
      height: videoStream?.height ?? null,
      durationSec: Number.isFinite(durationRaw) ? Number(durationRaw.toFixed(3)) : null,
      hasVideo: Boolean(videoStream),
      hasAudio: Boolean(audioStream),
    };
  } catch {
    return { width: null, height: null, durationSec: null, hasVideo: false, hasAudio: false };
  }
}

function resolveLocalPath(rawPath, projectDir) {
  if (!rawPath || rawPath === '-' || /^https?:\/\//i.test(rawPath)) {
    return null;
  }
  if (path.isAbsolute(rawPath)) {
    return rawPath;
  }
  const projectRel = path.resolve(projectDir, rawPath);
  if (fs.existsSync(projectRel)) return projectRel;
  return path.resolve(REPO_ROOT, rawPath);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (!opts.slug) {
    throw new Error('--slug is required.');
  }

  const projectDir = path.join(REPO_ROOT, 'projects', opts.slug);
  const assetsMdPath = path.join(projectDir, '03-assets.md');
  if (!fs.existsSync(assetsMdPath)) {
    throw new Error(`03-assets.md not found: ${assetsMdPath}`);
  }

  const publicAssetsDir = path.join(REPO_ROOT, 'public', opts.slug, 'assets');
  fs.mkdirSync(publicAssetsDir, { recursive: true });

  const markdown = fs.readFileSync(assetsMdPath, 'utf8');
  const rows = parseAssetTable(markdown);

  const manifestItems = [];
  const missingItems = [];
  const pendingItems = [];

  for (const row of rows) {
    if (!row.assetId) continue;
    const isSkipped = /跳过|可选|skip/i.test(row.status);
    const localCandidate = resolveLocalPath(row.sourcePath, projectDir);

    if (!localCandidate) {
      pendingItems.push(row);
      if (!isSkipped) {
        console.log(`[pending] ${row.assetId} (${row.method || '-'}) -> ${row.sourcePath || '(empty)'}`);
      }
      continue;
    }

    if (!fs.existsSync(localCandidate)) {
      missingItems.push({ ...row, resolvedPath: localCandidate });
      console.log(`[missing] ${row.assetId} -> ${localCandidate}`);
      continue;
    }

    const ext = path.extname(localCandidate).toLowerCase() || '';
    const destFileName = `${row.assetId}${ext}`;
    const destPath = path.join(publicAssetsDir, destFileName);
    fs.copyFileSync(localCandidate, destPath);

    const mediaInfo = probeMedia(destPath);
    const staticFilePath = `${opts.slug}/assets/${destFileName}`;

    manifestItems.push({
      assetId: row.assetId,
      sceneId: row.sceneId,
      type: row.type,
      description: row.description,
      method: row.method,
      originalPath: localCandidate,
      staticFile: staticFilePath,
      ...mediaInfo,
    });

    const dims = mediaInfo.width && mediaInfo.height ? `${mediaInfo.width}x${mediaInfo.height}` : 'non-media';
    const dur = mediaInfo.durationSec ? ` (${mediaInfo.durationSec}s)` : '';
    console.log(`[staged] ${row.assetId} -> public/${staticFilePath} [${dims}${dur}]`);
  }

  const manifest = {
    slug: opts.slug,
    generatedAt: new Date().toISOString(),
    stagedCount: manifestItems.length,
    pendingCount: pendingItems.length,
    missingCount: missingItems.length,
    assets: manifestItems,
    pending: pendingItems,
    missing: missingItems,
  };

  const projectManifestPath = path.join(projectDir, '03-assets-manifest.json');
  const publicManifestPath = path.join(REPO_ROOT, 'public', opts.slug, 'assets-manifest.json');
  fs.writeFileSync(projectManifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(publicManifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  console.log(
    `\n[summary] staged=${manifestItems.length}, pending=${pendingItems.length}, missing=${missingItems.length}`
  );

  const unresolvedNonOptional = [
    ...missingItems,
    ...pendingItems.filter((r) => !/跳过|可选|skip/i.test(r.status)),
  ];
  if (opts.strict && unresolvedNonOptional.length > 0) {
    throw new Error(
      `--strict failed: ${unresolvedNonOptional.length} required asset(s) missing or pending.`
    );
  }
}

try {
  main();
} catch (err) {
  console.error(`[error] ${err.message}`);
  process.exit(1);
}
