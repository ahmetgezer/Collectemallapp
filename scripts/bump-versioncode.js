const fs = require('fs');
const path = require('path');

const packageJsonPath = path.join(__dirname, '..', 'package.json');
const appJsonPath = path.join(__dirname, '..', 'app.json');
const androidGradlePath = path.join(__dirname, '..', 'android', 'app', 'build.gradle');

const pkgRaw = fs.readFileSync(packageJsonPath, 'utf8');
const pkg = JSON.parse(pkgRaw);
const versionName = String(pkg.version || '').trim() || '1.0.0';

const raw = fs.readFileSync(appJsonPath, 'utf8');
const appJson = JSON.parse(raw);

if (!appJson.expo) appJson.expo = {};
if (!appJson.expo.android) appJson.expo.android = {};

const gradleRaw = fs.readFileSync(androidGradlePath, 'utf8');
const versionCodeMatch = gradleRaw.match(/versionCode\s+(\d+)/);
const current = versionCodeMatch
  ? Number(versionCodeMatch[1])
  : Number(appJson.expo.android.versionCode);
const next = Number.isFinite(current) ? current + 1 : 1;

const nextGradle = gradleRaw
  .replace(/versionCode\s+\d+/, `versionCode ${next}`)
  .replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);

fs.writeFileSync(androidGradlePath, nextGradle, 'utf8');
appJson.expo.android.versionCode = next;

fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n', 'utf8');
console.log(`android versionCode -> ${next} (versionName ${versionName})`);
