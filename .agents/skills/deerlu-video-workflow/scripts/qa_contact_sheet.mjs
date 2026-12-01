#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

function printHelp() {
  console.log(`DeerLu Video Workflow - QA Stills & Contact Sheet Generator

Usage:
  node .agents/skills/deerlu-video-workflow/scripts/qa_contact_sheet.mjs [options]

Options:
  --slug <kebab-case>          Required project slug
  --composition <Id>           Required Remotion Composition ID
  --timeline <path>            Path to timeline.json (default: projects/<slug>/04-audio/timeline.json)
  --frames <f1,f2,...>         Explicit comma-separated frame numbers to render
  --out-subdir <name>          Subdirectory under projects/<slug>/草稿/ (default: qa-v1)
  --cols <num>                 Contact sheet columns (default: 4)
  --width <num>                Tile width in pixels (default: 640)
  --help                       Show this help message and exit
`);
}

function parseArgs(argv) {
  const opts = {
    slug: '',
    composition: '',
    timeline: '',
    frames: null,
    outSubdir: 'qa-v1',
    cols: 4,
    width: 640,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--slug') {
      opts.slug = argv[++i] || '';
    } else if (arg === '--composition') {
      opts.composition = argv[++i] || '';
    } else if (arg === '--timeline') {
      opts.timeline = argv[++i] || '';
    } else if (arg === '--frames') {
      opts.frames = (argv[++i] || '')
        .split(',')
        .map((s) => Number.parseInt(s.trim(), 10))
        .filter((n) => Number.isFinite(n) && n >= 0);
    } else if (arg === '--out-subdir') {
      opts.outSubdir = argv[++i] || 'qa-v1';
    } else if (arg === '--cols') {
      opts.cols = Number.parseInt(argv[++i] || '4', 10);
    } else if (arg === '--width') {
      opts.width = Number.parseInt(argv[++i] || '640', 10);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function buildSampleList(opts, durationInFrames) {
  const maxFrame = Math.max(0, durationInFrames - 1);
  const clamp = (f) => Math.max(0, Math.min(maxFrame, f));
  const seen = new Set();
  const samples = [];

  const pushSample = (label, frame) => {
    const clamped = clamp(frame);
    if (seen.has(clamped)) return;
    seen.add(clamped);
    const safeLabel = label.replace(/[^A-Za-z0-9_-]+/g, '-');
    samples.push({ label: safeLabel, frame: clamped });
  };

  if (opts.frames && opts.frames.length > 0) {
    opts.frames.forEach((f, idx) => pushSample(`f${idx + 1}`, f));
    return samples;
  }

  const timelinePath = opts.timeline
    ? path.isAbsolute(opts.timeline)
      ? opts.timeline
      : path.resolve(process.cwd(), opts.timeline)
    : path.join(REPO_ROOT, 'projects', opts.slug, '04-audio', 'timeline.json');

  if (!fs.existsSync(timelinePath)) {
    throw new Error(
      `Timeline not found at ${timelinePath}. Pass --frames or --timeline explicitly.`
    );
  }

  const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8').replace(/^\uFEFF/, ''));
  pushSample('hook', 15);
  for (const scene of timeline.scenes || []) {
    const mid = Math.round(((scene.startFrame ?? 0) + (scene.endFrame ?? 0)) / 2);
    pushSample(scene.id || `scene`, mid);
  }
  return samples;
}

function stitchContactSheet(pngPaths, outputPath, cols, tileWidth) {
  const effectiveCols = Math.max(1, Math.min(cols, pngPaths.length));
  const rows = Math.ceil(pngPaths.length / effectiveCols);
  const args = ['-y'];
  const inputs = [];

  for (let i = 0; i < pngPaths.length; i += 1) {
    args.push('-i', pngPaths[i]);
    inputs.push(`[${i}:v]`);
  }

  const filter = `${inputs.join('')}concat=n=${pngPaths.length}:v=1:a=0,scale=${tileWidth}:-1,tile=${effectiveCols}x${rows}[outv]`;
  args.push('-filter_complex', filter, '-map', '[outv]', '-q:v', '3', outputPath);

  const res = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (res.status !== 0) {
    throw new Error(`ffmpeg contact sheet failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (!opts.slug || !opts.composition) {
    throw new Error('Both --slug and --composition are required.');
  }

  const req = createRequire(path.join(REPO_ROOT, 'package.json'));
  const { bundle } = await import(pathToFileURL(req.resolve('@remotion/bundler')).href);
  const { renderStill, selectComposition } = await import(
    pathToFileURL(req.resolve('@remotion/renderer')).href
  );

  const outDir = path.join(REPO_ROOT, 'projects', opts.slug, '草稿', opts.outSubdir);
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`[qa] Bundling src/index.tsx...`);
  const serveUrl = await bundle({
    entryPoint: path.join(REPO_ROOT, 'src', 'index.tsx'),
  });
  const composition = await selectComposition({
    serveUrl,
    id: opts.composition,
  });

  const samples = buildSampleList(opts, composition.durationInFrames);
  console.log(
    `[qa] Rendering ${samples.length} stills for ${opts.composition} (${composition.durationInFrames} frames)...`
  );

  const pngPaths = [];
  for (let i = 0; i < samples.length; i += 1) {
    const sample = samples[i];
    const num = String(i + 1).padStart(2, '0');
    const filename = `qa-${num}-${sample.label}.png`;
    const outPath = path.join(outDir, filename);
    await renderStill({
      composition,
      serveUrl,
      output: outPath,
      frame: sample.frame,
    });
    pngPaths.push(outPath);
    console.log(`[qa] Rendered ${filename} (frame ${sample.frame})`);
  }

  const sheetPath = path.join(outDir, 'contact-sheet.jpg');
  stitchContactSheet(pngPaths, sheetPath, opts.cols, opts.width);
  console.log(`[done] Contact sheet saved: ${sheetPath}`);
}

main().catch((err) => {
  console.error(`[error] ${err.message}`);
  process.exit(1);
});
