# 🩸 BloodLink Response
### Blood Donation & Emergency Response Management System

<p align="center">
  A student-built web application for organising blood donors, blood requests and hospital information in one place.
</p>

<p align="center">
  <a href="https://bloodlink-response-v8hl.onrender.com">Live Demo</a> ·
  <a href="https://github.com/Chitrita189/BloodLink-Response">Source Code</a>
</p>

---

## ✨ About the Project

Finding suitable blood donors quickly can be difficult when information is scattered. **BloodLink Response** is an academic full-stack project that brings donor records, blood requests and hospital details together in a single web application.

Users can create an account, manage records and view preliminary donor matches based on blood group and area.

## 🚀 Features

- **Account access** – user registration and sign-in.
- **Donor management** – add, view, update availability and remove donor records.
- **Blood requests** – record required blood group, units, hospital, area and request status.
- **Hospital directory** – maintain hospital information.
- **Donor search** – find preliminary matches using blood group and area.
- **Dashboard** – view summaries of donors, requests and hospitals.
- **Data storage** – persist application records in PostgreSQL.

## 🧰 Technology Stack

| Layer | Tools |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Neon |
| Authentication | Express sessions, bcrypt |
| Security | Helmet, rate limiting, secure cookies |
| Hosting | Render |
| Testing | Node.js integration tests, GitHub Actions |

## 🗂️ Repository Structure

```text
BloodLink-Response/
├── frontend/                 # HTML, CSS and browser JavaScript
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── backend/                  # Express application and database connection
│   ├── server.js
│   └── src/
│       └── database.js
├── database/                 # PostgreSQL schema
│   └── schema.postgres.sql
├── tests/                    # API integration tests
│   └── integration-test.js
├── documents/                # Project submission and technical documents
│   ├── project-report.docx
│   ├── project-presentation.pptx
│   ├── diagrams.docx
│   ├── DATABASE_DEPLOYMENT.md
│   └── SECURITY.md
├── .github/workflows/        # Continuous integration
├── .env.example              # Environment variable template
├── package.json
├── render.yaml
└── README.md
```

## ⚙️ Run Locally

### Prerequisites
- Node.js 20 or later
- A PostgreSQL database

### Setup

1. Clone this repository:
   ```bash
   git clone https://github.com/Chitrita189/BloodLink-Response.git
   cd BloodLink-Response
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and configure:
   - `DATABASE_URL` – your PostgreSQL connection string.
   - `SESSION_SECRET` – a random secret of at least 32 characters.
   - `NODE_ENV` – use `development` locally.

4. Start the application:
   ```bash
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser and register an account.

### Run Integration Tests

Configure a test PostgreSQL database and start the application, then run:

```bash
npm run test:integration
```

GitHub Actions also runs the integration test workflow against a temporary PostgreSQL service.

## 📚 Project Documents

- [Project Report](documents/project-report.docx)
- [Project Presentation](documents/project-presentation.pptx)
- [UML & DFD Diagrams](documents/diagrams.docx)
- [Database & Deployment Guide](documents/DATABASE_DEPLOYMENT.md)
- [Security Notes](documents/SECURITY.md)

## 🌐 Deployment

The application is configured for deployment on Render and uses PostgreSQL for persistent data. The live demo is available at:

**https://bloodlink-response-v8hl.onrender.com**

Deployment requires the environment variables described above. Keep credentials in the hosting provider's environment settings; never commit a real `.env` file.

## ⚠️ Important Notice

BloodLink Response is an **academic software demonstration**, not a clinical blood-bank, medical decision-support or emergency-dispatch service. Donor matching is preliminary only. Qualified healthcare professionals must independently verify donor eligibility, blood compatibility, required testing and cross-matching. The application does not verify hospitals, guarantee donor availability, arrange transfusions or send SMS, email or push notifications. Use synthetic data only.

---

<p align="center">
  Built as a learning project to explore web development, backend APIs, database integration and software project organisation.
</p>
