#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
let css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');

// Helper: convert local asset path to inline base64 data URI for zero-dependency play.html
function toDataUri(relPath) {
  const full = path.join(dir, relPath);
  const ext = path.extname(relPath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
  const b64 = fs.readFileSync(full).toString('base64');
  return `data:${mime};base64,${b64}`;
}

// Inline any url('assets/...') inside CSS
css = css.replace(/url\(['"]?(assets\/[^'")]+)['"]?\)/g, (_, relPath) => {
  return `url('${toDataUri(relPath)}')`;
});

// Build inline icon map so tiles.js seamlessly uses inlined base64 images inside play.html
const iconsDir = path.join(dir, 'assets', 'icons');
const iconDataMap = {};
if (fs.existsSync(iconsDir)) {
  for (const file of fs.readdirSync(iconsDir)) {
    if (/\.(png|jpe?g|webp)$/i.test(file)) {
      const id = file.replace(/\.[^.]+$/, '');
      iconDataMap[id] = toDataUri(`assets/icons/${file}`);
    }
  }
}

// Order matters: tiles.js must precede medals.js and levelGen.js
const files = [
  'js/ranking.js',
  'js/tiles.js',
  'js/audio.js',
  'js/medals.js',
  'js/levelGen.js',
  'js/game.js',
];

const bundle = files
  .map((f) => {
    let code = fs.readFileSync(path.join(dir, f), 'utf8');
    code = code.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
    code = code.replace(/^export\s+(?=(const|let|var|function|class)\s)/gm, '');
    if (f === 'js/tiles.js') {
      code = `const INLINE_ICON_MAP = ${JSON.stringify(iconDataMap)};\n` + code;
      code = code.replace(
        'return `<img class="tile-art" src="assets/icons/${id}.png" alt="${name}" draggable="false" />`;',
        'const src = INLINE_ICON_MAP[id] || `assets/icons/${id}.png`;\n  return `<img class="tile-art" src="${src}" alt="${name}" draggable="false" />`;'
      );
    }
    return `// --- ${f} ---\n${code}`;
  })
  .join('\n\n');

const wrappedJs = `(function() {\n${bundle}\n})();`;

html = html.replace(
  '<link rel="stylesheet" href="styles.css" />',
  `<style>\n${css}\n</style>`
);
html = html.replace(
  '<script type="module" src="js/game.js"></script>',
  `<script>\n${wrappedJs}\n</script>`
);

const outPath = path.join(dir, 'play.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built ${outPath} (${(html.length / 1024).toFixed(1)} KB, ${Object.keys(iconDataMap).length} inline PNG icons)`);
