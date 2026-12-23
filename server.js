// Hostinger's Passenger launcher loads this entry via require().
import('./server/hostinger-node.mjs')
  .then(({start}) => start())
  .catch(error => { console.error('CYRUNE startup failed', error.code || error.name, error.message); process.exit(1); });
