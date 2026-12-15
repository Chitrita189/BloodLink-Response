# BloodLink Response
### Blood Donation & Emergency Response Management System

BloodLink Response is a web application project I worked on to make it easier to manage blood donor details, blood requests and hospital information in one place.

The idea behind this project is simple: when someone needs blood, finding possible donors can take time. This application helps organise the information and search for potential donors using blood group and location.

**Live Demo:** https://bloodlink-response-v8hl.onrender.com  
**GitHub:** https://github.com/Chitrita189/BloodLink-Response

## What the project includes

- User registration and login
- Adding and managing donor details
- Creating and managing blood requests
- Storing hospital information
- Searching for potential donors by blood group and area
- A dashboard to view application information

## Technologies used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (Neon)
- **Hosting:** Render

## Folder structure

```text
BloodLink-Response/
├── frontend/       # Website files
├── backend/        # Server and database connection
├── database/       # Database schema
├── tests/          # Integration tests
├── documents/      # Project report, presentation and diagrams
├── .github/        # GitHub Actions workflow
├── package.json
├── render.yaml
└── README.md
```

## Running the project locally

**Requirements:** Node.js 20 or later and a PostgreSQL database.

1. Clone the repository:
   ```bash
   git clone https://github.com/Chitrita189/BloodLink-Response.git
   cd BloodLink-Response
   ```

2. Install the required packages:
   ```bash
   npm install
   ```

3. Create a `.env` file using `.env.example`. Add your PostgreSQL connection string as `DATABASE_URL` and set a `SESSION_SECRET`.

4. Start the application:
   ```bash
   npm start
   ```

5. Open http://localhost:3000 in your browser.

## Project documents

- [Project Report](documents/project-report.docx)
- [Project Presentation](documents/project-presentation.pptx)
- [UML and DFD Diagrams](documents/diagrams.docx)

## Note

This is an academic project and a demonstration of a blood donor management system. Search results are only potential matches; donor availability and medical compatibility must be checked by qualified healthcare professionals.
