-- PROOFAI PostgreSQL bootstrap
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Separate test database for isolated integration testing
SELECT 'CREATE DATABASE proofai_test'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'proofai_test')\gexec
