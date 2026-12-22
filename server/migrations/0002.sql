-- Keep consent withdrawal and queue changes in the same commit as the lead.
-- A message already in transit may still be accepted by its provider.
CREATE TRIGGER IF NOT EXISTS lead_withdrawn AFTER UPDATE OF details ON leads
WHEN json_extract(NEW.details,'$.withdrawnAt') IS NOT NULL
 AND json_extract(OLD.details,'$.withdrawnAt') IS NULL
BEGIN
  UPDATE jobs SET state='cancelled',error=NULL
    WHERE lead_id=NEW.id AND state IN ('pending','failed');
  INSERT INTO activity(lead_id,at,actor,event)
    VALUES(NEW.id,NEW.updated,'Owner','Contact permission withdrawn');
END;

CREATE TRIGGER IF NOT EXISTS reminder_closed AFTER UPDATE OF status ON leads
WHEN NEW.status IN ('cancelled','closed')
BEGIN
  UPDATE jobs SET state='cancelled',error=NULL
    WHERE lead_id=NEW.id AND event='reminder' AND state='failed';
END;
