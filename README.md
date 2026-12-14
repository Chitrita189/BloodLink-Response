# BloodLink Response

A full-stack academic project for managing blood donors, blood requests, hospital records and preliminary donor matching.

**Live application:** https://bloodlink-response-v8hl.onrender.com

## Overview

BloodLink helps an administrator organise donor information and blood requests in one place. Users can register, sign in, manage records and search for preliminary donor matches by blood group and area.

## Features

- User registration and sign-in with hashed passwords and database-backed sessions.
- Donor management: blood group, area and availability.
- Blood request management: hospital, required units, priority and status.
- Hospital directory.
- Preliminary donor matching by blood group and area.
- Dashboard summaries backed by PostgreSQL.
- Account-level data separation.

## Technology

| Area | Technologies |
| --- | --- |
| Front end | HTML, CSS, JavaScript |
| Back end | Node.js, Express |
| Database | PostgreSQL (Neon) |
| Security | Helmet, bcrypt, secure sessions, rate limiting |
| Testing | Node.js integration tests, GitHub Actions |
| Hosting | Render |

## Project structure

```text
BloodLink-Response/
├── public/                 # HTML, CSS and browser JavaScript
├── src/                    # Database connection
├── database/               # PostgreSQL schema
├── scripts/                # Integration tests
├── .github/workflows/      # Automated test workflow
├── server.js               # Express server and API routes
├── package.json            # Dependencies and npm scripts
├── render.yaml             # Render deployment configuration
├── .env.example            # Environment variable template
├── README.md
├── SECURITY.md
├── DATABASE_DEPLOYMENT.md
├── Blood Donation Report.docx
├── Blood Donation Presentation.pptx
└── DIAGRAMS.docx
```

## Run locally

**Requirements:** Node.js 20 or later and a PostgreSQL database.

1. Clone the repository and open its folder in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `DATABASE_URL` to your PostgreSQL connection string.
5. Set `SESSION_SECRET` to a long, random secret of at least 32 characters.
6. Start the server:

   ```bash
   npm start
   ```

7. Open http://localhost:3000 and register an account.

The database schema is initialized when the server starts. Never commit the real `.env` file or use real patient or donor information in this academic demo.

## Run integration tests

With a test PostgreSQL database configured and the application running:

```bash
npm run test:integration
```

GitHub Actions also runs the integration tests against PostgreSQL.

## Project documents

- [Project report](Blood%20Donation%20Report.docx)
- [Project presentation](Blood%20Donation%20Presentation.pptx)
- [Project diagrams](DIAGRAMS.docx)
- [Database and deployment guide](DATABASE_DEPLOYMENT.md)
- [Security notes](SECURITY.md)

## Important scope and safety note

This is a student project and a software demonstration, **not** a clinical blood-bank, medical decision-support or emergency-dispatch service. Matching is only a preliminary filter. Healthcare professionals must independently verify donor eligibility, blood compatibility, required testing and cross-matching. The application does not send SMS, email or push notifications, verify hospital details, guarantee donor availability or arrange transfusions. Use synthetic data only.

## Deployment

The application is configured for Render and PostgreSQL. Set the required environment variables in the hosting dashboard and keep HTTPS enabled. GitHub Pages cannot host the Node.js backend.
