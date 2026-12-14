# Security Notes

## Scope

BloodLink Response is an academic demonstration project. It is not a production blood-bank, clinical decision-support, emergency dispatch, or transfusion coordination system. Use synthetic demonstration data only.

## Current application protections

- Passwords are hashed with bcrypt before storage.
- Authenticated sessions are stored in PostgreSQL and use HTTP-only, same-site cookies.
- Registration and login endpoints have dedicated rate limits.
- API routes have a general request rate limit.
- API responses are marked no-store to reduce accidental caching of private records.
- Write requests reject cross-site Fetch Metadata and mismatched Origin headers when those headers are supplied.
- Database operations use parameterized SQL and user-scoped record queries.
- Donor dates and record IDs are validated before database operations.
- Express security headers are provided by Helmet.

## Deployment configuration

Set these values in the hosting provider's secret/environment settings. Never commit real values:

- `DATABASE_URL`: PostgreSQL connection string.
- `SESSION_SECRET`: a randomly generated secret of at least 32 characters.
- `NODE_ENV`: `production`.
- `PORT`: supplied by the hosting platform when applicable.

Use HTTPS in production. Restrict access to the database and rotate credentials if they are exposed. Do not paste secrets into issues, screenshots, chat messages, or source files.

## Known limitations and next security work

- Content Security Policy is currently disabled because the frontend contains inline CSS and JavaScript. Move these into separate static files (or use carefully managed hashes/nonces) before enabling a restrictive policy.
- Cross-site request checks are defense in depth, not a replacement for a synchronizer CSRF token in a future architecture.
- API rate limits are in-memory and therefore are per service instance; use a shared store if the app is scaled to multiple instances.
- Add automated checks for rate-limit and cache headers, and perform a full dependency audit before any real-world use.
- Review logs and retention settings before collecting any personal information.

## Responsible use

Never use this demonstration to make clinical compatibility or donor eligibility decisions. Qualified healthcare professionals must independently verify blood group compatibility, eligibility, required testing, and crossmatching. The current matching feature is preliminary and does not guarantee donor availability or arrange transfusion.
