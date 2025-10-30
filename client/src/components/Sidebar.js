import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import toast from 'react-hot-toast';
import { 
  MessageCircle, 
  User, 
  Settings, 
  LogOut, 
  Users, 
  Hash,
  ChevronDown,
  ChevronRight,
  Plus
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ currentView, onViewChange, currentRoom, onRoomChange }) => {
  const [showRooms, setShowRooms] = useState(true);
  const [showUsers, setShowUsers] = useState(true);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [customRooms, setCustomRooms] = useState([]);
  const { user, logout } = useAuth();
  const { onlineUsers } = useSocket();

  const rooms = [
    { id: 'general', name: 'General', icon: Hash },
    { id: 'random', name: 'Random', icon: Hash },
    { id: 'tech', name: 'Tech Talk', icon: Hash },
    { id: 'gaming', name: 'Gaming', icon: Hash },
  ];

  const allRooms = [...rooms, ...customRooms];

  const handleCreateRoom = () => {
    if (newRoomName.trim()) {
      const roomId = newRoomName.toLowerCase().replace(/\s+/g, '-');
      
      // Check if room already exists
      if (allRooms.some(room => room.id === roomId)) {
        toast.error('Room already exists!');
        return;
      }
      
      const newRoom = {
        id: roomId,
        name: newRoomName.trim(),
        icon: Hash,
        isCustom: true
      };
      
      setCustomRooms(prev => [...prev, newRoom]);
      setNewRoomName('');
      setShowCreateRoom(false);
      
      // Switch to the new room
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

  const menuItems = [
    { id: 'chat', name: 'Chat', icon: MessageCircle },
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
    }
  };

  return (
    <div className="sidebar">
      {/* User Profile Section */}
      <div className="sidebar-header">
        <div className="user-info">
          <div className="user-avatar">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.username} />
            ) : (
              <div className="avatar-placeholder">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="online-indicator"></div>
          </div>
          <div className="user-details">
            <h3>{user?.username}</h3>
            <p>Online</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="sidebar-section">
        <div className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                onClick={() => onViewChange(item.id)}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Rooms Section */}
      <div className="sidebar-section">
        <div className="section-header">
          <button
            className="section-toggle"
            onClick={() => setShowRooms(!showRooms)}
          >
            {showRooms ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <span>Rooms</span>
          </button>
          <button 
            className="add-button" 
            title="Create Room"
            onClick={() => setShowCreateRoom(true)}
          >
            <Plus size={16} />
          </button>
        </div>
        
        {showRooms && (
          <div className="rooms-list">
            {allRooms.map((room) => {
              const Icon = room.icon;
              return (
                <div key={room.id} className="room-item-container">
                  <button
                    className={`room-item ${currentRoom === room.id ? 'active' : ''}`}
                    onClick={() => onRoomChange(room.id)}
                  >
                    <Icon size={16} />
                    <span>{room.name}</span>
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
        )}
      </div>

      {/* Online Users Section */}
      <div className="sidebar-section">
        <div className="section-header">
          <button
            className="section-toggle"
            onClick={() => setShowUsers(!showUsers)}
          >
            {showUsers ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <span>Online ({onlineUsers.length})</span>
          </button>
        </div>
        
        {showUsers && (
          <div className="users-list">
            {onlineUsers.map((onlineUser) => (
              <div key={onlineUser._id} className="user-item">
                <div className="user-avatar-small">
                  {onlineUser.avatar ? (
                    <img src={onlineUser.avatar} alt={onlineUser.username} />
                  ) : (
                    <div className="avatar-placeholder-small">
                      {onlineUser.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="online-dot"></div>
                </div>
                <span className="username">{onlineUser.username}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Logout Button */}
      <div className="sidebar-footer">
        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
