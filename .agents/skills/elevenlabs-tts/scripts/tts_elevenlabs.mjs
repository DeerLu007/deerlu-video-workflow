#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

const DEFAULT_VOICE_ID = '';
const DEFAULT_MODEL_ID = 'eleven_v4';
const DEFAULT_OUTPUT_FORMAT = 'mp3_44100_128';
const DEFAULT_FPS = 30;
const DEFAULT_GAP_MS = 280;
const DEFAULT_SPEED = 1.0;

function printHelp() {
  console.log(`ElevenLabs TTS + Timestamps Builder

Usage:
  node .agents/skills/elevenlabs-tts/scripts/tts_elevenlabs.mjs [options]

Options:
  --help                   Show this help message and exit
  --list-models            List available ElevenLabs models from /v1/models
  --input <path>           Path to narration.json
  --out-dir <path>         Output directory (per-scene .mp3, timestamps, timeline.json)
  --public-dir <path>      Optional mirror directory for Remotion staticFile()
  --voice-id <id>          Override voice ID (default: env or ${DEFAULT_VOICE_ID})
  --model-id <id>          Override model ID (default: env or ${DEFAULT_MODEL_ID})
  --output-format <fmt>    Override output format (default: env or ${DEFAULT_OUTPUT_FORMAT})
  --fps <num>              Video FPS for frame calculations (default: ${DEFAULT_FPS})
  --gap-ms <num>           Default silence gap between scenes in ms (default: ${DEFAULT_GAP_MS})
  --speed <num>            Playback speed multiplier via ffmpeg atempo (0.5-2.0, default: ${DEFAULT_SPEED})
  --only <id1,id2>         Regenerate only the specified scene IDs
  --force                  Bypass cache and force re-synthesis for selected scenes
  --dry-run                Validate narration.json and inspect cache/char count without API calls
`);
}

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
}

