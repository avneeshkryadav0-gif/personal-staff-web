const fs = require('fs');
const path = require('path');

const outFile = 'tier1_bundle.txt';
fs.writeFileSync(outFile, ''); // Clear the file if it exists

function appendFile(filePath) {
  fs.appendFileSync(outFile, `\n\n===== FILE: ${filePath} =====\n`);
  if (fs.existsSync(filePath)) {
    fs.appendFileSync(outFile, fs.readFileSync(filePath, 'utf-8'));
  } else {
    fs.appendFileSync(outFile, '(MISSING)');
  }
}

// 1. Generate the file tree
fs.appendFileSync(outFile, '===== TREE =====\n');
function walk(dir, depth = 0) {
  if (dir.includes('node_modules') || dir.includes('.git') || dir.includes('dist') || dir.includes('build')) return;
  try {
    const files = fs.readdirSync(dir, { withFileTypes: true });
    for (const f of files) {
      if (f.isDirectory()) {
        fs.appendFileSync(outFile, '  '.repeat(depth) + f.name + '/\n');
        walk(path.join(dir, f.name), depth + 1);
      } else {
        fs.appendFileSync(outFile, '  '.repeat(depth) + f.name + '\n');
      }
    }
  } catch (e) {}
}
walk('.');

// 2. Append target files
const filesToBundle = [
  'frontend/package.json',
  'backend/package.json',
  'backend/tsconfig.json',
  'frontend/tsconfig.json',
  'frontend/vite.config.ts',
  'backend/src/index.ts',
  'backend/src/services/aiService.ts',
  'backend/src/services/supabaseClient.ts',
  'database/schema.sql',
  'database/seed.sql'
];

// Add route files if they exist
if (fs.existsSync('backend/src/routes')) {
  const routes = fs.readdirSync('backend/src/routes');
  for (const r of routes) {
    if (fs.statSync(path.join('backend/src/routes', r)).isFile()) {
      filesToBundle.push(`backend/src/routes/${r}`);
    }
  }
}

filesToBundle.forEach(appendFile);

// 3. Append .env with redacted values
const envPath = 'backend/.env';
fs.appendFileSync(outFile, `\n\n===== FILE: ${envPath} (VALUES REDACTED) =====\n`);
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  const redacted = lines.map(line => {
    if (line.includes('=')) {
      const parts = line.split('=');
      return `${parts[0]}=<REDACTED>`;
    }
    return line;
  }).join('\n');
  fs.appendFileSync(outFile, redacted);
} else {
  fs.appendFileSync(outFile, '(MISSING)');
}

console.log(`Wrote ${outFile} (${fs.statSync(outFile).size} bytes). Open it to review, then paste/upload it here!`);