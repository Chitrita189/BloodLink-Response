# Neon PostgreSQL setup and deployment

## Current database setup
The application now uses PostgreSQL through the `pg` driver. On startup it applies the idempotent schema in `database/schema.postgres.sql` and creates a PostgreSQL-backed session table.

## Configure the application
Set these environment variables in the Node.js hosting service:
- `DATABASE_URL`: the Neon PostgreSQL connection string. Keep it private and use the pooled connection string from Neon with certificate verification enabled (for example, `sslmode=verify-full`).
- `SESSION_SECRET`: a random secret of at least 32 characters.
- `NODE_ENV`: `production`.
- `PORT`: supplied by the hosting service when applicable.

Never commit a real connection string, password, or `.env` file. Do not paste credentials into chat or frontend JavaScript.

## Neon
Use the project's `production` branch and the `neondb` database. Keep connection pooling enabled. Use the pooled connection string as the server's `DATABASE_URL`. The application creates its tables when it starts.

## Verification
GitHub Actions runs PostgreSQL 16 as a temporary test service. It starts the application and runs `npm run test:integration`, which checks registration, login, session persistence, dashboard counts, donor CRUD, preliminary matching, blood request creation/listing/status/deletion, hospital creation/listing/deletion, logout and protected-route access. This verifies the tested API flows against a clean PostgreSQL database in CI; configure the private Neon URL separately on the actual hosting service.

## Safety and project limitations
Use synthetic test records only. This is an academic demonstration, not a clinical blood-bank or emergency dispatch system. Donor eligibility, compatibility, testing and cross-matching must be verified by qualified healthcare professionals. The application does not send SMS, email or push alerts, verify hospitals, guarantee donor availability or arrange transfusions.
