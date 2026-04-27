import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import toast from 'react-hot-toast';
import { 
  MessageCircle, 
  MoreVertical,
  Search,
  Hash,
  Plus
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ currentView, onViewChange, currentRoom, onRoomChange }) => {
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [customRooms, setCustomRooms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [lastSeen, setLastSeen] = useState('Online');
  const [isOnline, setIsOnline] = useState(true);
  const { user, logout } = useAuth();

  // Advanced real-time status updates
  useEffect(() => {
    const updateStatus = () => {
      const shouldBeOnline = Math.random() > 0.2; // 80% chance to be online
      
      setIsOnline(shouldBeOnline);
      
      if (shouldBeOnline) {
        setLastSeen('Online');
      } else {
        // More realistic "last seen" times
        const lastSeenMinutes = Math.floor(Math.random() * 60) + 1;
        if (lastSeenMinutes < 60) {
          setLastSeen(`last seen ${lastSeenMinutes} minutes ago`);
        } else if (lastSeenMinutes < 1440) {
          const lastSeenHours = Math.floor(lastSeenMinutes / 60);
          if (lastSeenHours === 1) {
            setLastSeen('last seen 1 hour ago');
          } else {
            setLastSeen(`last seen ${lastSeenHours} hours ago`);
          }
        } else {
          const lastSeenDays = Math.floor(lastSeenMinutes / 1440);
          if (lastSeenDays === 1) {
            setLastSeen('last seen yesterday');
          } else {
            setLastSeen(`last seen ${lastSeenDays} days ago`);
          }
        }
      }
    };

    // Update status every 10 seconds for more frequent updates
    const interval = setInterval(updateStatus, 10000);
    
    // Initial status
    updateStatus();

    return () => clearInterval(interval);
  }, []);

  // Auto-update room timestamps and messages
  useEffect(() => {
    const updateRoomData = () => {
      // This would normally update from real data, but we'll simulate it
      setCustomRooms(prev => prev.map(room => ({
        ...room,
        timestamp: getRandomTimestamp(),
        lastMessage: getRandomMessage(room.name)
      })));
    };

    const interval = setInterval(updateRoomData, 15000); // Update every 15 seconds
    return () => clearInterval(interval);
  }, []);

  const getRandomTimestamp = () => {
    const randomMinutes = Math.floor(Math.random() * 120); // Last 2 hours
    
    if (randomMinutes < 1) {
      return 'Just now';
    } else if (randomMinutes < 60) {
      return `${randomMinutes} minutes ago`;
    } else if (randomMinutes < 120) {
      const hours = Math.floor(randomMinutes / 60);
      return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    } else {
      return 'Yesterday';
    }
  };

  const getRandomMessage = (roomName) => {
    const messages = [
      'How is everyone doing?',
      'Great conversation here!',
      'Anyone online?',
      'Love this chat room!',
      'Thanks for sharing!',
      'Looking forward to more discussions',
      'This is awesome!',
      'Hello everyone! 👋',
      'Good morning all!',
      'Have a great day!'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const rooms = [
    { id: 'general', name: 'General', icon: Hash, lastMessage: 'Welcome to General!', timestamp: '12:30 PM', unread: 2 },
    { id: 'random', name: 'Random', icon: Hash, lastMessage: 'Anyone up for a chat?', timestamp: '11:45 AM', unread: 0 },
    { id: 'tech', name: 'Tech Talk', icon: Hash, lastMessage: 'React is awesome!', timestamp: '10:20 AM', unread: 5 },
    { id: 'gaming', name: 'Gaming', icon: Hash, lastMessage: 'New game released!', timestamp: 'Yesterday', unread: 1 },
  ];

  const allRooms = [...rooms, ...customRooms];

  const handleCreateRoom = () => {
    if (newRoomName.trim()) {
      const roomId = newRoomName.toLowerCase().replace(/\s+/g, '-');
      
      if (allRooms.some(room => room.id === roomId)) {
        toast.error('Room already exists!');
        return;
      }
      
      const newRoom = {
        id: roomId,
        name: newRoomName.trim(),
        icon: Hash,
        isCustom: true,
        lastMessage: 'New room created',
        timestamp: 'Just now',
        unread: 0
      };
      
      setCustomRooms(prev => [...prev, newRoom]);
      setNewRoomName('');
      setShowCreateRoom(false);
      onRoomChange(roomId);
      toast.success(`Room "${newRoom.name}" created!`);
    } else {
      toast.error('Please enter a room name');
    }
  };

  const handleDeleteRoom = (roomId) => {
    const roomToDelete = customRooms.find(room => room.id === roomId);
    if (roomToDelete && window.confirm(`Delete room "${roomToDelete.name}"?`)) {
      setCustomRooms(prev => prev.filter(room => room.id !== roomId));
      if (currentRoom === roomId) {
        onRoomChange('general');
      }
      toast.success(`Room "${roomToDelete.name}" deleted!`);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
    }
  };

  const handleStatusClick = () => {
    toast('Status clicked - Feature coming soon!');
  };

  const handleNewChatClick = () => {
    setShowCreateRoom(true);
    toast('Click on a room to start chatting, or create a new room!');
  };

  const handleMenuClick = () => {
    setShowProfileMenu(!showProfileMenu);
  };

  const filteredRooms = allRooms.filter(room => 
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="user-profile">
          <img 
            src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.username}&background=00a884&color=fff&size=40`} 
            alt={user?.username} 
            className="profile-avatar"
            onClick={() => toast('Profile clicked!')}
          />
          <div className="user-status-info">
            <div className="user-name">{user?.username}</div>
            <div className={`user-status ${isOnline ? 'online' : 'offline'}`}>
              {lastSeen}
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button className="header-btn" title="Status" onClick={handleStatusClick}>
            <MessageCircle size={20} />
          </button>
          <button className="header-btn" title="New chat" onClick={handleNewChatClick}>
            <Plus size={20} />
          </button>
          <div className="menu-container">
            <button className="header-btn" title="Menu" onClick={handleMenuClick}>
              <MoreVertical size={20} />
            </button>
            {showProfileMenu && (
              <div className="profile-menu">
                <button onClick={() => { onViewChange('profile'); setShowProfileMenu(false); }}>
                  Profile
                </button>
                <button onClick={() => { onViewChange('settings'); setShowProfileMenu(false); }}>
                  Settings
                </button>
                <button onClick={() => { handleLogout(); setShowProfileMenu(false); }} className="logout-option">
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="search-container">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          placeholder="Search or start new chat"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Chat List */}
      <div className="chat-list">
        {filteredRooms.map((room) => {
          const Icon = room.icon;
          return (
            <div key={room.id} className="chat-item-container">
              <button
                className={`chat-item ${currentRoom === room.id ? 'active' : ''}`}
                onClick={() => onRoomChange(room.id)}
              >
                <div className="chat-avatar">
                  <div className="room-icon">
                    <Icon size={24} />
                  </div>
                </div>
                <div className="chat-info">
                  <div className="chat-header">
                    <span className="chat-name">{room.name}</span>
                    <span className="chat-timestamp">{room.timestamp}</span>
                  </div>
                  <div className="chat-footer">
                    <span className="last-message">{room.lastMessage}</span>
                    {room.unread > 0 && (
                      <span className="unread-count">{room.unread}</span>
                    )}
                  </div>
                </div>
              </button>
              {room.isCustom && (
                <button
                  className="delete-room-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteRoom(room.id);
                  }}
                  title="Delete Room"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
        
        {/* Create Room Form */}
        {showCreateRoom && (
          <div className="create-room-form">
            <input
              type="text"
              placeholder="Enter room name..."
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleCreateRoom();
                } else if (e.key === 'Escape') {
                  setShowCreateRoom(false);
                  setNewRoomName('');
                }
              }}
              autoFocus
              maxLength={20}
              className="create-room-input"
            />
            <div className="form-actions">
              <button onClick={handleCreateRoom} className="create-btn">
                Create
              </button>
              <button 
                onClick={() => {
                  setShowCreateRoom(false);
                  setNewRoomName('');
                }} 
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
