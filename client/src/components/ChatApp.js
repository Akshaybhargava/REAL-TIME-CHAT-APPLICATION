import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { messagesAPI } from '../services/api';
import Sidebar from './Sidebar';
import ChatContainer from './ChatContainer';
import ProfilePage from './ProfilePage';
import SettingsPage from './SettingsPage';
import './ChatApp.css';

const ChatApp = () => {
  const [currentView, setCurrentView] = useState('chat');
  const [currentRoom, setCurrentRoom] = useState('general');
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { messages, setMessages, joinRoom } = useSocket();

  // Load initial messages
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setIsLoading(true);
        const response = await messagesAPI.getMessages(currentRoom);
        setMessages(response.data.messages);
      } catch (error) {
        console.error('Failed to load messages:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();
  }, [currentRoom, setMessages]);

  const handleRoomChange = (room) => {
    setCurrentRoom(room);
    joinRoom(room);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'chat':
        return (
          <ChatContainer 
            currentRoom={currentRoom}
            onRoomChange={handleRoomChange}
            isLoading={isLoading}
            onViewChange={setCurrentView}
          />
        );
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage onViewChange={setCurrentView} />;
      default:
        return (
          <ChatContainer 
            currentRoom={currentRoom}
            onRoomChange={handleRoomChange}
            isLoading={isLoading}
            onViewChange={setCurrentView}
          />
        );
    }
  };

  return (
    <div className="chat-app">
      <Sidebar 
        currentView={currentView}
        onViewChange={setCurrentView}
        currentRoom={currentRoom}
        onRoomChange={handleRoomChange}
      />
      <div className="main-content">
        {renderContent()}
      </div>
    </div>
  );
};

export default ChatApp;
