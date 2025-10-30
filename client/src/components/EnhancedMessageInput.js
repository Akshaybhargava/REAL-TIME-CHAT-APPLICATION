import React, { useState, useRef, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { Send, Smile, Paperclip, Mic, Plus, Image, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import './EnhancedMessageInput.css';

const EnhancedMessageInput = ({ currentRoom }) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const textareaRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordingIntervalRef = useRef(null);
  
  const { sendMessage, sendTyping } = useSocket();

  const commonEmojis = [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣',
    '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰',
    '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜',
    '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏',
    '👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙',
    '👈', '👉', '👆', '👇', '☝️', '✋', '🤚', '🖐️',
    '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍',
    '💯', '💢', '💥', '💫', '💦', '💨', 
  ];

  useEffect(() => {
    adjustTextareaHeight();
  }, [message]);

  useEffect(() => {
    return () => {
      // Cleanup recording if component unmounts while recording
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
    };
  }, [isRecording]);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    
    // Handle typing indicator
    if (!isTyping) {
      setIsTyping(true);
      sendTyping(true, currentRoom);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTyping(false, currentRoom);
    }, 1000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (message.trim()) {
      sendMessage(message.trim(), currentRoom);
      setMessage('');
      
      // Stop typing indicator
      if (isTyping) {
        setIsTyping(false);
        sendTyping(false, currentRoom);
      }
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const insertEmoji = (emoji) => {
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newMessage = message.substring(0, start) + emoji + message.substring(end);
    
    setMessage(newMessage);
    setShowEmojiPicker(false);
    
    // Focus back to textarea and set cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
  };

  const handleAttachment = React.useCallback((type) => {
    try {
      setShowAttachments(false);
      
      switch (type) {
        case 'image':
          if (imageInputRef.current) {
            imageInputRef.current.click();
          }
          break;
        case 'file':
          if (fileInputRef.current) {
            fileInputRef.current.click();
          }
          break;
        case 'voice':
          handleVoiceRecording();
          break;
        default:
          console.log('Unknown attachment type:', type);
          break;
      }
    } catch (error) {
      console.error('Attachment handler error:', error);
      toast.error('Failed to handle attachment');
    }
  }, []);

  const handleFileUpload = async (event, fileType) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error('File size must be less than 10MB');
      return;
    }

    // Validate file type for images
    if (fileType === 'image' && !file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    setIsUploading(true);
    
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('room', currentRoom);
      formData.append('messageType', fileType);

      // For now, we'll simulate the upload and send a text message
      // In a real implementation, you'd upload to a file server
      const fileName = file.name;
      const fileSize = (file.size / 1024).toFixed(1) + ' KB';
      
      // Simulate upload delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (fileType === 'image') {
        // Create a preview URL for images
        const imageUrl = URL.createObjectURL(file);
        sendMessage(`📷 Image: ${fileName} (${fileSize})`, currentRoom);
        toast.success('Image shared successfully!');
        
        // Clean up the object URL after a delay
        setTimeout(() => URL.revokeObjectURL(imageUrl), 60000);
      } else {
        sendMessage(`📎 File: ${fileName} (${fileSize})`, currentRoom);
        toast.success('File shared successfully!');
      }

    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Failed to upload file');
    } finally {
      setIsUploading(false);
      // Reset file input
      event.target.value = '';
    }
  };

  const startRecording = async () => {
    try {
      // Check if browser supports media recording
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error('Voice recording not supported in this browser');
        return;
      }

      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const audioChunks = [];
      
      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // For now, just send a text message indicating voice message
        const duration = Math.floor(recordingTime);
        sendMessage(`🎤 Voice message (${duration}s)`, currentRoom);
        toast.success('Voice message sent!');
        
        // Clean up
        stream.getTracks().forEach(track => track.stop());
        URL.revokeObjectURL(audioUrl);
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      toast.success('🎤 Recording started...');
      
    } catch (error) {
      console.error('Voice recording error:', error);
      
      if (error.name === 'NotAllowedError') {
        toast.error('Microphone permission denied. Please allow microphone access.');
      } else if (error.name === 'NotFoundError') {
        toast.error('No microphone found. Please connect a microphone.');
      } else {
        toast.error('Voice recording not available');
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Clear timer
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  const handleVoiceRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="enhanced-message-input">
      <form onSubmit={handleSubmit} className="input-form">
        <div className="input-container">
          {/* Attachment Button */}
          <div className="attachment-section">
            <button
              type="button"
              className={`attachment-button ${showAttachments ? 'active' : ''}`}
              onClick={() => setShowAttachments(!showAttachments)}
              title="Attach files"
            >
              <Plus size={20} />
            </button>
            
            {showAttachments && (
              <div className="attachments-menu">
                <button onClick={() => handleAttachment('image')}>
                  <Image size={16} />
                  Image
                </button>
                <button onClick={() => handleAttachment('file')}>
                  <FileText size={16} />
                  File
                </button>
                <button 
                  onClick={() => handleAttachment('voice')}
                  className={isRecording ? 'recording' : ''}
                >
                  <Mic size={16} />
                  {isRecording ? `Recording (${recordingTime}s)` : 'Voice'}
                </button>
              </div>
            )}
          </div>

          {/* Text Input */}
          <div className="text-input-section">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={`Message #${currentRoom}`}
              className="message-textarea"
              rows={1}
              maxLength={1000}
            />
            
            {/* Character Counter */}
            {message.length > 800 && (
              <div className="char-counter">
                {message.length}/1000
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            {/* Emoji Button */}
            <button
              type="button"
              className={`emoji-button ${showEmojiPicker ? 'active' : ''}`}
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              title="Add emoji"
            >
              <Smile size={20} />
            </button>

            {/* Send Button */}
            <button
              type="submit"
              className="send-button"
              disabled={!message.trim() || isUploading}
              title="Send message"
            >
              <Send size={20} />
            </button>
          </div>
        </div>

        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div className="emoji-picker-panel">
            <div className="emoji-header">
              <h4>Emojis</h4>
              <button
                type="button"
                onClick={() => setShowEmojiPicker(false)}
                className="close-emoji"
              >
                ×
              </button>
            </div>
            <div className="emoji-grid">
              {commonEmojis.map((emoji, index) => (
                <button
                  key={index}
                  type="button"
                  className="emoji-item"
                  onClick={() => insertEmoji(emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>

      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFileUpload(e, 'image')}
      />
      <input
        type="file"
        ref={fileInputRef}
        accept="*/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFileUpload(e, 'file')}
      />

      {/* Upload Status */}
      {isUploading && (
        <div className="upload-status">
          <div className="upload-spinner"></div>
          <span>Uploading...</span>
        </div>
      )}

      {/* Recording Status */}
      {isRecording && (
        <div className="recording-status">
          <div className="recording-indicator"></div>
          <span>Recording... {recordingTime}s (Click to stop)</span>
        </div>
      )}

      {/* Typing Indicator for Current User */}
      {isTyping && (
        <div className="typing-status">
          <span>Typing...</span>
        </div>
      )}
    </div>
  );
};

export default EnhancedMessageInput;
