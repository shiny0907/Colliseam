-- Grant usage on the ai schema to authenticated users
GRANT USAGE ON SCHEMA ai TO authenticated;
GRANT USAGE ON SCHEMA ai TO service_role;

-- Grant access to all existing tables in the ai schema
GRANT ALL ON ALL TABLES IN SCHEMA ai TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA ai TO service_role;

-- Grant access to future tables in the ai schema
ALTER DEFAULT PRIVILEGES IN SCHEMA ai
GRANT ALL ON TABLES TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA ai
GRANT ALL ON TABLES TO service_role;

-- If you're using sequences in your ai schema
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ai TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ai TO service_role;
