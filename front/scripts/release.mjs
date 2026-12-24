// Publie une version : numéro augmenté, APK signé, release GitHub (lancé par npm run release)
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
const code = Number(gradle.match(/versionCode (\d+)/)[1]) + 1;
const [, major, minor] = gradle.match(/versionName "(\d+)\.(\d+)"/);
const name = `${major}.${Number(minor) + 1}`;

writeFileSync(
  GRADLE_FILE,
  gradle.replace(/versionCode \d+/, `versionCode ${code}`).replace(/versionName ".*"/, `versionName "${name}"`),
);

try {
  run('npm run apk:release');
  run(`gh release create v${name} ${OUTPUT}/app-release.apk ${OUTPUT}/version.json --repo ${REPOSITORY} --title "Maylee ${name}" --notes ""`);
} catch {
  writeFileSync(GRADLE_FILE, gradle);
  console.error(`Échec : version ${name} non publiée, numéro de version rétabli.`);
  process.exit(1);
}

console.log(`Version ${name} publiée : Maylee la proposera au prochain démarrage.`);
