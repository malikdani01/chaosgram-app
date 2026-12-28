// Ammar ke liye asaan system:
// - Splash badalni ho: repo ke assets/Splash.png ko badal do
// - Icon badalna ho:   repo ke icons/app-512.png ko badal do
// - Naam badalna ho:   apk/app-name.txt mein naam likh do
// Commit karte hi GitHub Actions ye script chala kar nayi APK bana deti hai.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const apkDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = join(apkDir, '..');
const resDir = join(apkDir, 'android/app/src/main/res');
const name = readFileSync(join(apkDir, 'app-name.txt'), 'utf8').trim() || 'Chaosgram';

// 1) Splash: assets/Splash.png -> har density ke liye drawable
const splashSrc = join(repoDir, 'assets/Splash.png');
const splashSizes = {
  'drawable-port-mdpi': [320, 480],
  'drawable-port-hdpi': [480, 800],
  'drawable-port-xhdpi': [720, 1280],
  'drawable-port-xxhdpi': [960, 1600],
  'drawable-port-xxxhdpi': [1280, 1920],
  'drawable': [720, 1280],
  'drawable-land-mdpi': [480, 320],
  'drawable-land-hdpi': [800, 480],
  'drawable-land-xhdpi': [1280, 720],
  'drawable-land-xxhdpi': [1600, 960],
  'drawable-land-xxxhdpi': [1920, 1280],
};
for (const [folder, [w, h]] of Object.entries(splashSizes)) {
  const dir = join(resDir, folder);
  mkdirSync(dir, { recursive: true });
  await sharp(splashSrc).resize(w, h, { fit: 'cover' }).png().toFile(join(dir, 'splash.png'));
}
mkdirSync(join(apkDir, 'www'), { recursive: true });
copyFileSync(splashSrc, join(apkDir, 'www/Splash.png'));

// 2) Icon: icons/app-512.png -> mipmap har density (adaptive + legacy + round)
const iconSrc = join(repoDir, 'icons/app-512.png');
const iconSizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [density, size] of Object.entries(iconSizes)) {
  const dir = join(resDir, `mipmap-${density}`);
  mkdirSync(dir, { recursive: true });
  for (const file of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
    await sharp(iconSrc).resize(size, size, { fit: 'cover' }).png().toFile(join(dir, file));
  }
}

// 3) Naam: apk/app-name.txt -> strings.xml + capacitor config
const stringsPath = join(resDir, 'values/strings.xml');
if (existsSync(stringsPath)) {
  let s = readFileSync(stringsPath, 'utf8');
  s = s.replace(/(<string name="app_name">)[^<]*(<\/string>)/, `$1${name}$2`);
  s = s.replace(/(<string name="title_activity_main">)[^<]*(<\/string>)/, `$1${name}$2`);
  writeFileSync(stringsPath, s);
}
const cfgPath = join(apkDir, 'capacitor.config.json');
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
cfg.appName = name;
writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');

// 4) Version: Actions run number se versionCode barhta rehta hai
const run = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10);
const gradlePath = join(apkDir, 'android/app/build.gradle');
if (existsSync(gradlePath)) {
  let g = readFileSync(gradlePath, 'utf8');
  g = g.replace(/versionCode \d+/, `versionCode ${run}`);
  g = g.replace(/versionName "[^"]*"/, `versionName "1.0.${run}"`);
  writeFileSync(gradlePath, g);
}
console.log(`prepare-android: name=${name} versionCode=${run} splash+icon synced`);
