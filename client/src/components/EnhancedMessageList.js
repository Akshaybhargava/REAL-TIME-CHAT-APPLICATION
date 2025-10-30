import React, { useState } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { 
  MoreHorizontal, 
  Edit3, 
  Trash2, 
  Reply, 
  Smile,
  Copy,
  Check,
  X
} from 'lucide-react';
import './EnhancedMessageList.css';

const EnhancedMessageList = ({ messages, currentUser, typingUsers, searchQuery }) => {
  const [editingMessage, setEditingMessage] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [showMessageMenu, setShowMessageMenu] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(null);
  
  const { editMessage, deleteMessage, reactToMessage } = useSocket();

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleEditStart = (message) => {
    setEditingMessage(message._id);
    setEditContent(message.content);
    setShowMessageMenu(null);
  };

  const handleEditSave = () => {
    if (editContent.trim() && editContent !== messages.find(m => m._id === editingMessage)?.content) {
      editMessage(editingMessage, editContent.trim());
    }
    setEditingMessage(null);
    setEditContent('');
  };

  const handleEditCancel = () => {
    setEditingMessage(null);
    setEditContent('');
  };

  const handleDelete = (messageId) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      deleteMessage(messageId);
    }
    setShowMessageMenu(null);
  };

  const handleReaction = (messageId, emoji) => {
    reactToMessage(messageId, emoji);
    setShowEmojiPicker(null);
  };

  const handleCopyMessage = (content) => {
    navigator.clipboard.writeText(content);
    setShowMessageMenu(null);
  };

  const highlightSearchTerm = (text, searchTerm) => {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.split(regex).map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="search-highlight">{part}</mark>
      ) : part
    );
  };

  const commonEmojis = ['👍', '❤️', '😂', '😮', '😢', '😡', '👏', '🎉'];

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.createdAt);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <div className="enhanced-message-list">
      {Object.entries(groupedMessages).map(([date, dateMessages]) => (
        <div key={date}>
          <div className="date-separator">
            <span>{date}</span>
          </div>
          
          {dateMessages.map((message) => {
            const isOwnMessage = message.sender?._id === currentUser?.id;
            const isEditing = editingMessage === message._id;
            
            return (
              <div 
                key={message._id} 
                className={`message-wrapper ${isOwnMessage ? 'own-message' : 'other-message'}`}
              >
                <div className="message-content">
                  {/* Avatar */}
                  {!isOwnMessage && (
                    <div className="message-avatar">
                      {message.sender?.avatar ? (
                        <img src={message.sender.avatar} alt={message.sender.username} />
                      ) : (
                        <div className="avatar-placeholder">
                          {message.sender?.username?.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message Body */}
                  <div className="message-body">
                    {/* Header */}
                    {!isOwnMessage && (
                      <div className="message-header">
                        <span className="sender-name">{message.sender?.username}</span>
                        <span className="message-time">{formatTime(message.createdAt)}</span>
                      </div>
                    )}

                    {/* Content */}
                    <div className="message-text-container">
                      {isEditing ? (
                        <div className="edit-container">
                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="edit-textarea"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleEditSave();
                              } else if (e.key === 'Escape') {
                                handleEditCancel();
                              }
                            }}
                          />
                          <div className="edit-actions">
                            <button onClick={handleEditCancel} className="edit-cancel">
                              <X size={16} />
                            </button>
                            <button onClick={handleEditSave} className="edit-save">
                              <Check size={16} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="message-text">
                          {highlightSearchTerm(message.content, searchQuery)}
                          {message.edited && (
                            <span className="edited-indicator">(edited)</span>
                          )}
                        </div>
                      )}

                      {/* Own message time */}
                      {isOwnMessage && !isEditing && (
                        <div className="own-message-time">
                          {formatTime(message.createdAt)}
                        </div>
                      )}
                    </div>

                    {/* Reactions */}
                    {message.reactions && message.reactions.length > 0 && (
                      <div className="message-reactions">
                        {message.reactions.reduce((acc, reaction) => {
                          const existing = acc.find(r => r.emoji === reaction.emoji);
                          if (existing) {
                            existing.count++;
                            existing.users.push(reaction.user);
                          } else {
                            acc.push({
                              emoji: reaction.emoji,
                              count: 1,
                              users: [reaction.user]
                            });
                          }
                          return acc;
                        }, []).map((reaction, index) => (
                          <button
                            key={index}
                            className="reaction-button"
                            onClick={() => handleReaction(message._id, reaction.emoji)}
                            title={reaction.users.map(u => u.username).join(', ')}
                          >
                            {reaction.emoji} {reaction.count}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Message Actions */}
                    {!isEditing && (
                      <div className="message-actions">
                        <button
                          className="action-button"
                          onClick={() => setShowEmojiPicker(showEmojiPicker === message._id ? null : message._id)}
                        >
                          <Smile size={16} />
                        </button>
                        
                        {isOwnMessage && (
                          <button
                            className="action-button"
                            onClick={() => setShowMessageMenu(showMessageMenu === message._id ? null : message._id)}
                          >
                            <MoreHorizontal size={16} />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Emoji Picker */}
                    {showEmojiPicker === message._id && (
                      <div className="emoji-picker">
                        {commonEmojis.map((emoji) => (
                          <button
                            key={emoji}
                            className="emoji-button"
                            onClick={() => handleReaction(message._id, emoji)}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Message Menu */}
                    {showMessageMenu === message._id && isOwnMessage && (
                      <div className="message-menu">
                        <button onClick={() => handleEditStart(message)}>
                          <Edit3 size={16} />
                          Edit
                        </button>
                        <button onClick={() => handleCopyMessage(message.content)}>
                          <Copy size={16} />
                          Copy
                        </button>
                        <button 
                          onClick={() => handleDelete(message._id)}
                          className="delete-option"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {/* Typing Indicators */}
      {typingUsers.length > 0 && (
        <div className="typing-indicators">
          {typingUsers.map((typing) => (
            <div key={typing.userId} className="typing-indicator">
              <div className="typing-avatar">
                <div className="avatar-placeholder">
                  {typing.username.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="typing-content">
                <span className="typing-text">{typing.username} is typing</span>
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EnhancedMessageList;
