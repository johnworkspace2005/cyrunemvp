// Run with npm run test:backend:offline. Never fall back to an unrestricted run.
const permission=process.permission;
if(!permission||['net','child','worker','fs.write'].some(scope=>permission.has(scope))){
  throw new Error('Offline guard is inactive. Use the restricted test command.');
}
globalThis.fetch=()=>{throw new Error('Network blocked. Use mock delivery.')};
console.log('Network, child processes, workers and file writes denied. In-memory SQLite and mocked delivery only.');
await import('./backend.test.mjs');
