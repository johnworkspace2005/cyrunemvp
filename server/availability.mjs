import { hours, halfHour, indiaDate, slotStamp } from '../src/data/enquiries.js';

const days=['sun','mon','tue','wed','thu','fri','sat'];

export function dateOK(date){
  if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date))return false;
  const stamp=Date.parse(date+'T00:00:00Z');
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0,10)===date &&
    date>=indiaDate() && date<=indiaDate(90);
}

// An explicit weekly schedule replaces the defaults. Never open a day by
// mistake if a schedule is malformed or that weekday was omitted.
export function hoursFor(date,env){
  if(env.DEMO_WEEKLY_HOURS===undefined)return hours;
  const plan=JSON.parse(env.DEMO_WEEKLY_HOURS);
  if(!plan || typeof plan!=='object' || Array.isArray(plan) ||
    Object.entries(plan).some(([day,slots])=>!days.includes(day)||!Array.isArray(slots)||!slots.every(halfHour)))
    throw new Error('Invalid weekly demo schedule');
  return [...new Set(plan[days[new Date(date+'T00:00:00Z').getUTCDay()]]||[])].sort();
}

export async function availability(db,env,date,owner=false){
  const starts=hoursFor(date,env);
  const rows=await db.all(`SELECT slot FROM leads WHERE status IN ('pending','confirmed') AND slot LIKE ?
    UNION SELECT slot FROM blocked_slots WHERE slot LIKE ?`,date+'T%',date+'T%');
  const busy=new Set(rows.map(r=>r.slot));
  const available=starts.filter(t=>slotStamp(date+'T'+t)>Date.now()&&!busy.has(date+'T'+t));
  const result={date,available,time_zone:'Asia/Kolkata',minutes:30};
  // Keep earlier reservations visible to the owner after a change of hours.
  if(owner)result.hours=[...new Set([...starts,...rows.map(r=>r.slot.slice(11))])].sort();
  return result;
}
