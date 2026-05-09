const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const messageRoutes = require('./routes/messageRoutes')

const app = express()
const server = http.createServer(app)

// Socket.io setup with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
})

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }))
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/messages', messageRoutes)

app.get('/', (req, res) => res.json({ message: 'Chat API running' }))

// Socket.io — real-time chat
// online users ka map: userId -> socketId
const onlineUsers = new Map()

io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  // User online ho gaya
  socket.on('user_online', (userId) => {
    onlineUsers.set(userId, socket.id)
    io.emit('online_users', Array.from(onlineUsers.keys()))
    console.log(`User ${userId} is online`)
  })

  // Message send karna
  socket.on('send_message', (data) => {
    const { receiverId, message } = data
    const receiverSocketId = onlineUsers.get(receiverId)

    if (receiverSocketId) {
      // Receiver online hai — directly bhejo
      io.to(receiverSocketId).emit('receive_message', message)
    }
    // Sender ko bhi confirm bhejo
    socket.emit('message_sent', message)
  })

  // Typing indicator
  socket.on('typing', ({ receiverId, senderId, senderName }) => {
    const receiverSocketId = onlineUsers.get(receiverId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('user_typing', { senderId, senderName })
    }
  })

  socket.on('stop_typing', ({ receiverId }) => {
    const receiverSocketId = onlineUsers.get(receiverId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('user_stop_typing')
    }
  })

  // Disconnect
  socket.on('disconnect', () => {
    onlineUsers.forEach((socketId, userId) => {
      if (socketId === socket.id) {
        onlineUsers.delete(userId)
      }
    })
    io.emit('online_users', Array.from(onlineUsers.keys()))
    console.log('User disconnected:', socket.id)
  })
})

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')
    server.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    })
  })
  .catch((err) => console.error('MongoDB connection error:', err))
