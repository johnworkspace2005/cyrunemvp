// Common parameterised queries for SQLite and Cloudflare D1.
export function storage(db) {
  const statement=(sql,params)=>params.length?db.prepare(sql).bind(...params):db.prepare(sql);
  return {
    first:(sql,...params)=>statement(sql,params).first(),
    all:async(sql,...params)=>(await statement(sql,params).all()).results,
    write:async(sql,...params)=>(await statement(sql,params).run()).meta.changes
  };
}
export function localStorageAdapter(sqlite) {
  return {
    first:(sql,...params)=>sqlite.prepare(sql).get(...params),
    all:(sql,...params)=>sqlite.prepare(sql).all(...params),
    write:(sql,...params)=>sqlite.prepare(sql).run(...params).changes
  };
}
