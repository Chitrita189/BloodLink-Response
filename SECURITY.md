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
- Helmet provides security headers, including a same-origin Content Security Policy.
- Frontend JavaScript and CSS are served as separate same-origin files; inline script and style blocks and inline event handlers have been removed.

## Deployment configuration

Set these values in the hosting provider's secret/environment settings. Never commit real values:

- `DATABASE_URL`: PostgreSQL connection string.
- `SESSION_SECRET`: a randomly generated secret of at least 32 characters.
- `NODE_ENV`: `production`.
- `PORT`: supplied by the hosting platform when applicable.

Use HTTPS in production. Restrict access to the database and rotate credentials if they are exposed. Do not paste secrets into issues, screenshots, chat messages, or source files.

## Known limitations and future security work

- Cross-site request checks are defense in depth, not a replacement for a synchronizer CSRF token in a future architecture.
- API rate limits are in-memory and therefore are per service instance; use a shared store if the app is scaled to multiple instances.
- Run a dependency audit regularly and keep dependencies updated.
- Review logs and retention settings before collecting any personal information.
- Add monitoring and backup/restore checks before any real-world deployment.

## Responsible use

Never use this demonstration to make clinical compatibility or donor eligibility decisions. Qualified healthcare professionals must independently verify blood group compatibility, eligibility, required testing, and crossmatching. The current matching feature is preliminary and does not guarantee donor availability or arrange transfusion. The application does not send SMS, email or push alerts.