function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env) || process.env[key] === '') {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  const opts = {
    help: false,
    listModels: false,
    input: null,
    outDir: null,
    publicDir: null,
    voiceId: null,
    modelId: null,
    outputFormat: null,
    fps: DEFAULT_FPS,
    gapMs: DEFAULT_GAP_MS,
    speed: DEFAULT_SPEED,
    only: null,
    force: false,
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--list-models') {
      opts.listModels = true;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--input') {
      opts.input = argv[++i];
    } else if (arg === '--out-dir') {
      opts.outDir = argv[++i];
    } else if (arg === '--public-dir') {
      opts.publicDir = argv[++i];
    } else if (arg === '--voice-id') {
      opts.voiceId = argv[++i];
    } else if (arg === '--model-id') {
      opts.modelId = argv[++i];
    } else if (arg === '--output-format') {
      opts.outputFormat = argv[++i];
    } else if (arg === '--fps') {
      opts.fps = Number(argv[++i]);
    } else if (arg === '--gap-ms') {
      opts.gapMs = Number(argv[++i]);
    } else if (arg === '--speed') {
      opts.speed = Number(argv[++i]);
    } else if (arg === '--only') {
      const val = argv[++i] || '';
      opts.only = new Set(val.split(',').map((s) => s.trim()).filter(Boolean));
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function resolveUserPath(p) {
  return path.isAbsolute(p) ? p : path.resolve(process.cwd(), p);
}

function computeHash(payload) {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

function probeDurationSec(filePath) {
  const res = spawnSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      filePath,
    ],
    { encoding: 'utf8' }
  );
  if (res.status === 0) {
    const parsed = Number.parseFloat((res.stdout || '').trim());
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return null;
}

function parseAlignment(apiJson) {
  const alignment = apiJson.alignment || apiJson.normalized_alignment;
  if (
    !alignment ||
    !Array.isArray(alignment.characters) ||
    !Array.isArray(alignment.character_start_times_seconds) ||
    !Array.isArray(alignment.character_end_times_seconds)
  ) {
    return { chars: [], tokens: [] };
  }

  const chars = alignment.characters.map((char, idx) => ({
    char,
    startSec: Number((alignment.character_start_times_seconds[idx] ?? 0).toFixed(4)),
    endSec: Number((alignment.character_end_times_seconds[idx] ?? 0).toFixed(4)),
  }));

  const tokens = [];
  let asciiBuf = '';
  let asciiStart = 0;
  let asciiEnd = 0;
  let asciiStartIdx = -1;

  const isAsciiWordChar = (ch) => /^[A-Za-z0-9_.\-+'’]$/.test(ch);
  const isWhitespace = (ch) => /^\s+$/.test(ch);

  const flushAscii = (endIdx) => {
    if (!asciiBuf) return;
    tokens.push({
      text: asciiBuf,
      startSec: Number(asciiStart.toFixed(4)),
      endSec: Number(asciiEnd.toFixed(4)),
      startCharIndex: asciiStartIdx,
      endCharIndex: endIdx,
    });
    asciiBuf = '';
    asciiStartIdx = -1;
  };

  for (let i = 0; i < chars.length; i += 1) {
    const c = chars[i];
    if (isAsciiWordChar(c.char)) {
      if (!asciiBuf) {
        asciiStart = c.startSec;
        asciiStartIdx = i;
      }
      asciiBuf += c.char;
      asciiEnd = c.endSec;
    } else {
      flushAscii(i - 1);
      if (!isWhitespace(c.char)) {
        tokens.push({
          text: c.char,
          startSec: c.startSec,
          endSec: c.endSec,
          startCharIndex: i,
          endCharIndex: i,
        });
      }
    }
  }
  flushAscii(chars.length - 1);

  return { chars, tokens };
}

function validateNarration(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('narration.json must be a JSON object.');
  }
  if (!Array.isArray(data.scenes) || data.scenes.length === 0) {
    throw new Error('narration.json must contain a non-empty "scenes" array.');
  }
  const seenIds = new Set();
  for (let i = 0; i < data.scenes.length; i += 1) {
    const s = data.scenes[i];
    if (!s || typeof s !== 'object') {
      throw new Error(`scenes[${i}] must be an object.`);
    }
    if (!s.id || typeof s.id !== 'string' || !/^[A-Za-z0-9_-]+$/.test(s.id)) {
      throw new Error(`scenes[${i}].id must match /^[A-Za-z0-9_-]+$/ (got: ${JSON.stringify(s.id)}).`);
    }
    if (seenIds.has(s.id)) {
      throw new Error(`Duplicate scene id found: ${s.id}`);
    }
    seenIds.add(s.id);
    const displayText = typeof s.displayText === 'string' ? s.displayText.trim() : '';
    const ttsText = typeof s.ttsText === 'string' ? s.ttsText.trim() : '';
    if (!displayText && !ttsText) {
      throw new Error(`Scene "${s.id}" must have displayText or ttsText.`);
    }
  }
}

async function listModels(apiKey) {
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is missing. Set it in .env or environment.');
  }
  const resp = await fetch('https://api.elevenlabs.io/v1/models', {
    headers: { 'xi-api-key': apiKey },
  });
  const text = await resp.text();
  if (!resp.ok) {
    throw new Error(`ElevenLabs /v1/models failed (${resp.status}): ${text}`);
  }
  const models = JSON.parse(text);
  console.log(`Found ${models.length} models:\n`);
  for (const m of models) {
    const ttsTag = m.can_do_text_to_speech ? 'TTS' : 'non-TTS';
    console.log(`- ${m.model_id} | ${m.name} [${ttsTag}]`);
  }
}

async function synthesizeScene({ apiKey, voiceId, modelId, outputFormat, ttsText, voiceSettings }) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId
  )}/with-timestamps?output_format=${encodeURIComponent(outputFormat)}`;
  const body = {
    text: ttsText,
    model_id: modelId,
  };
  if (voiceSettings && typeof voiceSettings === 'object') {
    body.voice_settings = voiceSettings;
  }

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const rawText = await resp.text();
  if (!resp.ok) {
    const hint =
      resp.status === 400 || resp.status === 422
        ? '\nHint: Run with --list-models to verify available model_id values on your account.'
        : '';
    throw new Error(`ElevenLabs API error (${resp.status}): ${rawText}${hint}`);
  }
  return JSON.parse(rawText);
}

function applyTempo(srcMp3Path, dstMp3Path, speed) {
  const res = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      srcMp3Path,
      '-filter:a',
      `atempo=${speed}`,
      '-c:a',
      'libmp3lame',
      '-b:a',
      '128k',
      dstMp3Path,
    ],
    { encoding: 'utf8' }
  );
  if (res.status !== 0) {
    throw new Error(`ffmpeg atempo failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
  }
}

