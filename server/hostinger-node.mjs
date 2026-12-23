// For a managed Hostinger server. Bundle hostinger.json beside package.json.
// The domain is fixed at packaging time. Never derive it from an HTTP request.
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { website, openDatabase } from './node.mjs';
import { maintain } from './delivery.mjs';
import { spacemailSender } from './spacemail.mjs';

export function runtime(domain, privateDir, vars, aliases = [], mailVars = vars) {
  const origin = new URL('https://' + domain);
  if (origin.hostname !== domain || !domain.includes('.') || !privateDir) throw Error('Invalid site configuration');
  if (!Array.isArray(aliases) || aliases.some(host =>
    typeof host !== 'string' || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(host) ||
    new URL('https://' + host).hostname !== host
  )) throw Error('Invalid site alias');
  const password = vars.OWNER_PASSWORD;
  const ready = typeof password === 'string' && password.trim().length >= 16;
  // Never inherit preview passwords, webhook configuration or an implicit sender.
  return {
    PUBLIC_ORIGIN:origin.origin,
    SITE_ALIASES:aliases,
    DATA_DIR:privateDir,
    OWNER_SETUP_PENDING:!ready,
    OWNER_PASSWORD:ready ? password : undefined,
    sendOwnerEmail:ready ? spacemailSender(mailVars) : undefined,
    DEMO_WEEKLY_HOURS:vars.DEMO_WEEKLY_HOURS || undefined
  };
}

export function privateDirectory(domain,home=homedir()){
  // Passenger sets HOME to the site's folder. Hostinger cron uses the account home.
  const site = basename(home) === domain ? home : join(home,'domains',domain);
  return join(site,'cyrune-private');
}

// Hostinger can keep a stale set of environment variables in the web process.
// Read only the scheduler's mail settings, never override the owner password.
export function managedMailSettings(privateDir, read = readFileSync) {
  try {
    const settings = parseEnv(read(join(privateDir,'..','hbuilds','config','.env'),'utf8'));
    return {
      CYRUNE_EMAIL_ENABLED: settings.CYRUNE_EMAIL_ENABLED,
      SPACEMAIL_PASSWORD: settings.SPACEMAIL_PASSWORD
    };
  } catch {
    console.warn('Hostinger mail settings unavailable. Notifications are paused.');
    return {};
  }
}

export async function start(task = 'serve') {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const {domain,aliases} = JSON.parse(readFileSync(join(root,'hostinger.json'),'utf8'));
  const dir = privateDirectory(domain);
  const env = runtime(domain,dir,process.env,aliases,managedMailSettings(dir));
  // Refuse to create a different empty database after a failed mount or site move.
  if (!statSync(dir).isDirectory() || !existsSync(join(dir,'cyrune.sqlite'))) throw Error('Missing provisioned CYRUNE database');
  process.umask(0o077);
  if (task === 'maintain') {
    const {db,close} = openDatabase(join(dir,'cyrune.sqlite'));
    try { await maintain(db,env); } finally { close(); }
    return;
  }
  if (task !== 'serve') throw Error('Invalid task');
  process.chdir(root);
  const server = website(env);
  const port = Number(process.env.PORT || 3000);
  server.listen(port,'0.0.0.0',()=>console.log('CYRUNE web service ready'));
  for (const signal of ['SIGTERM','SIGINT']) process.once(signal,()=>server.close());
}
// Hostinger rotates hbuilds/current, a symlink to the active release. Resolve
// both paths so invoking maintenance via that symlink actually runs the job.
if(process.argv[1] && existsSync(process.argv[1]) &&
   realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url))){
  await start(process.argv[2]);
}
