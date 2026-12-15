# BloodLink Response
### Blood Donation & Emergency Response Management System

A web-based academic project that helps organise blood donor details, blood requests and hospital information in one place.

<p align="center">
  <a href="https://bloodlink-response-v8hl.onrender.com">Live Demo</a> ·
  <a href="https://github.com/Chitrita189/BloodLink-Response">GitHub Repository</a>
</p>

---

## About

BloodLink Response aims to make it easier to manage blood donation information and search for potential donors based on blood group and location.

## Features

- User registration and login
- Donor record management
- Blood request management
- Hospital information management
- Donor search by blood group and area
- Dashboard with application summaries

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Neon |
| Hosting | Render |

## Project Structure

```text
BloodLink-Response/
├── frontend/       # HTML, CSS and JavaScript files
├── backend/        # Server and database connection
├── database/       # PostgreSQL schema
├── tests/          # Integration tests
├── documents/      # Report, presentation and diagrams
├── .github/        # GitHub Actions workflow
├── package.json
├── render.yaml
└── README.md
```

## Run Locally

**Requirements:** Node.js 20+ and a PostgreSQL database.

1. Clone the repository:
   ```bash
   git clone https://github.com/Chitrita189/BloodLink-Response.git
   cd BloodLink-Response
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and add your database connection string and session secret.
4. Start the application:
   ```bash
   npm start
   ```
5. Open [http://localhost:3000](http://localhost:3000).

## Project Documents

- [Project Report](documents/project-report.docx)
- [Project Presentation](documents/project-presentation.pptx)
- [UML & DFD Diagrams](documents/diagrams.docx)

---

**Note:** This is an academic project. Donor matches are preliminary and must be independently checked by qualified healthcare professionals. The application does not guarantee donor availability or medical compatibility.
