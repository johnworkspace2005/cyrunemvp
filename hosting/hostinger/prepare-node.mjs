// Prepare only the files consumed by the managed Node application.
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const manifest = path => JSON.parse(readFileSync(path, 'utf8'));
const runtime = 'hosting/hostinger/node';
const mailVersion = manifest('package.json').dependencies.nodemailer;
if (manifest(runtime + '/package.json').dependencies.nodemailer !== mailVersion ||
    manifest(runtime + '/package-lock.json').packages['node_modules/nodemailer'].version !== mailVersion) {
  throw Error('Update the Hostinger Nodemailer dependency and lockfile to match the app.');
}

mkdirSync('review', { recursive: true });
const out = mkdtempSync('review/hostinger-node-');
for (const file of [
  'server.js', 'hostinger.json',
  'server/api.mjs', 'server/availability.mjs', 'server/backup.mjs', 'server/delivery.mjs',
  'server/hostinger-node.mjs', 'server/node.mjs', 'server/seo.mjs', 'server/spacemail.mjs',
  'server/storage.mjs', 'server/migrations/0001.sql', 'server/migrations/0002.sql',
  'src/data/agents-data.js', 'src/data/pages.js', 'src/data/editorial.js', 'src/data/enquiries.js', 'src/data/orbit.js', 'src/data/website-policies.js',
]) {
  const target = join(out, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(file, target);
}
for (const file of ['package.json', 'package-lock.json']) {
  copyFileSync(join(runtime, file), join(out, file));
}
cpSync('dist', join(out, 'dist'), { recursive: true });
console.log('Prepared Hostinger Node release in', out);
