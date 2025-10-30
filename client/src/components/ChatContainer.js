import React, { useState, useRef, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import EnhancedMessageList from './EnhancedMessageList';
import EnhancedMessageInput from './EnhancedMessageInput';
import { Hash, Users, Search, MoreVertical, Settings, Palette, Moon, Sun } from 'lucide-react';
import './ChatContainer.css';

const ChatContainer = ({ currentRoom, onRoomChange, isLoading, onViewChange }) => {
  const [showUsersList, setShowUsersList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredMessages, setFilteredMessages] = useState([]);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const { messages, onlineUsers, typingUsers } = useSocket();
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Filter messages based on search query
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = messages.filter(message =>
        message.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.sender?.username?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredMessages(filtered);
    } else {
      setFilteredMessages(messages);
    }
  }, [messages, searchQuery]);

  const getRoomDisplayName = (room) => {
    const roomNames = {
      general: 'General',
      random: 'Random',
      tech: 'Tech Talk',
      gaming: 'Gaming'
    };
    return roomNames[room] || room;
  };

  const getRoomDescription = (room) => {
    const descriptions = {
      general: 'General discussion for everyone',
      random: 'Random topics and fun conversations',
      tech: 'Technology discussions and programming',
      gaming: 'Gaming news, reviews, and discussions'
    };
    return descriptions[room] || 'Chat room';
  };

  const currentTypingUsers = typingUsers.filter(
    typing => typing.userId !== user?.id
  );

  const getCurrentTheme = () => {
    return document.documentElement.getAttribute('data-theme') || 'light';
  };

  const toggleTheme = () => {
    const currentTheme = getCurrentTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    setShowMoreOptions(false);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showMoreOptions && !event.target.closest('.more-options-container')) {
        setShowMoreOptions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMoreOptions]);

  return (
    <div className="chat-container">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="room-info">
          <div className="room-icon">
            <Hash size={24} />
          </div>
          <div className="room-details">
            <h2>{getRoomDisplayName(currentRoom)}</h2>
            <p>{getRoomDescription(currentRoom)}</p>
          </div>
        </div>

        <div className="header-actions">
          {/* Search */}
          <div className="search-container">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Users Toggle */}
          <button
            className={`users-toggle ${showUsersList ? 'active' : ''}`}
            onClick={() => setShowUsersList(!showUsersList)}
            title="Toggle Users List"
          >
            <Users size={20} />
            <span>{onlineUsers.length}</span>
          </button>

          {/* More Options */}
          <div className="more-options-container">
            <button 
              className={`more-options ${showMoreOptions ? 'active' : ''}`} 
              onClick={() => setShowMoreOptions(!showMoreOptions)}
              title="More Options"
            >
              <MoreVertical size={20} />
            </button>
            
            {showMoreOptions && (
              <div className="more-options-menu">
                <button onClick={toggleTheme} className="menu-item">
                  {getCurrentTheme() === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                  {getCurrentTheme() === 'light' ? 'Dark Mode' : 'Light Mode'}
                </button>
                <button onClick={() => {
                  setShowMoreOptions(false);
                  onViewChange && onViewChange('settings');
                }} className="menu-item">
                  <Palette size={16} />
                  Themes
                </button>
                <button onClick={() => {
                  setShowMoreOptions(false);
                  onViewChange && onViewChange('settings');
                }} className="menu-item">
                  <Settings size={16} />
                  Settings
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chat Content */}
      <div className="chat-content">
        <div className="messages-section">
          {isLoading ? (
            <div className="loading-messages">
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Loading messages...</p>
              </div>
            </div>
          ) : (
            <>
              <EnhancedMessageList 
                messages={filteredMessages}
                currentUser={user}
                typingUsers={currentTypingUsers}
                searchQuery={searchQuery}
              />
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Users Sidebar */}
        {showUsersList && (
          <div className="users-sidebar">
            <div className="users-header">
              <h3>Online Users ({onlineUsers.length})</h3>
            </div>
            <div className="users-list">
              {onlineUsers.map((onlineUser) => (
                <div 
                  key={onlineUser._id} 
                  className={`user-item ${onlineUser._id === user?.id ? 'current-user' : ''}`}
                >
                  <div className="user-avatar">
                    {onlineUser.avatar ? (
                      <img src={onlineUser.avatar} alt={onlineUser.username} />
                    ) : (
                      <div className="avatar-placeholder">
                        {onlineUser.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="online-indicator"></div>
                  </div>
                  <div className="user-info">
                    <span className="username">
                      {onlineUser.username}
                      {onlineUser._id === user?.id && ' (You)'}
                    </span>
                    <span className="user-status">Online</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Message Input */}
      <EnhancedMessageInput currentRoom={currentRoom} />
    </div>
  );
};

export default ChatContainer;
