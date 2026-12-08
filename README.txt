EXPENSE TRACKER - QUICK START GUIDE

WHAT IS INCLUDED
- frontend/: HTML/CSS/JS frontend connected to the backend API
- backend/: Node.js + Express + MongoDB backend (auth + income/expenses)

PREREQUISITES
- Node.js (LTS): https://nodejs.org/
- MongoDB database (MongoDB Atlas or local MongoDB)

1) CONFIGURE BACKEND (.env)
- Open the backend/ folder.
- Copy .env.example to .env
- Replace MONGO_URI with your MongoDB connection string.
- Replace JWT_SECRET with a long random string.
- Keep PORT=5000 and FRONTEND_ORIGIN=http://localhost:5500.

2) START THE BACKEND SERVER (PORT 5000)
Open a terminal in the project root and run:
  cd backend
  npm install
  npm start
Keep this terminal open. Check http://localhost:5000 in your browser.

3) START THE FRONTEND SERVER (PORT 5500)
Open a second terminal in the project root and run:
  cd frontend
  python -m http.server 5500
(Or: npx serve -l 5500, or VS Code "Open with Live Server" on frontend/index.html)

4) RUN THE APP
- Open http://localhost:5500 in your browser.
- Create an account, log in, and add transactions.
