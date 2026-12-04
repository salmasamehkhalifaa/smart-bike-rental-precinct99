-- Milestone 3: demo logins for Postman and Collection Runner.
-- Gives the fictional seed users DEMO-001 (rider) and DEMO-003 (admin)
-- the password DemoPass123. Demo data only, never use this in production.
-- Run after 05_add_password_hash.sql. Safe to run more than once.

UPDATE users
SET password_hash = '$2b$10$0mS94StbRDsBeCtR/JSCOOSWuWGn4uyGASf0fBkpsI9PH2rdErbp.'
WHERE phone_number IN ('DEMO-001', 'DEMO-003');