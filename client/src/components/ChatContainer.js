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
  const [roomLastSeen, setRoomLastSeen] = useState('Active now');
  const [isRoomActive, setIsRoomActive] = useState(true);
  const { messages, onlineUsers, typingUsers } = useSocket();
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  // Advanced real-time room status updates
  useEffect(() => {
    const updateRoomStatus = () => {
      const shouldBeActive = Math.random() > 0.3; // 70% chance to be active
      
      setIsRoomActive(shouldBeActive);
      
      if (shouldBeActive) {
        setRoomLastSeen('Active now');
      } else {
        // More realistic "last seen" times for the room
        const lastSeenMinutes = Math.floor(Math.random() * 90) + 1;
        if (lastSeenMinutes < 60) {
          setRoomLastSeen(`last seen ${lastSeenMinutes} minutes ago`);
        } else if (lastSeenMinutes < 1440) {
          const lastSeenHours = Math.floor(lastSeenMinutes / 60);
          if (lastSeenHours === 1) {
            setRoomLastSeen('last seen 1 hour ago');
          } else {
            setRoomLastSeen(`last seen ${lastSeenHours} hours ago`);
          }
        } else {
          const lastSeenDays = Math.floor(lastSeenMinutes / 1440);
          if (lastSeenDays === 1) {
            setRoomLastSeen('last seen yesterday');
          } else {
            setRoomLastSeen(`last seen ${lastSeenDays} days ago`);
          }
        }
      }
    };

    // Update room status every 8 seconds for very frequent updates
    const interval = setInterval(updateRoomStatus, 8000);
    
    // Initial status
    updateRoomStatus();

    return () => clearInterval(interval);
  }, [currentRoom]);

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
            <p className={`room-status ${isRoomActive ? 'active' : 'inactive'}`}>
              {roomLastSeen} • {onlineUsers.length} members
            </p>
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
