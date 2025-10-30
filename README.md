# Advanced Real-time Chat Application

A comprehensive real-time chat application built with React.js, Node.js, Socket.io, and MongoDB, featuring advanced authentication, user management, and modern UI components.

## 🚀 Features

### Core Features
- **🔐 User Authentication** - JWT-based signup/login system
- **💬 Real-time Messaging** - Instant message delivery using Socket.io
- **👥 User Management** - Profile management with avatars and bio
- **🏠 Multiple Chat Rooms** - General, Tech, Gaming, and Random rooms
- **⚡ Live User Presence** - See who's online in real-time
- **✍️ Typing Indicators** - See when other users are typing
- **📱 Responsive Design** - Works perfectly on desktop and mobile

### Advanced Features
- **✏️ Message Editing** - Edit messages within 15 minutes
- **🗑️ Message Deletion** - Delete your own messages
- **😀 Message Reactions** - React to messages with emojis
- **🔍 Message Search** - Search through chat history
- **🌙 Dark/Light Theme** - Toggle between themes
- **🔔 Notifications** - Toast notifications for new messages
- **⚙️ User Settings** - Customize notifications and preferences
- **📊 User Profiles** - Detailed profile pages with stats

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time communication
- **MongoDB** - Database for persistence
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **Socket.io Client** - Real-time client
- **Axios** - HTTP client
- **Context API** - State management
- **React Hot Toast** - Notifications
- **Lucide React** - Modern icons

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **MongoDB** (v5 or higher)
- **npm** or **yarn**
- **Git** (optional)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd newproject3
```

### 2. Install Dependencies

**Install server dependencies:**
```bash
npm install
```

**Install client dependencies:**
```bash
cd client
npm install
cd ..
```

### 3. Set Up MongoDB

**Option A: Local MongoDB Installation**
1. Download and install MongoDB Community Edition
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string
4. Update `.env` file with your connection string

### 4. Environment Configuration

Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
NODE_ENV=development
```

**Important:** Change the `JWT_SECRET` to a secure random string in production!

### 5. Start the Application

**Option 1: Development Mode (Recommended)**
```bash
npm run dev
```
This starts both server and client concurrently.

**Option 2: Separate Terminals**

Terminal 1 (Server):
```bash
npm run server
```

Terminal 2 (Client):
```bash
npm run client
```

### 6. Access the Application

Open your browser and navigate to:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`

## 📁 Project Structure

```
newproject3/
├── 📁 models/              # Database models
│   ├── User.js            # User schema
│   └── Message.js         # Message schema
├── 📁 routes/              # API routes
│   ├── auth.js            # Authentication routes
│   ├── messages.js        # Message routes
│   └── users.js           # User routes
├── 📁 middleware/          # Custom middleware
│   └── auth.js            # JWT authentication
├── 📁 client/              # React frontend
│   ├── 📁 public/
│   ├── 📁 src/
│   │   ├── 📁 components/  # React components
│   │   ├── 📁 contexts/    # React contexts
│   │   ├── 📁 pages/       # Page components
│   │   ├── 📁 services/    # API services
│   │   └── 📁 utils/       # Utility functions
│   └── package.json
├── server.js              # Main server file
├── package.json           # Server dependencies
├── .env                   # Environment variables
└── README.md
```

## 🎯 Usage Guide

### Getting Started
1. **Sign Up**: Create a new account with username, email, and password
2. **Login**: Sign in with your credentials
3. **Join Chat**: Start chatting in the General room
4. **Switch Rooms**: Click on different rooms in the sidebar
5. **Customize**: Update your profile and settings

### Key Features Usage

**Messaging:**
- Type and press Enter to send messages
- Right-click your messages to edit or delete
- Click emoji button to react to messages
- Use search bar to find specific messages

**Profile Management:**
- Click "Profile" in sidebar to update your information
- Add avatar URL and bio
- View your account statistics

**Settings:**
- Toggle between light and dark themes
- Enable/disable notifications and sounds
- Customize your experience

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Messages
- `GET /api/messages` - Get messages for room
- `POST /api/messages` - Send new message
- `PUT /api/messages/:id` - Edit message
- `DELETE /api/messages/:id` - Delete message
- `POST /api/messages/:id/react` - React to message

### Users
- `GET /api/users` - Get online users
- `GET /api/users/profile/:id` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/settings` - Update settings
- `POST /api/users/search` - Search users

## 🔌 Socket.io Events

### Client to Server
- `sendMessage` - Send a new message
- `editMessage` - Edit existing message
- `deleteMessage` - Delete message
- `reactToMessage` - Add/remove reaction
- `typing` - Send typing indicator
- `joinRoom` - Join specific room

### Server to Client
- `newMessage` - Receive new message
- `messageEdited` - Message was edited
- `messageDeleted` - Message was deleted
- `messageReaction` - Message reaction updated
- `userJoined` - User joined chat
- `userLeft` - User left chat
- `onlineUsers` - Updated users list
- `userTyping` - User typing indicator

## 🎨 Customization

### Themes
The application supports light and dark themes. Themes are controlled by CSS custom properties in `App.css`:

```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #333333;
  /* ... other variables */
}

[data-theme="dark"] {
  --bg-primary: #2c2c2c;
  --text-primary: #ffffff;
  /* ... other variables */
}
```

### Adding New Rooms
To add new chat rooms, update the `rooms` array in `Sidebar.js`:

```javascript
const rooms = [
  { id: 'general', name: 'General', icon: Hash },
  { id: 'your-room', name: 'Your Room', icon: Hash },
  // Add more rooms here
];
```

## 🚀 Deployment

### Development
- Server: `http://localhost:5000`
- Client: `http://localhost:3000`

### Production

1. **Build the client:**
   ```bash
   cd client
   npm run build
   cd ..
   ```

2. **Set environment variables:**
   ```bash
   NODE_ENV=production
   MONGODB_URI=your_production_mongodb_uri
   JWT_SECRET=your_secure_jwt_secret
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

### Deployment Platforms
- **Heroku**: Easy deployment with MongoDB Atlas
- **Vercel**: Frontend deployment
- **Railway**: Full-stack deployment
- **DigitalOcean**: VPS deployment

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Ensure MongoDB is running locally or check your connection string.

**JWT Authentication Error:**
```
Error: jwt malformed
```
**Solution:** Clear browser localStorage and login again.

**Socket Connection Failed:**
```
Error: websocket error
```
**Solution:** Check if server is running and ports are not blocked.

**Build Errors:**
```
Module not found
```
**Solution:** Delete `node_modules` and run `npm install` again.

### Performance Tips
- Use MongoDB indexes for better query performance
- Implement message pagination for large chat histories
- Add rate limiting for API endpoints
- Use Redis for session management in production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Socket.io team for real-time communication
- React team for the amazing UI library
- MongoDB team for the database
- All contributors and users of this project

## 📞 Support

If you have any questions or need help:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the documentation

---

**Happy Chatting! 💬✨**
