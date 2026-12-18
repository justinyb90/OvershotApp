#!/usr/bin/env bash
# Runs the Supabase migration, seed and SQL tests against a throwaway local Postgres database.
# Usage: PGHOST=... PGPORT=... PGUSER=postgres scripts/test-sql.sh   (needs psql and a local Postgres 15+)
set -euo pipefail
cd "$(dirname "$0")/.."
DB=overshot_test_$$
psql -q -d postgres -c "create database $DB" >/dev/null
trap 'psql -q -d postgres -c "drop database $DB" >/dev/null' EXIT
run() { psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$1" >/dev/null; }
# Roles are cluster-wide: create them once if missing.
psql -q -d postgres -tc "select 1 from pg_roles where rolname='authenticated'" | grep -q 1 || \
  psql -q -d postgres -c "create role anon nologin; create role authenticated nologin" >/dev/null
sed '/^create role/d' supabase/tests/supabase-stub.sql | psql -q -v ON_ERROR_STOP=1 -d "$DB" >/dev/null
for f in supabase/migrations/*.sql; do run "$f"; done
run supabase/seed.sql
PGOPTIONS="-c overshot.cases=$(tr -d '\n ' < src/lib/scoring-cases.json) -c overshot.followup_cases=$(tr -d '\n ' < src/lib/followup-cases.json)" \
  psql -q -v ON_ERROR_STOP=1 -o /dev/null -d "$DB" -f supabase/tests/stage2.test.sql
