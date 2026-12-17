# BloodLink Response

### Blood Donation & Emergency Response System

BloodLink Response is a web application for organising donor records, blood requests and hospital information. It provides an account-based workspace with separate pages for dashboard overview, donor management, request tracking, hospital records and donor search.

> **Project status:** Academic software project. Donor search is a preliminary record filter only; it does not make medical compatibility or donor-eligibility decisions.

## Live application

**[Open BloodLink Response](https://bloodlink-response-v8hl.onrender.com)**

The application is hosted on Render. The free service may take a little time to wake after inactivity.

## Application interface

The redesigned interface uses a persistent left sidebar and separate workspace pages rather than placing every module in one screen.

| Page | Purpose |
|---|---|
| **Overview** | View donor, available donor, blood request and hospital totals, recent requests and quick actions. |
| **Donors** | Add donor records, search the donor directory, review availability and update or delete records. |
| **Blood requests** | Create blood requests and track their progress through status updates. |
| **Hospitals** | Add, view and manage hospital records. |
| **Find donors** | Filter available donor records by blood group and optionally by area. |

The layout is responsive and includes a mobile navigation toggle.

## Features

- Account registration, login and logout
- Password hashing and server-side sessions stored in PostgreSQL
- Account-specific dashboard statistics
- Donor record creation, listing, availability updates and deletion
- Blood request creation, listing, status updates and deletion
- Hospital record creation, listing and deletion
- Preliminary donor search by blood group and optional area
- Input validation, parameterised database queries, rate limiting and security headers
- PostgreSQL database initialisation on application startup
- Automated PostgreSQL integration tests through GitHub Actions

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Session storage | PostgreSQL using connect-pg-simple |
| Password hashing | bcryptjs |
| Security | Helmet, express-rate-limit, same-origin write checks |
| Hosting | Render |
| CI | GitHub Actions |

## How the application works

1. A user creates an account or signs in.
2. The backend validates submitted data and stores records in PostgreSQL.
3. The overview page displays records associated with the signed-in account.
4. Users navigate to separate pages to manage donors, requests and hospitals.
5. Donor search filters that account's available donor records by blood group and, optionally, area.

**Account data is isolated:** each account can access only the donor, request and hospital records created under that account. The current version does not provide a shared public donor directory across different accounts.

## Local setup

### Requirements

- Node.js 20 or later
- npm
- A PostgreSQL database

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Chitrita189/BloodLink-Response.git
   cd BloodLink-Response
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root using `.env.example` as a reference. Set:

   - `DATABASE_URL`: PostgreSQL connection string
   - `SESSION_SECRET`: a random secret of at least 32 characters
   - `NODE_ENV=development`

   Keep `.env` private. Never commit database credentials or session secrets.

4. Start the server:

   ```bash
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The server applies the schema in `database/schema.postgres.sql` when it starts.

## Tests

Run the integration test against a running application and a test PostgreSQL database:

```bash
npm run test:integration
```

The GitHub Actions workflow provisions a temporary PostgreSQL 16 database and runs the integration tests on pushes and pull requests to `main` and `full-stack-development`.

## Project structure

```text
BloodLink-Response/
├── backend/
│   ├── server.js
│   └── src/
│       └── database.js
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── database/
│   └── schema.postgres.sql
├── tests/
│   └── integration-test.js
├── documents/
│   ├── DATABASE_DEPLOYMENT.md
│   └── SECURITY.md
├── .github/
│   └── workflows/
│       └── ci.yml
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
└── README.md
```

## Current limitations and future improvements

- Donor matching is a preliminary software filter. It is not a medical compatibility or eligibility decision.
- The current search is limited to records belonging to the signed-in account; it does not connect donors and requests across accounts.
- The application does not send SMS, email or push notifications.
- Hospital details are user-entered and are not independently verified.
- The system does not confirm donor availability, reserve blood units, arrange transport or coordinate transfusions.
- Before any real-world use, the project would need appropriate clinical oversight, verified organisations, consent and privacy controls, operational monitoring, backup and recovery procedures, and a security review.

## Deployment configuration

The Render service uses `npm install` as its build command and `npm start` as its start command. It uses `/api/health` as its health-check endpoint.

Configure `DATABASE_URL`, `SESSION_SECRET` and `NODE_ENV=production` in the hosting provider's environment settings. Do not put secret values in this repository.
