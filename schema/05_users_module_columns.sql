-- Milestone 3 (User Management): GET /users/me/stats sums these rentals columns.
-- Yassien's POST /rentals/:id/end must fill them when a ride ends.
-- Safe to run more than once.
ALTER TABLE rentals ADD COLUMN IF NOT EXISTS distance_km      NUMERIC(8,2);
ALTER TABLE rentals ADD COLUMN IF NOT EXISTS co2_saved_g      NUMERIC(10,2);
ALTER TABLE rentals ADD COLUMN IF NOT EXISTS calories_burned  NUMERIC(10,2);
