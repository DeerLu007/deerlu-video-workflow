#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

function printHelp() {
  console.log(`DeerLu Video Workflow - Environment Preflight Checker

Usage:
  node .agents/skills/deerlu-video-workflow/scripts/check_env.mjs [options]

Options:
  --json       Output machine-readable JSON report (ideal for AI Agents)
  --help       Show this help message and exit
`);
}

function parseArgs(argv) {
  const opts = { json: false, help: false };
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

function runCmd(cmd, args) {
  const res = spawnSync(cmd, args, { encoding: 'utf8', shell: false });
  return {
    ok: res.status === 0,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
    error: res.error ? res.error.message : null,
  };
}

function loadDotEnvMap(envPath) {
  const map = {};
  if (!fs.existsSync(envPath)) return map;
  const raw = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    map[key] = val;
  }
  return map;
}

function getFfmpegInstallHint(platform) {
  if (platform === 'win32') return 'winget install Gyan.FFmpeg';
  if (platform === 'darwin') return 'brew install ffmpeg';
  return 'sudo apt update && sudo apt install -y ffmpeg';
}

function checkNode() {
  const version = process.versions.node;
  const major = Number.parseInt(version.split('.')[0], 10);
  const ok = Number.isFinite(major) && major >= 18;
  return {
    id: 'node',
    label: 'Node.js (>= 18)',
    status: ok ? 'ok' : 'missing',
    autoInstallable: false,
    detail: `v${version}`,
    fixCommand: ok ? null : 'Install Node.js >= 18 LTS from https://nodejs.org/',
  };
}

function checkBinary(id, label, bin, platform) {
  const res = runCmd(bin, ['-version']);
  const firstLine = res.stdout.split(/\r?\n/)[0] || '';
  return {
    id,
    label,
    status: res.ok ? 'ok' : 'missing',
    autoInstallable: true,
    detail: res.ok ? firstLine : `${bin} not found in PATH`,
    fixCommand: res.ok ? null : getFfmpegInstallHint(platform),
  };
}

function checkRemotionPackages() {
  const requiredPkgs = [
    'remotion',
    '@remotion/cli',
    '@remotion/bundler',
    '@remotion/renderer',
    'react',
  ];
  const missing = requiredPkgs.filter(
    (pkg) => !fs.existsSync(path.join(REPO_ROOT, 'node_modules', ...pkg.split('/'), 'package.json'))
  );
  const ok = missing.length === 0;
  let version = '';
  if (ok) {
    try {
      const pkgJson = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, 'node_modules', 'remotion', 'package.json'), 'utf8')
      );
      version = `remotion@${pkgJson.version}`;
    } catch {
      version = 'installed';
    }
  }
  const npmCmd = process.platform === 'win32' ? 'npm.cmd install' : 'npm install';
  return {
    id: 'remotion_packages',
    label: 'Remotion & npm dependencies',
    status: ok ? 'ok' : 'missing',
    autoInstallable: true,
    detail: ok ? version : `Missing: ${missing.join(', ')}`,
    fixCommand: ok ? null : npmCmd,
  };
}

function checkRemotionBrowser(remotionInstalled) {
  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  if (!remotionInstalled) {
    return {
      id: 'remotion_browser',
      label: 'Remotion Headless Browser',
      status: 'missing',
      autoInstallable: true,
      detail: 'Skipped until npm dependencies are installed',
      fixCommand: `${npxCmd} remotion browser ensure`,
    };
  }
  // Check common Remotion browser cache directory inside node_modules/.remotion
  const cacheDir = path.join(REPO_ROOT, 'node_modules', '.remotion', 'chrome-headless-shell');
  const hasLocalCache = fs.existsSync(cacheDir) && fs.readdirSync(cacheDir).length > 0;
  return {
    id: 'remotion_browser',
    label: 'Remotion Headless Browser',
    status: hasLocalCache ? 'ok' : 'warn',
    autoInstallable: true,
    detail: hasLocalCache
      ? 'Cached in node_modules/.remotion/'
      : 'Not pre-cached yet (auto-downloads on first render, or run fixCommand now)',
    fixCommand: hasLocalCache ? null : `${npxCmd} remotion browser ensure`,
  };
}

