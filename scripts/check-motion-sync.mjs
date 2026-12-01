import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const motionDir = path.join(rootDir, 'src', 'motion');
const indexPath = path.join(motionDir, 'index.ts');
const manifestPath = path.join(motionDir, 'manifest.json');
const readmePath = path.join(motionDir, 'README.md');
const visualizerPath = path.join(rootDir, 'docs', 'motion-visualizer.html');

function fail(errors) {
  console.error('\n[check-motion-sync] FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

const errors = [];

// 1. Parse src/motion/index.ts exports
const indexSrc = fs.readFileSync(indexPath, 'utf8');
const modMatches = [...indexSrc.matchAll(/export\s+\*\s+from\s+['"]\.\/([^'"]+)['"]/g)];
const moduleNames = modMatches.map((m) => m[1]);

if (moduleNames.length === 0) {
  fail(['No barrel re-exports found in src/motion/index.ts']);
}

const themeExports = [];
const symbolExports = [];

for (const mod of moduleNames) {
  const tsxPath = path.join(motionDir, `${mod}.tsx`);
  const tsPath = path.join(motionDir, `${mod}.ts`);
  const resolvedPath = fs.existsSync(tsxPath) ? tsxPath : fs.existsSync(tsPath) ? tsPath : null;
  if (!resolvedPath) {
    errors.push(`Barrel module "./${mod}" could not be resolved to .ts or .tsx`);
    continue;
  }
  const fileName = path.basename(resolvedPath);
  const content = fs.readFileSync(resolvedPath, 'utf8');
  const exportMatches = [...content.matchAll(/^export\s+(?:const|function)\s+([A-Za-z0-9_]+)/gm)];
  for (const m of exportMatches) {
    const name = m[1];
    if (fileName === 'theme.ts') {
      themeExports.push({name, file: fileName});
    } else {
      symbolExports.push({name, file: fileName});
    }
  }
}

// 2. Validate src/motion/manifest.json
if (!fs.existsSync(manifestPath)) {
  errors.push('Missing src/motion/manifest.json');
} else {
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (e) {
    errors.push(`Invalid JSON in src/motion/manifest.json: ${e.message}`);
  }

  if (manifest) {
    const mThemes = new Map((manifest.themes || []).map((t) => [t.name, t]));
    const actualThemeNames = new Set(themeExports.map((t) => t.name));

    for (const t of themeExports) {
      if (!mThemes.has(t.name)) {
        errors.push(`manifest.json themes missing "${t.name}" (from ${t.file})`);
      } else if (mThemes.get(t.name).file !== t.file) {
        errors.push(
          `manifest.json theme "${t.name}" file mismatch: expected "${t.file}", got "${mThemes.get(t.name).file}"`,
        );
      }
    }
    for (const name of mThemes.keys()) {
      if (!actualThemeNames.has(name)) {
        errors.push(`manifest.json has extra theme "${name}" not exported in theme.ts`);
      }
    }

    const mItems = new Map((manifest.items || []).map((it) => [it.name, it]));
    const actualSymbolNames = new Set(symbolExports.map((s) => s.name));

    for (const s of symbolExports) {
      if (!mItems.has(s.name)) {
        errors.push(`manifest.json items missing "${s.name}" (from ${s.file})`);
      } else if (mItems.get(s.name).file !== s.file) {
        errors.push(
          `manifest.json item "${s.name}" file mismatch: expected "${s.file}", got "${mItems.get(s.name).file}"`,
        );
      }
    }
    for (const name of mItems.keys()) {
      if (!actualSymbolNames.has(name)) {
        errors.push(`manifest.json has extra item "${name}" not exported by src/motion/index.ts`);
      }
    }
  }
}

// 3. Validate src/motion/README.md
if (!fs.existsSync(readmePath)) {
  errors.push('Missing src/motion/README.md');
} else {
  const readme = fs.readFileSync(readmePath, 'utf8');
  for (const t of themeExports) {
    if (!readme.includes(`\`${t.name}\``)) {
      errors.push(`src/motion/README.md missing backtick entry for theme \`${t.name}\``);
    }
  }
  for (const s of symbolExports) {
    if (!readme.includes(`\`${s.name}\``)) {
      errors.push(`src/motion/README.md missing backtick entry for \`${s.name}\` (${s.file})`);
    }
  }
}

// 4. Validate docs/motion-visualizer.html
if (!fs.existsSync(visualizerPath)) {
  errors.push('Missing docs/motion-visualizer.html');
} else {
  const html = fs.readFileSync(visualizerPath, 'utf8');
  const catalogBlockMatch = html.match(/const\s+CATALOG\s*=\s*\[([\s\S]*?)\];/);
  if (!catalogBlockMatch) {
    errors.push('Could not locate const CATALOG = [...] in docs/motion-visualizer.html');
  } else {
    const catalogIds = new Set(
      [...catalogBlockMatch[1].matchAll(/\{\s*id:\s*'([^']+)'/g)].map((m) => m[1]),
    );
    const buildStageMatch = html.match(/function\s+buildStage\([\s\S]*?^\s{4}\}/m);
    const stageCases = new Set(
      buildStageMatch
        ? [...buildStageMatch[0].matchAll(/case\s+'([^']+)'\s*:/g)].map((m) => m[1])
        : [],
    );

    const actualSymbolNames = new Set(symbolExports.map((s) => s.name));
    for (const s of symbolExports) {
      if (!catalogIds.has(s.name)) {
        errors.push(`docs/motion-visualizer.html CATALOG missing "${s.name}"`);
      }
      if (!stageCases.has(s.name)) {
        errors.push(`docs/motion-visualizer.html buildStage() missing case '${s.name}'`);
      }
    }

    for (const id of catalogIds) {
      if (id === 'MotionTheme') continue;
      if (!actualSymbolNames.has(id)) {
        errors.push(`docs/motion-visualizer.html CATALOG has stale ID "${id}" not exported by src/motion`);
      }
    }

    for (const t of themeExports) {
      if (!html.includes(t.name)) {
        errors.push(`docs/motion-visualizer.html missing theme "${t.name}"`);
      }
    }
  }
}

if (errors.length > 0) {
  fail(errors);
}

const compCount = symbolExports.filter((s) => !s.name.startsWith('use')).length;
const hookCount = symbolExports.filter((s) => s.name.startsWith('use')).length;
console.log(
  `[check-motion-sync] OK: ${compCount} components, ${hookCount} hooks, ${themeExports.length} themes synced across src/motion/, manifest.json, README.md, and docs/motion-visualizer.html.`,
);
