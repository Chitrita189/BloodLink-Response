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



