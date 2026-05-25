const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function collectJavaScriptFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJavaScriptFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(fullPath);
    }
  }

  return files;
}

const rootDir = path.resolve(__dirname, '..');
const targetDirs = ['src', 'scripts', 'test'].map((dir) => path.join(rootDir, dir));
const files = targetDirs.flatMap((dir) => (fs.existsSync(dir) ? collectJavaScriptFiles(dir) : []));

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log(`Syntax-checked ${files.length} JavaScript files.`);
