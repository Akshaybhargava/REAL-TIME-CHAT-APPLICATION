import React, { useState, useRef, useEffect } from 'react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import UsersList from './UsersList';
import './ChatRoom.css';

const ChatRoom = ({ 
  username, 
  messages, 
  users, 
  typingUsers, 
  onSendMessage, 
  onTyping 
}) => {
  const [showUsers, setShowUsers] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="chat-room">
      <div className="chat-header">
        <h2>Chat Room</h2>
        <div className="header-controls">
          <span className="online-count">
            {users.length} user{users.length !== 1 ? 's' : ''} online
          </span>
          <button 
            className="users-toggle"
            onClick={() => setShowUsers(!showUsers)}
          >
            {showUsers ? 'Hide Users' : 'Show Users'}
          </button>
        </div>
      </div>

      <div className="chat-content">
        <div className="messages-container">
          <MessageList 
            messages={messages} 
            currentUsername={username}
            typingUsers={typingUsers}
          />
          <div ref={messagesEndRef} />
        </div>

        {showUsers && (
          <div className="users-sidebar">
            <UsersList users={users} currentUsername={username} />
          </div>
        )}
      </div>

      <MessageInput 
        onSendMessage={onSendMessage}
        onTyping={onTyping}
      />
    </div>
  );
};

export default ChatRoom;
