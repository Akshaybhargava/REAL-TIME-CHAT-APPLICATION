require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Import routes
const authRoutes = require('./routes/auth');
const messageRoutes = require('./routes/messages');
const userRoutes = require('./routes/users');

// Import models
const User = require('./models/User');
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? true  // Allow all origins in production (Heroku handles this)
      : ["http://localhost:3000", "http://127.0.0.1:3000", "http://192.168.29.125:3000"],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chatapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);

// Serve static files from React build
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });
}

// Store connected users with socket mapping
const connectedUsers = new Map(); // socketId -> userId
const userSockets = new Map(); // userId -> socketId

// Socket.io authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      console.log('Socket connection without token');
      return next(new Error('Authentication error'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      console.log('Socket connection with invalid user');
      return next(new Error('User not found'));
    }

    socket.userId = user._id.toString();
    socket.user = user;
    console.log(`Socket authenticated for user: ${user.username}`);
    next();
  } catch (error) {
    console.error('Socket authentication error:', error.message);
    next(new Error('Authentication failed'));
  }
});

io.on('connection', async (socket) => {
  console.log(`User ${socket.user.username} connected:`, socket.id);

  // Store user connection
  connectedUsers.set(socket.id, socket.userId);
  userSockets.set(socket.userId, socket.id);

  // Update user online status
  await User.findByIdAndUpdate(socket.userId, {
    isOnline: true,
    lastSeen: new Date()
  });

  // Join user to general room
  socket.join('general');

  // Broadcast user joined
  socket.broadcast.to('general').emit('userJoined', {
    user: {
      id: socket.user._id,
      username: socket.user.username,
      avatar: socket.user.avatar
    },
    message: `${socket.user.username} joined the chat`,
    timestamp: new Date()
  });

  // Send online users list
  const onlineUsers = await User.find({ isOnline: true })
    .select('username avatar isOnline lastSeen');
  io.to('general').emit('onlineUsers', onlineUsers);

  // Handle joining specific rooms
  socket.on('joinRoom', (room) => {
    socket.leave('general');
    socket.join(room);
    console.log(`${socket.user.username} joined room: ${room}`);
  });

  // Handle sending messages
  socket.on('sendMessage', async (messageData) => {
    try {
      const { content, room = 'general', replyTo } = messageData;

      // Create message in database
      const message = new Message({
        sender: socket.userId,
        content,
        room,
        replyTo: replyTo || undefined
      });

      await message.save();
      await message.populate('sender', 'username avatar');
      
      if (replyTo) {
        await message.populate('replyTo', 'content sender');
      }

      // Broadcast message to room
      io.to(room).emit('newMessage', message);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('messageError', { message: 'Failed to send message' });
    }
  });

  // Handle message editing
  socket.on('editMessage', async (data) => {
    try {
      const { messageId, content } = data;
      
      const message = await Message.findById(messageId);
      if (!message || message.sender.toString() !== socket.userId) {
        return socket.emit('messageError', { message: 'Cannot edit this message' });
      }

      // Check if message is not too old (15 minutes)
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
      if (message.createdAt < fifteenMinutesAgo) {
        return socket.emit('messageError', { message: 'Message too old to edit' });
      }

      message.content = content;
      message.edited = true;
      message.editedAt = new Date();
      await message.save();
      await message.populate('sender', 'username avatar');

      io.to(message.room).emit('messageEdited', message);
    } catch (error) {
      console.error('Edit message error:', error);
      socket.emit('messageError', { message: 'Failed to edit message' });
    }
  });

  // Handle message deletion
  socket.on('deleteMessage', async (messageId) => {
    try {
      const message = await Message.findById(messageId);
      if (!message || message.sender.toString() !== socket.userId) {
        return socket.emit('messageError', { message: 'Cannot delete this message' });
      }

      await Message.findByIdAndDelete(messageId);
      io.to(message.room).emit('messageDeleted', messageId);
    } catch (error) {
      console.error('Delete message error:', error);
      socket.emit('messageError', { message: 'Failed to delete message' });
    }
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    const { room = 'general', isTyping } = data;
    socket.broadcast.to(room).emit('userTyping', {
      userId: socket.userId,
      username: socket.user.username,
      isTyping
    });
  });

  // Handle message reactions
  socket.on('reactToMessage', async (data) => {
    try {
      const { messageId, emoji } = data;
      
      const message = await Message.findById(messageId);
      if (!message) {
        return socket.emit('messageError', { message: 'Message not found' });
      }

      // Check if user already reacted with this emoji
      const existingReaction = message.reactions.find(
        reaction => reaction.user.toString() === socket.userId && reaction.emoji === emoji
      );

      if (existingReaction) {
        // Remove reaction
        message.reactions = message.reactions.filter(
          reaction => !(reaction.user.toString() === socket.userId && reaction.emoji === emoji)
        );
      } else {
        // Add reaction
        message.reactions.push({
          user: socket.userId,
          emoji
        });
      }

      await message.save();
      await message.populate('reactions.user', 'username');

      io.to(message.room).emit('messageReaction', {
        messageId,
        reactions: message.reactions
      });
    } catch (error) {
      console.error('React to message error:', error);
      socket.emit('messageError', { message: 'Failed to react to message' });
    }
  });

  // Handle user disconnection
  socket.on('disconnect', async () => {
    console.log(`User ${socket.user.username} disconnected:`, socket.id);

    // Remove from connected users
    connectedUsers.delete(socket.id);
    userSockets.delete(socket.userId);

    // Update user offline status
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: false,
      lastSeen: new Date()
    });

    // Broadcast user left
    socket.broadcast.emit('userLeft', {
      user: {
        id: socket.user._id,
        username: socket.user.username,
        avatar: socket.user.avatar
      },
      message: `${socket.user.username} left the chat`,
      timestamp: new Date()
    });

    // Send updated online users list
    const onlineUsers = await User.find({ isOnline: true })
      .select('username avatar isOnline lastSeen');
    socket.broadcast.emit('onlineUsers', onlineUsers);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
