#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');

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
console.log(`Built ${outPath} (${html.length} bytes)`);
