import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import { 
  Moon, 
  Sun, 
  Bell, 
  BellOff, 
  Volume2, 
  VolumeX, 
  Save,
  Shield,
  Palette,
  Settings as SettingsIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import './SettingsPage.css';

const SettingsPage = ({ onViewChange }) => {
  const { user, updateUser } = useAuth();
  const [settings, setSettings] = useState({
    theme: user?.settings?.theme || 'light',
    notifications: user?.settings?.notifications ?? true,
    soundEnabled: user?.settings?.soundEnabled ?? true
  });

  // Update settings when user data changes
  useEffect(() => {
    if (user?.settings) {
      setSettings({
        theme: user.settings.theme || 'light',
        notifications: user.settings.notifications ?? true,
        soundEnabled: user.settings.soundEnabled ?? true
      });
    }
  }, [user]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Apply theme on component mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    setHasChanges(true);
    
    // Apply theme immediately when changed
    if (key === 'theme') {
      document.documentElement.setAttribute('data-theme', value);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      console.log('Saving settings:', settings);
      const response = await usersAPI.updateSettings(settings);
      console.log('Settings response:', response.data);
      
      updateUser({ settings: response.data.settings });
      setHasChanges(false);
      toast.success('Settings updated successfully!');
      
      // Apply theme immediately
      document.documentElement.setAttribute('data-theme', settings.theme);
    } catch (error) {
      console.error('Settings update error:', error);
      
      let message = 'Failed to update settings';
      if (error.response?.data?.errors) {
        message = error.response.data.errors.map(err => err.msg).join(', ');
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const settingSections = [
    {
      id: 'appearance',
      title: 'Appearance',
      icon: Palette,
      settings: [
        {
          id: 'theme',
          title: 'Theme',
          description: 'Choose your preferred theme',
          type: 'select',
          value: settings.theme,
          options: [
            { value: 'light', label: 'Light', icon: Sun, description: 'Clean and bright' },
            { value: 'dark', label: 'Dark', icon: Moon, description: 'Easy on the eyes' },
            { value: 'blue', label: 'Ocean Blue', icon: Palette, description: 'Cool blue tones' },
            { value: 'purple', label: 'Purple', icon: Palette, description: 'Rich purple theme' },
            { value: 'green', label: 'Forest', icon: Palette, description: 'Natural green theme' }
          ],
          onChange: (value) => handleSettingChange('theme', value)
        }
      ]
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: Bell,
      settings: [
        {
          id: 'notifications',
          title: 'Push Notifications',
          description: 'Receive notifications for new messages',
          type: 'switch',
          value: settings.notifications,
          icons: { on: Bell, off: BellOff },
          onChange: (value) => handleSettingChange('notifications', value)
        },
        {
          id: 'soundEnabled',
          title: 'Sound Effects',
          description: 'Play sounds for notifications and actions',
          type: 'switch',
          value: settings.soundEnabled,
          icons: { on: Volume2, off: VolumeX },
          onChange: (value) => handleSettingChange('soundEnabled', value)
        }
      ]
    }
  ];

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div className="header-content">
          <SettingsIcon size={32} />
          <div>
            <h1>Settings</h1>
            <p>Customize your chat experience</p>
          </div>
        </div>
        
        {hasChanges && (
          <button 
            className="save-button"
            onClick={handleSave}
            disabled={isLoading}
          >
            <Save size={18} />
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        )}
      </div>

      <div className="settings-content">
        {settingSections.map((section) => {
          const SectionIcon = section.icon;
          return (
            <div key={section.id} className="settings-section">
              <div className="section-header">
                <SectionIcon size={24} />
                <h2>{section.title}</h2>
              </div>
              
              <div className="settings-list">
                {section.settings.map((setting) => (
                  <div key={setting.id} className="setting-item">
                    <div className="setting-info">
                      <h3>{setting.title}</h3>
                      <p>{setting.description}</p>
                    </div>
                    
                    <div className="setting-control">
                      {setting.type === 'switch' && (
                        <SwitchControl
                          value={setting.value}
                          onChange={setting.onChange}
                          icons={setting.icons}
                        />
                      )}
                      
                      {setting.type === 'toggle' && (
                        <ToggleControl
                          value={setting.value}
                          options={setting.options}
                          onChange={setting.onChange}
                        />
                      )}
                      
                      {setting.type === 'select' && (
                        <SelectControl
                          value={setting.value}
                          options={setting.options}
                          onChange={setting.onChange}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Account Section */}
        <div className="settings-section">
          <div className="section-header">
            <Shield size={24} />
            <h2>Account</h2>
          </div>
          
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Account Information</h3>
                <p>Manage your account details in the Profile section</p>
              </div>
              <div className="setting-control">
                <button 
                  className="profile-button"
                  onClick={() => onViewChange && onViewChange('profile')}
                >
                  See Profile
                </button>
              </div>
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h3>Data & Privacy</h3>
                <p>Your messages are stored securely and encrypted</p>
              </div>
              <div className="setting-control">
                <span className="setting-note">Protected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Switch Control Component
const SwitchControl = ({ value, onChange, icons }) => {
  const IconOn = icons?.on;
  const IconOff = icons?.off;
  
  return (
    <div className="switch-container">
      {IconOff && (
        <IconOff 
          size={18} 
          className={`switch-icon ${!value ? 'active' : ''}`} 
        />
      )}
      <button
        className={`switch ${value ? 'on' : 'off'}`}
        onClick={() => onChange(!value)}
      >
        <div className="switch-handle"></div>
      </button>
      {IconOn && (
        <IconOn 
          size={18} 
          className={`switch-icon ${value ? 'active' : ''}`} 
        />
      )}
    </div>
  );
};

// Toggle Control Component
const ToggleControl = ({ value, options, onChange }) => {
  return (
    <div className="toggle-container">
      {options.map((option) => {
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            className={`toggle-option ${value === option.value ? 'active' : ''}`}
            onClick={() => onChange(option.value)}
          >
            <Icon size={18} />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};

// Select Control Component
const SelectControl = ({ value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(option => option.value === value);

  return (
    <div className="select-container">
      <button
        className="select-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="select-value">
          {selectedOption && (
            <>
              {React.createElement(selectedOption.icon, { size: 18 })}
              <div>
                <span className="select-label">{selectedOption.label}</span>
                <span className="select-description">{selectedOption.description}</span>
              </div>
            </>
          )}
        </div>
        <svg
          className={`select-arrow ${isOpen ? 'open' : ''}`}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      
      {isOpen && (
        <div className="select-dropdown">
          {options.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                className={`select-option ${value === option.value ? 'active' : ''}`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                <Icon size={18} />
                <div>
                  <span className="option-label">{option.label}</span>
                  <span className="option-description">{option.description}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
