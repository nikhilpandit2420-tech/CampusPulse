-- database/seed.sql
-- Optional: Run this separately to populate tables with more test data.
-- Command: psql -U your_username -d campus_placement_db -f database/seed.sql

INSERT INTO users (name, email) VALUES
  ('David Lee',       'david@example.com'),
  ('Eva Martinez',    'eva@example.com'),
  ('Frank Chen',      'frank@example.com'),
  ('Grace Kim',       'grace@example.com'),
  ('Henry Brown',     'henry@example.com')
ON CONFLICT (email) DO NOTHING;

SELECT 'Seed data inserted ✅' AS status;
