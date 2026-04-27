import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Camera, Save, User, Mail, Calendar, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    avatar: user?.avatar || ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }

    if (formData.bio.length > 200) {
      newErrors.bio = 'Bio must be less than 200 characters';
    }

    if (formData.avatar && !isValidUrl(formData.avatar)) {
      newErrors.avatar = 'Please enter a valid URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Simulate API call with local storage
      const updatedUser = {
        ...user,
        ...formData,
        updatedAt: new Date().toISOString()
      };
      
      // Update local storage
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Update auth context
      updateUser(updatedUser);
      
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      const message = error.message || 'Failed to update profile';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      username: user?.username || '',
      bio: user?.bio || '',
      avatar: user?.avatar || ''
    });
    setErrors({});
    setIsEditing(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>Profile</h1>
        <p>Manage your account information</p>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          {/* Avatar Section */}
          <div className="avatar-section">
            <div className="avatar-container">
              {(isEditing ? formData.avatar : user?.avatar) ? (
                <img 
                  src={isEditing ? formData.avatar : user.avatar} 
                  alt="Profile" 
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className="avatar-placeholder" 
                style={{ 
                  display: (isEditing ? formData.avatar : user?.avatar) ? 'none' : 'flex' 
                }}
              >
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="avatar-overlay">
                <Camera size={24} />
              </div>
            </div>
            {isEditing && (
              <div className="form-group">
                <label>Avatar URL</label>
                <input
                  type="url"
                  name="avatar"
                  value={formData.avatar}
                  onChange={handleChange}
                  placeholder="https://example.com/avatar.jpg"
                  className={errors.avatar ? 'error' : ''}
                />
                {errors.avatar && <span className="error-message">{errors.avatar}</span>}
              </div>
            )}
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-group">
              <label>
                <User size={18} />
                Username
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className={errors.username ? 'error' : ''}
                  maxLength={20}
                />
              ) : (
                <div className="form-value">{user?.username}</div>
              )}
              {errors.username && <span className="error-message">{errors.username}</span>}
            </div>

            <div className="form-group">
              <label>
                <Mail size={18} />
                Email
              </label>
              <div className="form-value">{user?.email}</div>
              <small className="form-hint">Email cannot be changed</small>
            </div>

            <div className="form-group">
              <label>
                <Edit3 size={18} />
                Bio
              </label>
              {isEditing ? (
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  maxLength={200}
                  className={errors.bio ? 'error' : ''}
                />
              ) : (
                <div className="form-value">
                  {user?.bio || 'No bio added yet. Click Edit Profile to add your bio!'}
                </div>
              )}
              {isEditing && (
                <small className="char-count">
                  {formData.bio.length}/200 characters
                </small>
              )}
              {errors.bio && <span className="error-message">{errors.bio}</span>}
            </div>

            <div className="form-group">
              <label>
                <Calendar size={18} />
                Member Since
              </label>
              <div className="form-value">
                {user?.createdAt ? formatDate(user.createdAt) : 'Today'}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="form-actions">
              {isEditing ? (
                <>
                  <button 
                    type="button" 
                    className="cancel-button"
                    onClick={handleCancel}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="save-button"
                    disabled={isLoading}
                  >
                    <Save size={18} />
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                <button 
                  type="button" 
                  className="edit-button"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit3 size={18} />
                  Edit Profile
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Stats Card */}
        <div className="stats-card">
          <h3>Account Stats</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">
                {user?.isOnline ? 'Online' : 'Offline'}
              </div>
              <div className="stat-label">Status</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">
                {user?.lastSeen ? formatDate(user.lastSeen) : 'Never'}
              </div>
              <div className="stat-label">Last Seen</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
