# FOODLOOP 🍃
### Zero Waste. Infinite Impact.

FOODLOOP is a food donation and rescue platform designed to reduce food waste by connecting food donors with people who need food.

Our goal is simple: make surplus food useful instead of letting it go to waste.

## 🌟 Features

- **User Authentication:** Signup and login functionality.
- **Donor Dashboard:** Add and manage food donations.
- **Food Listings:** Explore available food donations.
- **Rescue Requests:** Receivers can request available food.
- **Request Management:** Donors can approve, reject, and complete rescue requests.
- **Receiver Dashboard:** Track rescue request status.
- **Impact Analytics:** Monitor donations and rescued food.
- **Responsive Design:** Designed for different screen sizes.

## 🛠️ Tech Stack

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

## 📁 Project Structure

```text
FOODLOOP/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── index.html
├── style.css
├── explore.html
├── explore.css
├── explore.js
├── donate.html
├── donate.css
├── donate.js
├── login.html
├── login.css
├── login.js
├── signup.html
├── signup.js
├── receiver.html
├── receiver.css
└── receiver.js
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/samit-jaiswal10/FOODLOOP.git
cd FOODLOOP
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder and add the MongoDB connection URI and the authentication secret required by the application.

**Never upload your `.env` file or private credentials to GitHub.**

### 4. Start the backend

```bash
npm run dev
```

The backend runs on port 5050 by default.

### 5. Open the frontend

Open `index.html` in your browser using VS Code Live Server.

## 🎯 Project Vision

FOODLOOP aims to build a community where surplus food reaches people who need it.

**Less Waste. More Sharing. Better Tomorrow.**

---

Developed with ❤️ as a student innovation project.

**FOODLOOP — Zero Waste. Infinite Impact.**
