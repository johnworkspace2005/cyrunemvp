CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY, request_key TEXT NOT NULL UNIQUE, fingerprint TEXT NOT NULL,
  created INTEGER NOT NULL, updated INTEGER NOT NULL, kind TEXT NOT NULL,
  details TEXT NOT NULL, slot TEXT, status TEXT NOT NULL DEFAULT 'pending',
  note TEXT NOT NULL DEFAULT '', version INTEGER NOT NULL DEFAULT 1,
  workflow INTEGER NOT NULL DEFAULT 0,
  CHECK (kind IN ('Demo','Callback','Enquiry')),
  CHECK (status IN ('pending','confirmed','contacted','closed','cancelled'))
);
CREATE UNIQUE INDEX IF NOT EXISTS reserved ON leads(slot)
 WHERE slot IS NOT NULL AND status IN ('pending','confirmed');
CREATE INDEX IF NOT EXISTS lead_creation ON leads(created);
CREATE TABLE IF NOT EXISTS activity (
  seq INTEGER PRIMARY KEY, lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  at INTEGER NOT NULL, actor TEXT NOT NULL, event TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS activity_lead ON activity(lead_id);
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY, lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  channel TEXT NOT NULL, event TEXT NOT NULL, due INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
  started INTEGER, claim TEXT, error TEXT, provider_id TEXT,
  UNIQUE (lead_id, channel, event)
);
CREATE INDEX IF NOT EXISTS next_job ON jobs(state,due);
CREATE TABLE IF NOT EXISTS sessions (
  digest TEXT PRIMARY KEY, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS limits (
  name TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS blocked_slots (slot TEXT PRIMARY KEY);
-- The request, its history and the notification are one atomic SQLite write.
CREATE TRIGGER IF NOT EXISTS lead_created AFTER INSERT ON leads BEGIN
  INSERT INTO activity(lead_id,at,actor,event) VALUES(NEW.id,NEW.created,'Nila','Received ' || lower(NEW.kind));
  INSERT INTO jobs(lead_id,channel,event,due) VALUES(NEW.id,'email','received',NEW.created);
  INSERT INTO jobs(lead_id,channel,event,due)
    SELECT NEW.id,'workflow','received',NEW.created WHERE NEW.workflow=1;
END;
CREATE TRIGGER IF NOT EXISTS lead_updated AFTER UPDATE OF version ON leads BEGIN
  INSERT INTO activity(lead_id,at,actor,event)
  VALUES(NEW.id,NEW.updated,'Owner',CASE WHEN NEW.status=OLD.status THEN 'Updated note' ELSE 'Marked ' || NEW.status END);
  INSERT INTO jobs(lead_id,channel,event,due)
    SELECT NEW.id,'workflow',NEW.status || '.' || NEW.version,NEW.updated WHERE NEW.workflow=1 AND OLD.status<>NEW.status;
  UPDATE jobs SET state='cancelled' WHERE lead_id=NEW.id AND event='reminder' AND NEW.status<>'confirmed' AND state='pending';
  INSERT OR IGNORE INTO jobs(lead_id,channel,event,due)
    SELECT NEW.id,'email','reminder',unixepoch(NEW.slot || ':00+05:30')*1000-1800000
    WHERE NEW.status='confirmed' AND OLD.status<>'confirmed' AND unixepoch(NEW.slot || ':00+05:30')*1000>NEW.updated+1800000;
END;
