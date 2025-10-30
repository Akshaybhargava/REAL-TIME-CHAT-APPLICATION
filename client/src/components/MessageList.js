import React from 'react';
import './MessageList.css';

const MessageList = ({ messages, currentUsername, typingUsers }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="message-list">
      {messages.map((message, index) => (
        <div 
          key={message.id || index} 
          className={`message ${
            message.type === 'notification' 
              ? 'notification' 
              : message.username === currentUsername 
                ? 'own-message' 
                : 'other-message'
          }`}
        >
          {message.type === 'notification' ? (
            <div className="notification-content">
              <span className="notification-text">{message.message}</span>
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
          ) : (
            <div className="message-content">
              <div className="message-header">
                <span className="username">{message.username}</span>
                <span className="message-time">{formatTime(message.timestamp)}</span>
              </div>
              <div className="message-text">{message.message}</div>
            </div>
          )}
        </div>
      ))}
      
      {typingUsers.length > 0 && (
        <div className="typing-indicator">
          <div className="typing-content">
            <span className="typing-text">
              {typingUsers.length === 1 
                ? `${typingUsers[0]} is typing...`
                : `${typingUsers.join(', ')} are typing...`
              }
            </span>
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageList;
