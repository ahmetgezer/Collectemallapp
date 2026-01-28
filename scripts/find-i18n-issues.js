const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'src');

const JS_EXT = ['.js', '.jsx', '.ts', '.tsx'];

function walk(dir) {
  const res = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === '.git' || name === 'dist') continue;
      res.push(...walk(full));
    } else {
      if (JS_EXT.includes(path.extname(name))) res.push(full);
    }
  }
  return res;
}

function looksLikeUiString(line) {
  // Heuristic: a quoted string of reasonable length without i18n usage
  if (!/['\"`].{2,}['\"`]/.test(line)) return false;
  if (line.includes("t('(") || line.includes('i18n.t') || line.includes('t("')) return false;
  // Avoid import/export and object keys
  if (/import\s|export\s|:\s*['\"`]/.test(line)) return false;
  // Avoid console/log/debug
  if (/console\./.test(line)) return false;
  // Avoid comments
  if (/^\s*\/\/.*/.test(line)) return false;
  return true;
}

const files = walk(srcDir);
let found = 0;
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (looksLikeUiString(line)) {
      // Check if the string appears inside JSX/React Text context by looking nearby
      const context = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 3)).join('\n');
      if (/\<Text|\>|\<Button|<Pressable|<View|<TextInput|</.test(context)) {
        console.log(`${file}:${i + 1}: ${line.trim()}`);
        found += 1;
      }
    }
  }
}

if (found === 0) {
  console.log('No obvious i18n issues found.');
  process.exit(0);
}
console.log('\nPotential raw UI strings found. Please inspect the lines above.');
process.exit(2);
