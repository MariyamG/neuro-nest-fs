import React, { useState } from 'react';
import { SoundOutlined, BellOutlined } from '@ant-design/icons';
import { Switch } from 'antd';
import GroundingPractices from './GroundingPractices';
import './breathe.css';

interface BreatheProps {
  onNavigateHome?: () => void;
}

const Breathe: React.FC<BreatheProps> = ({ onNavigateHome }) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [blockNotifications, setBlockNotifications] = useState(false);
  const [isBreathingActive, setIsBreathingActive] = useState(false);

  const handleSoundToggle = (checked: boolean) => {
    setSoundEnabled(checked);
  };

  const toggleBreathing = () => {
    setIsBreathingActive(!isBreathingActive);
  };



  // Load the Lottie web component script
  React.useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@lottiefiles/dotlottie-wc@0.6.2/dist/dotlottie-wc.js';
    script.type = 'module';
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  return (
    <div className="breathe-container">
      {/* Header Card */}
      <div className="breathe-header">
        <div className="header-content">
          <div className="header-left">
          </div>
          
          <div className="header-center">
            <BellOutlined className="breathe-icon" />
            <h1 className="breathe-title">Breathing & Grounding</h1>
          </div>
          
          <div className="header-right">
            <div className="control-item">
              <SoundOutlined className="control-icon" />
              <span className="control-label">Sound</span>
              <Switch 
                checked={soundEnabled} 
                onChange={handleSoundToggle}
                size="small"
              />
            </div>
            <div className="control-item">
              <span className="control-label">Block Notifications</span>
              <Switch 
                checked={blockNotifications} 
                onChange={setBlockNotifications}
                size="small"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Breathing Exercise Card */}
      <div className="breathing-exercise-card">
        <h2 className="exercise-title">Guided Breathing Exercise</h2>
        <p className="exercise-description">
          Follow the visual guide to practice deep, calming breaths
        </p>

        {/* Breathing Animation */}
        <div className="breathing-circle-container">
          <div className="lottie-container">
            <div 
              dangerouslySetInnerHTML={{
                __html: `<dotlottie-wc 
                  src="https://lottie.host/52200fc6-73f8-4d43-9f7d-0a5babeaaaae/790CyKcMfS.lottie" 
                  style="width: 300px; height: 300px" 
                  speed="1" 
                  autoplay
                  loop>
                </dotlottie-wc>`
              }}
            />
          </div>
        </div>

        {/* Breathing Controls */}
        <div className="breathing-controls">
          <button 
            className={`breathing-btn ${isBreathingActive ? 'btn-stop' : 'btn-start'}`}
            onClick={toggleBreathing}
          >
            {isBreathingActive ? 'Stop Breathing' : 'Start Breathing'}
          </button>
          
          <div className="breathing-status">
            Status: {isBreathingActive ? 'Active' : 'Inactive'}
          </div>
        </div>

        {/* Sound Status */}
        {soundEnabled && (
          <div className="sound-status">
            <SoundOutlined />
            <span>Sound enabled - breathing audio will play automatically</span>
          </div>
        )}
      </div>

      {/* Grounding Practices Section */}
      <GroundingPractices />
    </div>
  );
};

export default Breathe;
