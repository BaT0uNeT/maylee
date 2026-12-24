// Publie une version sur GitHub : npm run release [numéro]
// --apk : la partie Android a changé, l'APK doit être réinstallé
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const REPOSITORY = 'BaT0uNeT/maylee';
const GRADLE_FILE = 'android/app/build.gradle';
const OUTPUT = 'android/app/build/outputs/apk/release';

const run = (command) => execSync(command, { stdio: 'inherit' });

try {
  execSync('gh auth status', { stdio: 'ignore' });
} catch {
  console.error('GitHub CLI absent ou non connecté : installer gh, puis lancer « gh auth login ».');
  process.exit(1);
}

const gradle = readFileSync(GRADLE_FILE, 'utf8');
const withApk = process.argv.includes('--apk');
const code = Number(gradle.match(/versionCode (\d+)/)[1]) + (withApk ? 1 : 0);
const current = gradle.match(/versionName "(.+)"/)[1];
const name =
  process.argv.slice(2).find((arg) => arg !== '--apk') ?? current.replace(/\d+$/, (last) => Number(last) + 1);

if (!/^\d+(\.\d+){1,2}$/.test(name) || name.localeCompare(current, undefined, { numeric: true }) <= 0) {
  console.error(`Version « ${name} » refusée : attendu un numéro comme 2.0 ou 1.4.1, plus grand que ${current}.`);
  process.exit(1);
}

writeFileSync(
  GRADLE_FILE,
  gradle.replace(/versionCode \d+/, `versionCode ${code}`).replace(/versionName ".*"/, `versionName "${name}"`),
);

try {
  run('npm run apk:release');
  const files = ['app-release.apk', 'version.json', 'www.zip'].map((file) => `${OUTPUT}/${file}`).join(' ');
  run(`gh release create v${name} ${files} --repo ${REPOSITORY} --title "Maylee ${name}" --notes ""`);
} catch {
  writeFileSync(GRADLE_FILE, gradle);
  console.error(`Échec : version ${name} non publiée, numéro de version rétabli.`);
  process.exit(1);
}

console.log(
  withApk
    ? `Version ${name} publiée : Maylee proposera l'APK à la prochaine ouverture.`
    : `Version ${name} publiée : Maylee l'installera toute seule à la prochaine ouverture.`,
);
