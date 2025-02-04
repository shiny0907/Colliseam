-- Check schema permissions
SELECT nspname as schema_name, 
       rolname as role_name,
       has_schema_privilege(rolname, nspname, 'USAGE') as has_usage
FROM pg_namespace
CROSS JOIN pg_roles
WHERE nspname = 'ai'
AND rolname IN ('authenticated', 'service_role');

-- Check table permissions
SELECT schemaname, 
       tablename, 
       rolname,
       has_table_privilege(rolname, quote_ident(schemaname) || '.' || quote_ident(tablename), 'SELECT') as has_select,
       has_table_privilege(rolname, quote_ident(schemaname) || '.' || quote_ident(tablename), 'INSERT') as has_insert,
       has_table_privilege(rolname, quote_ident(schemaname) || '.' || quote_ident(tablename), 'UPDATE') as has_update,
       has_table_privilege(rolname, quote_ident(schemaname) || '.' || quote_ident(tablename), 'DELETE') as has_delete
FROM pg_tables
CROSS JOIN pg_roles
WHERE schemaname = 'ai'
AND rolname IN ('authenticated', 'service_role');
