# BloodLink – Blood Donation & Emergency Response System

Full-stack academic project for managing donor records, blood requests, hospital contacts and preliminary donor matching.

## Features
- Administrator registration and sign-in (bcrypt password hashing and server-side sessions).
- Donor records: add, list, update availability and delete.
- Blood requests: create, list and update request status.
- Hospital directory: add, list and delete.
- Preliminary donor matching by blood group and area.
- Dashboard counts backed by SQLite.

## Technology
HTML, CSS, JavaScript, Node.js, Express and SQLite.

## Run locally
1. Install Node.js 20 or later.
2. Clone or download this repository.
3. Open a terminal in the repository folder and run `npm install`.
4. Copy `.env.example` to `.env`; set `SESSION_SECRET` to a long random value.
5. Run `npm start`.
6. Open http://localhost:3000 and create an administrator account.

SQLite files are created under `data/`. Keep environment secrets and database files private. Do not commit real personal or medical data.

## Project files
The original presentation, report, diagrams and standalone prototype remain in the repository:
- `Blood Donation Presentation.pptx`
- `Blood Donation Report.docx`
- `DIAGRAMS.docx`
- `Blood Donation.html`

The new full-stack application uses `server.js`, `src/database.js` and `public/index.html`.

## Important limitations
This is an academic demonstration, not a clinical blood-bank or emergency dispatch system. Matching is only a preliminary software filter. Qualified healthcare professionals must verify donor eligibility, compatibility, testing and cross-matching. The app does not send SMS, email or push alerts, verify hospitals, guarantee donor availability or arrange transfusions. Do not use real patient or donor data in an unreviewed student deployment.

## Deployment
Use a Node.js hosting service with persistent disk storage. Configure HTTPS, `NODE_ENV=production`, a strong `SESSION_SECRET`, persistent storage and appropriate backups. Review privacy and security requirements before any real-world use. GitHub Pages alone cannot run this Express backend.

## Hosted database preparation
A PostgreSQL schema and setup notes are available in [DATABASE_DEPLOYMENT.md](DATABASE_DEPLOYMENT.md) and [database/schema.postgres.sql](database/schema.postgres.sql). The running application currently uses SQLite; PostgreSQL has **not** been connected yet. Do not configure a hosted deployment as PostgreSQL-backed until the server migration is completed and tested.