function checkEnvFile() {
  const envPath = path.join(REPO_ROOT, '.env');
  const examplePath = path.join(REPO_ROOT, '.env.example');
  const exists = fs.existsSync(envPath);
  if (!exists) {
    const copyCmd =
      process.platform === 'win32'
        ? 'Copy-Item .env.example .env'
        : 'cp .env.example .env';
    return {
      id: 'env_file',
      label: '.env configuration file',
      status: 'missing',
      autoInstallable: fs.existsSync(examplePath),
      detail: '.env not found at repo root',
      fixCommand: fs.existsSync(examplePath) ? copyCmd : 'Create .env with ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID',
    };
  }
  const envMap = loadDotEnvMap(envPath);
  const apiKey = process.env.ELEVENLABS_API_KEY || envMap.ELEVENLABS_API_KEY || '';
  const voiceId = process.env.ELEVENLABS_VOICE_ID || envMap.ELEVENLABS_VOICE_ID || '';
  const missingKeys = [];
  if (!apiKey || apiKey.includes('your_elevenlabs_api_key')) missingKeys.push('ELEVENLABS_API_KEY');
  if (!voiceId || voiceId.includes('your_elevenlabs_voice_id')) missingKeys.push('ELEVENLABS_VOICE_ID');

  if (missingKeys.length > 0) {
    return {
      id: 'env_file',
      label: 'ElevenLabs API credentials (.env)',
      status: 'needs_user_input',
      autoInstallable: false,
      detail: `Unconfigured keys (required for Stage 4 TTS): ${missingKeys.join(', ')}`,
      fixCommand: 'Ask user to fill ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env',
    };
  }
  return {
    id: 'env_file',
    label: 'ElevenLabs API credentials (.env)',
    status: 'ok',
    autoInstallable: false,
    detail: 'ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID configured',
    fixCommand: null,
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const platform = os.platform();
  const nodeCheck = checkNode();
  const ffmpegCheck = checkBinary('ffmpeg', 'FFmpeg', 'ffmpeg', platform);
  const ffprobeCheck = checkBinary('ffprobe', 'FFprobe', 'ffprobe', platform);
  const remotionCheck = checkRemotionPackages();
  const browserCheck = checkRemotionBrowser(remotionCheck.status === 'ok');
  const envCheck = checkEnvFile();

  const checks = [nodeCheck, ffmpegCheck, ffprobeCheck, remotionCheck, browserCheck, envCheck];
  const blockingIssues = checks.filter((c) => c.status === 'missing');
  const userInputsNeeded = checks.filter((c) => c.status === 'needs_user_input');
  const warnings = checks.filter((c) => c.status === 'warn');
  const allReady = blockingIssues.length === 0 && userInputsNeeded.length === 0;

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          platform,
          repoRoot: REPO_ROOT,
          allReady,
          blockingCount: blockingIssues.length,
          userInputCount: userInputsNeeded.length,
          warningCount: warnings.length,
          checks,
        },
        null,
        2
      )
    );
  } else {
    console.log(`DeerLu Video Workflow - Environment Check (${platform})\n`);
    for (const c of checks) {
      const icon =
        c.status === 'ok'
          ? '[OK]  '
          : c.status === 'warn'
          ? '[WARN]'
          : c.status === 'needs_user_input'
          ? '[USER]'
          : '[MISS]';
      console.log(`${icon} ${c.label}: ${c.detail}`);
      if (c.fixCommand) {
        const tag = c.autoInstallable ? 'auto-fix' : 'action';
        console.log(`       -> (${tag}) ${c.fixCommand}`);
      }
    }
    console.log('');
    if (allReady) {
      console.log('[done] Environment is ready for deerlu-video-workflow.');
    } else {
      console.log(
        `[summary] missing=${blockingIssues.length}, needs_user_input=${userInputsNeeded.length}, warnings=${warnings.length}`
      );
    }
  }

  if (blockingIssues.length > 0) {
    process.exit(1);
  }
}

try {
  main();
} catch (err) {
  console.error(`[error] ${err.message}`);
  process.exit(1);
}
