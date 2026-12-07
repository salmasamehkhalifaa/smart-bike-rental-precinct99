BEGIN;

ALTER TABLE bikes
    ADD COLUMN IF NOT EXISTS lock_state VARCHAR(8) NOT NULL DEFAULT 'LOCKED'
    CHECK (lock_state IN ('LOCKED', 'UNLOCKED'));

UPDATE bikes AS b
SET lock_state = 'UNLOCKED'
WHERE lock_state = 'LOCKED'
  AND EXISTS (
      SELECT 1 FROM rentals AS r
      WHERE r.bike_id = b.bike_id AND r.end_time IS NULL
  );

ALTER TABLE stations
    ADD COLUMN IF NOT EXISTS capacity INTEGER CHECK (capacity > 0);

COMMIT;
