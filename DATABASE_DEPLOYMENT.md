# Database and deployment preparation

## Current working setup
The application currently uses SQLite through `better-sqlite3`. Its database file is created locally at `data/bloodlink.sqlite`. The GitHub Actions check confirms that dependencies install and the server health endpoint starts; it does not provision an online database or host the website.

## PostgreSQL preparation
A PostgreSQL-compatible schema is provided at `database/schema.postgres.sql`. It defines the same four data areas as the SQLite version: users, donors, blood requests and hospitals.

**This schema is preparation only.** The current `server.js` still uses SQLite. Do not set a PostgreSQL `DATABASE_URL` or deploy expecting PostgreSQL support until the server's database access layer has been migrated and tested.

## Safe next steps
1. Choose a PostgreSQL provider and create an empty database (an adult account holder may need to complete provider registration).
2. Keep the database connection string private. Never paste it into chat, commit it to GitHub, or put it in frontend JavaScript.
3. Migrate the server database layer to PostgreSQL and test registration, login, donor, request and hospital operations.
4. Deploy the Node.js server on a host that supports a persistent application and secure environment variables.
5. Use test-only records. This academic demo is not approved for real patient or donor information.

Netlify is primarily a frontend hosting platform; it is not the same thing as a PostgreSQL database. GitHub Pages and static hosting cannot run this Express server by themselves.