function mergeSceneAudio(sceneItems, mergedMp3Path) {
  const args = ['-y'];
  const filterParts = [];
  const concatInputs = [];

  for (let i = 0; i < sceneItems.length; i += 1) {
    const item = sceneItems[i];
    args.push('-i', item.activeMp3Path || item.mp3Path);
    filterParts.push(`[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo[a${i}]`);
    concatInputs.push(`[a${i}]`);

    if (item.pauseAfterMs > 0) {
      const pauseSec = (item.pauseAfterMs / 1000).toFixed(4);
      filterParts.push(
        `anullsrc=r=44100:cl=stereo,atrim=duration=${pauseSec}[sil${i}]`
      );
      concatInputs.push(`[sil${i}]`);
    }
  }

  filterParts.push(`${concatInputs.join('')}concat=n=${concatInputs.length}:v=0:a=1[outa]`);
  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[outa]',
    '-c:a',
    'libmp3lame',
    '-b:a',
    '128k',
    mergedMp3Path
  );

  const res = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (res.status !== 0) {
    throw new Error(`ffmpeg merge failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
  }
}

async function main() {
  loadDotEnv(path.join(REPO_ROOT, '.env'));
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help) {
    printHelp();
    return;
  }

  const apiKey = process.env.ELEVENLABS_API_KEY || '';

  if (opts.listModels) {
    await listModels(apiKey);
    return;
  }

  if (!opts.input || !opts.outDir) {
    throw new Error('Both --input and --out-dir are required (unless using --help or --list-models).');
  }
  if (!Number.isFinite(opts.fps) || opts.fps <= 0) {
    throw new Error('--fps must be a positive number.');
  }
  if (!Number.isFinite(opts.gapMs) || opts.gapMs < 0) {
    throw new Error('--gap-ms must be a non-negative number.');
  }
  if (!Number.isFinite(opts.speed) || opts.speed < 0.5 || opts.speed > 2.0) {
    throw new Error('--speed must be a number between 0.5 and 2.0.');
  }

  const inputPath = resolveUserPath(opts.input);
  const outDir = resolveUserPath(opts.outDir);
  const publicDir = opts.publicDir ? resolveUserPath(opts.publicDir) : null;

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const narration = readJsonFile(inputPath);
  validateNarration(narration);

  const voiceId = opts.voiceId || narration.voiceId || process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
  const modelId = opts.modelId || narration.modelId || process.env.ELEVENLABS_MODEL_ID || DEFAULT_MODEL_ID;
  const outputFormat =
    opts.outputFormat || narration.outputFormat || process.env.ELEVENLABS_OUTPUT_FORMAT || DEFAULT_OUTPUT_FORMAT;
  const defaultGapMs =
    typeof narration.gapMs === 'number' && narration.gapMs >= 0 ? narration.gapMs : opts.gapMs;

  const cachePath = path.join(outDir, '.tts-cache.json');
  const cache = fs.existsSync(cachePath) ? readJsonFile(cachePath) : {};

  let totalChars = 0;
  let missCount = 0;
  let hitCount = 0;

  const planned = narration.scenes.map((scene, index) => {
    const displayText = (scene.displayText || scene.ttsText || '').trim();
    const ttsText = (scene.ttsText || scene.displayText || '').trim();
    const sceneVoiceId = scene.voiceId || voiceId;
    const sceneModelId = scene.modelId || modelId;
    const voiceSettings = scene.voiceSettings || narration.voiceSettings || null;
    const isLast = index === narration.scenes.length - 1;
    const pauseAfterMs = isLast
      ? 0
      : typeof scene.pauseAfterMs === 'number' && scene.pauseAfterMs >= 0
      ? scene.pauseAfterMs
      : defaultGapMs;

    const mp3Path = path.join(outDir, `${scene.id}.mp3`);
    const tsPath = path.join(outDir, `${scene.id}.timestamps.json`);
    const hash = computeHash({
      ttsText,
      voiceId: sceneVoiceId,
      modelId: sceneModelId,
      outputFormat,
      voiceSettings,
    });

    const selectedByOnly = !opts.only || opts.only.has(scene.id);
    const cacheValid =
      !opts.force &&
      cache[scene.id] === hash &&
      fs.existsSync(mp3Path) &&
      fs.existsSync(tsPath);

    const needsSynthesis = selectedByOnly && !cacheValid;
    if (needsSynthesis) {
      missCount += 1;
      totalChars += ttsText.length;
    } else if (cacheValid) {
      hitCount += 1;
    }

    return {
      id: scene.id,
      displayText,
      ttsText,
      voiceId: sceneVoiceId,
      modelId: sceneModelId,
      voiceSettings,
      pauseAfterMs,
      mp3Path,
      tsPath,
      hash,
      selectedByOnly,
      cacheValid,
      needsSynthesis,
    };
  });

  if (opts.dryRun) {
    console.log(
      `[dry-run] Validated ${planned.length} scenes | voice=${voiceId} | model=${modelId} | format=${outputFormat}`
    );
    console.log(
      `[dry-run] Cache hits: ${hitCount}, To synthesize: ${missCount} (${totalChars} chars)`
    );
    for (const item of planned) {
      const status = item.needsSynthesis ? 'SYNTH' : item.cacheValid ? 'CACHED' : 'SKIP(--only)';
      console.log(`  - ${item.id} [${status}] (${item.ttsText.length} chars, pauseAfterMs=${item.pauseAfterMs})`);
    }
    return;
  }

  if (missCount > 0 && !apiKey) {
    throw new Error('ELEVENLABS_API_KEY is missing. Set it in .env or environment.');
  }
  if (missCount > 0 && (!voiceId || voiceId === 'your_elevenlabs_voice_id_here')) {
    throw new Error(
      'ELEVENLABS_VOICE_ID is missing. Set it in .env, narration.json ("voiceId"), or pass --voice-id <id>.'
    );
  }

  fs.mkdirSync(outDir, { recursive: true });

  for (const item of planned) {
    if (!item.needsSynthesis) {
      if (!fs.existsSync(item.mp3Path) || !fs.existsSync(item.tsPath)) {
        throw new Error(
          `Scene "${item.id}" was skipped via --only, but cached artifacts are missing (${item.mp3Path}).`
        );
      }
      console.log(`[cached] ${item.id}`);
      continue;
    }

    console.log(`[synth] ${item.id} (${item.ttsText.length} chars, model=${item.modelId})...`);
    const apiJson = await synthesizeScene({
      apiKey,
      voiceId: item.voiceId,
      modelId: item.modelId,
      outputFormat,
      ttsText: item.ttsText,
      voiceSettings: item.voiceSettings,
    });

    if (!apiJson.audio_base64) {
      throw new Error(`No audio_base64 returned for scene "${item.id}".`);
    }
    fs.writeFileSync(item.mp3Path, Buffer.from(apiJson.audio_base64, 'base64'));

    const { chars, tokens } = parseAlignment(apiJson);
    const maxCharEnd = chars.length > 0 ? chars[chars.length - 1].endSec : 0;
    const probed = probeDurationSec(item.mp3Path);
    const durationSec = Number((probed ?? maxCharEnd).toFixed(4));

    const tsPayload = {
      id: item.id,
      voiceId: item.voiceId,
      modelId: item.modelId,
      displayText: item.displayText,
      ttsText: item.ttsText,
      durationSec,
      chars,
      tokens,
    };
    fs.writeFileSync(item.tsPath, JSON.stringify(tsPayload, null, 2), 'utf8');
    cache[item.id] = item.hash;
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
  }

  const tempFiles = [];
  for (const item of planned) {
    if (opts.speed !== 1) {
      const tempoPath = path.join(outDir, `${item.id}.tempo.mp3`);
      applyTempo(item.mp3Path, tempoPath, opts.speed);
      item.activeMp3Path = tempoPath;
      tempFiles.push(tempoPath);
    } else {
      item.activeMp3Path = item.mp3Path;
    }
  }

  const mergedMp3Path = path.join(outDir, 'narration-full.mp3');
  console.log(`[merge] Building ${mergedMp3Path} (speed=${opts.speed}x)...`);
  mergeSceneAudio(planned, mergedMp3Path);

  let cursorSec = 0;
  const timelineScenes = [];
  for (const item of planned) {
    const tsData = readJsonFile(item.tsPath);
    const probed = probeDurationSec(item.activeMp3Path);
    const rawDurationSec = tsData.durationSec ?? 0;
    const durationSec = Number((probed ?? rawDurationSec / opts.speed).toFixed(4));
    const startSec = Number(cursorSec.toFixed(4));
    const endSec = Number((startSec + durationSec).toFixed(4));
    const startFrame = Math.round(startSec * opts.fps);
    const endFrame = Math.round(endSec * opts.fps);

    const mappedTokens = (tsData.tokens || []).map((t) => {
      const localStart = Number(Math.min(durationSec, t.startSec / opts.speed).toFixed(4));
      const localEnd = Number(Math.min(durationSec, t.endSec / opts.speed).toFixed(4));
      const globalStartSec = Number((startSec + localStart).toFixed(4));
      const globalEndSec = Number((startSec + localEnd).toFixed(4));
      return {
        text: t.text,
        startSec: localStart,
        endSec: localEnd,
        globalStartSec,
        globalEndSec,
        globalStartFrame: Math.round(globalStartSec * opts.fps),
        globalEndFrame: Math.round(globalEndSec * opts.fps),
      };
    });

    timelineScenes.push({
      id: item.id,
      audioFile: `${item.id}.mp3`,
      displayText: item.displayText,
      ttsText: item.ttsText,
      startSec,
      endSec,
      durationSec,
      pauseAfterMs: item.pauseAfterMs,
      startFrame,
      endFrame,
      durationFrames: Math.max(1, endFrame - startFrame),
      tokens: mappedTokens,
    });

    cursorSec = endSec + item.pauseAfterMs / 1000;
  }

  const mergedDurationSec = probeDurationSec(mergedMp3Path) ?? Number(cursorSec.toFixed(4));
  const totalFrames = Math.ceil(mergedDurationSec * opts.fps);

  const timeline = {
    fps: opts.fps,
    speed: opts.speed,
    voiceId,
    modelId,
    outputFormat,
    totalDurationSec: Number(mergedDurationSec.toFixed(4)),
    totalFrames,
    scenes: timelineScenes,
  };

  const timelinePath = path.join(outDir, 'timeline.json');
  fs.writeFileSync(timelinePath, JSON.stringify(timeline, null, 2), 'utf8');
  console.log(`[done] Timeline written: ${timelinePath} (${timeline.totalDurationSec}s, ${totalFrames} frames @ ${opts.fps}fps)`);

  if (publicDir) {
    fs.mkdirSync(publicDir, { recursive: true });
    fs.copyFileSync(mergedMp3Path, path.join(publicDir, 'narration-full.mp3'));
    fs.copyFileSync(timelinePath, path.join(publicDir, 'timeline.json'));
    for (const item of planned) {
      fs.copyFileSync(item.activeMp3Path, path.join(publicDir, `${item.id}.mp3`));
    }
    console.log(`[mirror] Copied audio and timeline.json to ${publicDir}`);
  }

  for (const tmp of tempFiles) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

main().catch((err) => {
  console.error(`[error] ${err.message}`);
  process.exitCode = 1;
});
