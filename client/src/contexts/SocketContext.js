import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const { user, token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token && user) {
      // Create socket connection with authentication
      const newSocket = io(
        window.location.hostname === 'localhost' 
          ? 'http://localhost:5000' 
          : `http://${window.location.hostname}:5000`,
        {
          auth: {
            token: token
          },
          transports: ['websocket', 'polling'],
          upgrade: true,
          rememberUpgrade: true,
          timeout: 20000,
          forceNew: true
        }
      );

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setSocket(newSocket);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        if (error.type === 'TransportError') {
          console.log('Transport error - trying to reconnect...');
          // Don't show toast for transport errors as they're often temporary
        } else {
          toast.error('Failed to connect to server');
        }
      });

      newSocket.on('disconnect', (reason) => {
        console.log('Disconnected:', reason);
        if (reason === 'io server disconnect') {
          // Server disconnected, try to reconnect
          newSocket.connect();
        }
      });

      newSocket.on('reconnect', (attemptNumber) => {
        console.log('Reconnected after', attemptNumber, 'attempts');
        toast.success('Reconnected to server');
      });

      newSocket.on('reconnect_error', (error) => {
        console.error('Reconnection error:', error);
      });

      // Listen for new messages
      newSocket.on('newMessage', (message) => {
        setMessages(prev => [...prev, message]);
        
        // Show notification if message is from another user
        if (message.sender._id !== user.id) {
          toast.success(`New message from ${message.sender.username}`);
        }
      });

      // Listen for message edits
      newSocket.on('messageEdited', (editedMessage) => {
        setMessages(prev => 
          prev.map(msg => 
            msg._id === editedMessage._id ? editedMessage : msg
          )
        );
      });

      // Listen for message deletions
      newSocket.on('messageDeleted', (messageId) => {
        setMessages(prev => prev.filter(msg => msg._id !== messageId));
      });

      // Listen for message reactions
      newSocket.on('messageReaction', ({ messageId, reactions }) => {
        setMessages(prev => 
          prev.map(msg => 
            msg._id === messageId ? { ...msg, reactions } : msg
          )
        );
      });

      // Listen for user joined
      newSocket.on('userJoined', (data) => {
        toast.success(data.message);
      });

      // Listen for user left
      newSocket.on('userLeft', (data) => {
        toast(data.message, { icon: '👋' });
      });

      // Listen for online users updates
      newSocket.on('onlineUsers', (users) => {
        setOnlineUsers(users);
      });

      // Listen for typing indicators
      newSocket.on('userTyping', (data) => {
        if (data.isTyping) {
          setTypingUsers(prev => 
            [...prev.filter(user => user.userId !== data.userId), data]
          );
        } else {
          setTypingUsers(prev => 
            prev.filter(user => user.userId !== data.userId)
          );
        }
      });

      // Listen for errors
      newSocket.on('messageError', (error) => {
        toast.error(error.message);
      });

      return () => {
        newSocket.close();
        setSocket(null);
        setOnlineUsers([]);
        setMessages([]);
        setTypingUsers([]);
      };
    }
  }, [isAuthenticated, token, user]);

  const sendMessage = (content, room = 'general', replyTo = null) => {
    if (socket) {
      socket.emit('sendMessage', { content, room, replyTo });
    }
  };

  const editMessage = (messageId, content) => {
    if (socket) {
      socket.emit('editMessage', { messageId, content });
    }
  };

  const deleteMessage = (messageId) => {
    if (socket) {
      socket.emit('deleteMessage', messageId);
    }
  };

  const reactToMessage = (messageId, emoji) => {
    if (socket) {
      socket.emit('reactToMessage', { messageId, emoji });
    }
  };

  const sendTyping = (isTyping, room = 'general') => {
    if (socket) {
      socket.emit('typing', { isTyping, room });
    }
  };

  const joinRoom = (room) => {
    if (socket) {
      socket.emit('joinRoom', room);
      setMessages([]); // Clear messages when switching rooms
    }
  };

  const value = {
    socket,
    onlineUsers,
    messages,
    typingUsers,
    sendMessage,
    editMessage,
    deleteMessage,
    reactToMessage,
    sendTyping,
    joinRoom,
    setMessages,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;
