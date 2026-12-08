# Expense Tracker (Frontend + Backend + MongoDB)

A simple Expense & Income Tracker with user login/registration, Express API, and MongoDB storage.

## Prerequisites
- [Node.js (LTS)](https://nodejs.org/)
- A MongoDB database ([MongoDB Atlas](https://www.mongodb.com/atlas) or local MongoDB)

---

## 1. Setup Environment Variables
Inside the `backend` folder, copy `.env.example` to `.env` and update your values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
FRONTEND_ORIGIN=http://localhost:5500
```

---

## 2. Start the Backend Server (Port 5000)
Open a terminal in the `backend` folder and run:

```bash
cd backend
npm install
npm start
```

Keep this terminal running. Visit `http://localhost:5000` to confirm it says `"Expense Tracker Backend is running!"`.

---

## 3. Start the Frontend Server (Port 5500)
Open a **second** terminal in the `frontend` folder and run any one of these:

- **Using Python:**
  ```bash
  cd frontend
  python -m http.server 5500
  ```
- **Or using Node (`npx`):**
  ```bash
  cd frontend
  npx serve -l 5500
  ```
- **Or using VS Code:** Right-click `frontend/index.html` and choose **Open with Live Server**.

---

## 4. Open & Run the App
1. Open **`http://localhost:5500`** in your browser.
2. Click **Create an account** to register, then log in.
3. Add income or expense transactions — they are saved to MongoDB for your account.
