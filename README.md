# MERN Chat App

Real-time chat application using MongoDB, Express, React, Node.js, Socket.io, and JWT.

## Features
- Signup / Login / Logout with JWT auth
- See all registered users on home page
- Real-time 1-on-1 chat using WebSocket (Socket.io)
- Online status indicator
- Typing indicator
- Emoji picker
- Text messages only
- Responsive for all screen sizes

---

## Project Structure

```
chat-app/
├── backend/
│   ├── src/
│   │   ├── server.js              ← Entry point
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Message.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   └── messageRoutes.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── messageController.js
│   │   └── middleware/
│   │       └── authMiddleware.js
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.js
    │   ├── index.js
    │   ├── index.css
    │   ├── api/
    │   │   └── axiosInstance.js
    │   ├── context/
    │   │   ├── AuthContext.js
    │   │   └── SocketContext.js
    │   └── pages/
    │       ├── Login.js
    │       ├── Signup.js
    │       ├── Home.js
    │       └── ChatPage.js
    └── package.json
```

---

## Setup Steps

### 1. MongoDB install karo
- https://www.mongodb.com/try/download/community
- Ya MongoDB Atlas (cloud) use karo

### 2. Backend setup

```bash
cd backend
npm install
```

`.env` file mein apni values daalo:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=koi_bhi_lamba_secret_likho
CLIENT_URL=http://localhost:3000
```

Backend start karo:
```bash
npm run dev
```

### 3. Frontend setup

```bash
cd frontend
npm install
npm start
```

Browser mein: http://localhost:3000

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/signup | No | New user register |
| POST | /api/auth/login | No | Login |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/users | Yes | All users |
| GET | /api/messages/:userId | Yes | Chat history |
| POST | /api/messages | Yes | Send message |

## Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| user_online | Client → Server | User online mark karo |
| online_users | Server → All | Online users list |
| send_message | Client → Server | Message bhejo |
| receive_message | Server → Client | Message receive karo |
| typing | Client → Server | Typing shuru |
| stop_typing | Client → Server | Typing band |
| user_typing | Server → Client | Doosra type kar raha hai |
