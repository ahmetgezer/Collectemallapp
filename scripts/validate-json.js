const fs = require('fs');
const path = require('path');

function walk(dir, arr) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const d of entries) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) {
      if (
        ['node_modules', '.git', 'coverage', 'android', 'ios', 'build', 'dist', '.expo'].includes(
          d.name
        )
      )
        continue;
      walk(p, arr);
    } else if (p.endsWith('.json')) {
      arr.push(p);
    }
  }
  return arr;
}

const files = walk(process.cwd(), []);
const failures = [];
for (const f of files) {
  try {
    let s = fs.readFileSync(f, 'utf8');
    s = s.replace(/^\uFEFF/, '');
    JSON.parse(s);
  } catch (e) {
    failures.push({ file: f, error: e.message });
  }
}
if (failures.length) {
  console.error('JSON validation failed for files:');
  console.error(JSON.stringify(failures, null, 2));
  process.exit(1);
} else {
  console.log('All JSON files are valid.');
}
