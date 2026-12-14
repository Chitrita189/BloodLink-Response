# BloodLink Response

A full-stack academic project for managing blood donors, blood requests, hospital records and preliminary donor matching.

**Live demo:** https://bloodlink-response-v8hl.onrender.com

## Overview

BloodLink helps an administrator organise donor information and blood requests in one place. Users can register, sign in, manage records and search for preliminary donor matches by blood group and area.

## Main features

- Account registration and sign-in with hashed passwords and database-backed sessions.
- Donor records with blood group, area and availability.
- Blood requests with hospital, required units, priority and status.
- Hospital directory.
- Preliminary donor matching using blood group and area.
- Dashboard summaries backed by PostgreSQL.
- User-specific records so one account cannot view another account's data.

## Technology

| Layer | Technologies |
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
├── src/                    # Database connection and setup
├── database/               # PostgreSQL schema
├── scripts/                # API integration tests
├── .github/workflows/      # Automated test workflow
├── server.js               # Express application and API routes
├── package.json            # Dependencies and npm scripts
├── render.yaml             # Render deployment configuration
├── .env.example            # Required environment variable names
├── README.md
└── docs/                   # Report, presentation, diagrams and guides
```

## Run locally

**Requirements:** Node.js 20 or later and a PostgreSQL database.

1. Clone this repository and open its folder in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `DATABASE_URL` to your PostgreSQL connection string.
5. Set `SESSION_SECRET` to a long, random secret (at least 32 characters).
6. Start the application:

   ```bash
   npm start
   ```

7. Open http://localhost:3000 and register an account.

The database schema is initialized when the server starts. Never commit the real `.env` file or use real patient or donor information in this academic demo.

## Run the integration tests

With a test PostgreSQL database configured and the application running:

```bash
npm run test:integration
```

The GitHub Actions workflow also runs the integration tests against PostgreSQL.

## Documentation

- [Database and deployment guide](docs/DATABASE_DEPLOYMENT.md)
- [Security notes](docs/SECURITY.md)
- [Project report](docs/Blood%20Donation%20Report.docx)
- [Project presentation](docs/Blood%20Donation%20Presentation.pptx)
- [Project diagrams](docs/DIAGRAMS.docx)

## Important scope and safety note

This is a student project and a software demonstration, **not** a clinical blood-bank, medical decision-support or emergency-dispatch service. Matching is only a preliminary filter. Healthcare professionals must independently verify donor eligibility, blood compatibility, required testing and cross-matching. The application does not send SMS, email or push notifications, verify hospital details, guarantee donor availability or arrange transfusions. Use synthetic data only.

## Deployment

The application is configured for Render and PostgreSQL. Set the required environment variables in the hosting dashboard and keep HTTPS enabled. GitHub Pages cannot host the Node.js backend.
