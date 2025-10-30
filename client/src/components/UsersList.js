import React from 'react';
import './UsersList.css';

const UsersList = ({ users, currentUsername }) => {
  const formatJoinTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="users-list">
      <h3>Online Users ({users.length})</h3>
      <div className="users-container">
        {users.map((user) => (
          <div 
            key={user.id} 
            className={`user-item ${user.username === currentUsername ? 'current-user' : ''}`}
          >
            <div className="user-info">
              <span className="username">
                {user.username}
                {user.username === currentUsername && ' (You)'}
              </span>
              <span className="join-time">
                Joined at {formatJoinTime(user.joinTime)}
              </span>
            </div>
            <div className="user-status online"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UsersList;
