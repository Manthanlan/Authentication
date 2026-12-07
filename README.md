# MERN Authentication

A full-stack MERN authentication application with registration, login, logout, email verification, password reset, protected user data, and responsive pages.

## Features

- Register and log in with email and password
- Secure passwords using bcrypt
- JWT authentication stored in HTTP-only cookies
- Email verification using OTP
- Password reset using OTP
- Protected API routes
- React and React Router frontend
- MongoDB and Mongoose data storage
- Email delivery with Nodemailer and Brevo SMTP

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- Axios
- Tailwind CSS
- React Toastify

### Backend

- Node.js
- Express 5
- MongoDB
- Mongoose
- JSON Web Tokens
- bcryptjs
- Nodemailer

## Project Structure

```text
Authentication/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       └── pages/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
└── .gitignore
```

## Prerequisites

- Node.js 18 or later
- npm
- A MongoDB database
- A Brevo SMTP account or another SMTP provider

## Environment Variables

Create `server/.env` with:

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
NODE_ENV=development

SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
SENDER_EMAIL=your_verified_sender_email
```

Create `client/.env` with:

```env
VITE_BACKEND_URL=http://localhost:4000
```

Never commit `.env` files or real credentials.

## Installation

Install the root, frontend, and backend dependencies:

```powershell
npm install
cd client
npm install
cd ..\server
npm install
cd ..
```

## Running the Application

Start the backend from the `server` directory:

```powershell
cd server
npm run server
```

The API runs at `http://localhost:4000`.

Start the frontend in a separate terminal:

```powershell
cd client
npm run dev
```

Open `http://localhost:5173`.

## API Routes

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| POST | `/api/auth/send-verify-otp` | Send an account verification OTP |
| POST | `/api/auth/verify-account` | Verify the account |
| GET | `/api/auth/is-auth` | Check authentication status |
| POST | `/api/auth/send-reset-otp` | Send a password reset OTP |
| POST | `/api/auth/reset-password` | Reset the password |
| GET | `/api/user/data` | Get the authenticated user's data |

## Build

Create a production frontend build:

```powershell
cd client
npm run build
```
