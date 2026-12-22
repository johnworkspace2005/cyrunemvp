import { DatabaseSync, backup } from 'node:sqlite';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// SQLite takes a consistent snapshot, including committed writes still in the WAL.
export async function snapshot(dir){
  const live=new DatabaseSync(resolve(dir,'cyrune.sqlite'),{readOnly:true});
  let path;
  try{
    live.prepare('SELECT id FROM leads LIMIT 1').get();
    const root=resolve(dir,'backups');
    mkdirSync(root,{recursive:true,mode:0o700});
    const prefix=new Date().toISOString().replace(/[:.]/g,'-')+'-';
    path=resolve(mkdtempSync(resolve(root,prefix)),'cyrune.sqlite');
    await backup(live,path);
  }finally{
    live.close();
  }
  const copy=new DatabaseSync(path);
  try{
    // Store one self-contained file. Never revive owner sessions after a restore.
    copy.exec('PRAGMA journal_mode=DELETE; DELETE FROM sessions; DELETE FROM limits;');
    if(copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok' ||
      copy.prepare('PRAGMA foreign_key_check').get())throw new Error('Backup verification failed');
    return path;
  }finally{
    copy.close();
  }
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log('Verified private database snapshot',await snapshot(process.env.DATA_DIR||'../.cyrune-private'));
}
