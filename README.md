# BloodLink Response
### Blood Donation and Emergency Response Management System

## About the Project

BloodLink Response is a web-based application developed to make blood donor management and blood requests easier to handle.

Finding a suitable blood donor during an emergency can take time. This project helps bring donor details, blood requests and hospital information together in one platform. Users can search for potential donors based on blood group and location.

## Features

- User registration and login
- Donor details management
- Blood request management
- Hospital information management
- Search for potential donors by blood group and location
- Dashboard to view application information

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (Neon)
- **Hosting:** Render

## Project Structure

```text
BloodLink-Response/
├── frontend/
├── backend/
├── database/
├── tests/
├── documents/
├── .github/
├── package.json
├── render.yaml
└── README.md
```

## How to Run Locally

**Requirements:** Node.js 20 or later and a PostgreSQL database.

1. Clone the repository:

   ```bash
   git clone https://github.com/Chitrita189/BloodLink-Response.git
   ```

2. Open the project folder:

   ```bash
   cd BloodLink-Response
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file using `.env.example` and configure `DATABASE_URL` and `SESSION_SECRET`.

5. Start the application:

   ```bash
   npm start
   ```

6. Open `http://localhost:3000` in your browser.

## Live Demo

[BloodLink Response](https://bloodlink-response-v8hl.onrender.com)
