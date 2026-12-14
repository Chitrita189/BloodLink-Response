# BloodLink – Blood Donation & Emergency Response System

Full-stack academic project for managing donor records, blood requests, hospital contacts and preliminary donor matching.

## Features
- Administrator registration and sign-in with bcrypt password hashing and PostgreSQL-backed sessions.
- Donor records: add, list, update availability and delete.
- Blood requests: create, list, update request status and delete.
- Hospital directory: add, list and delete.
- Preliminary donor matching by blood group and area.
- Dashboard counts backed by PostgreSQL.

## Technology
HTML, CSS, JavaScript, Node.js, Express and PostgreSQL (Neon-compatible).

## Run locally
1. Install Node.js 20 or later.
2. Clone or download this repository.
3. Run `npm install`.
4. Create a `.env` file based on `.env.example`.
5. Set `DATABASE_URL` to your PostgreSQL connection string and set a strong `SESSION_SECRET`.
6. Run `npm start`.
7. Open http://localhost:3000 and create an administrator account.

The schema is initialized automatically on startup. Keep environment secrets private. Never commit `.env` or real personal/medical data.

## Project files
The original presentation, report, diagrams and standalone prototype remain in the repository:
- `Blood Donation Presentation.pptx`
- `Blood Donation Report.docx`
- `DIAGRAMS.docx`
- `Blood Donation.html`

The full-stack application uses `server.js`, `src/database.js`, `public/index.html`, `public/styles.css` and `public/app.js`.

## Important limitations
This is an academic demonstration, not a clinical blood-bank or emergency dispatch system. Matching is only a preliminary software filter. Qualified healthcare professionals must verify donor eligibility, compatibility, testing and cross-matching. The app does not send SMS, email or push alerts, verify hospitals, guarantee donor availability or arrange transfusions. Do not use real patient or donor data.

## Deployment
Deploy the Node.js Express server on a host that supports secure environment variables. Configure `DATABASE_URL` with the Neon pooled connection string, a strong `SESSION_SECRET`, `NODE_ENV=production` and HTTPS. GitHub Pages alone cannot run this backend.

See [DATABASE_DEPLOYMENT.md](DATABASE_DEPLOYMENT.md) for Neon configuration details.
