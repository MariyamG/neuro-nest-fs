import React, { useState, useRef, useEffect } from 'react';
import { PlayCircleOutlined, PauseCircleOutlined, HeartOutlined } from '@ant-design/icons';
import { Card, Typography, Avatar, Space } from "antd";
import './calm.css';

interface SoundOption {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  audioSrc: string;
  youtubeId?: string;
  isYoutube?: boolean;
}
const { Text, Title } = Typography;
const soundOptions: SoundOption[] = [
  {
    id: 'ocean',
    title: 'Ocean Waves',
    description: 'Gentle ocean waves for deep relaxation',
    icon: '🌊',
    color: '#4A90E2',
    audioSrc: '',
    youtubeId:'vPhg6sc1Mk4',
    isYoutube: true,
  },
  {
    id: 'forest',
    title: 'Forest Birds',
    description: 'Peaceful forest sounds with chirping birds',
    icon: '🌲',
    color: '#7ED321',
    audioSrc: '',
    youtubeId: 'cvQLjfLw644',
    isYoutube: true,
  },
  {
    id: 'rain',
    title: 'Gentle Rain',
    description: 'Soft rain sounds for peaceful sleep',
    icon: '🌧️',
    color: '#9013FE',
    audioSrc: '',
    youtubeId: 'ubNfkpbxXUs',
    isYoutube: true,
  },
  {
    id: 'fire',
    title: 'Crackling Fire',
    description: 'Warm fire sounds for comfort',
    icon: '🔥',
    color: '#FF5722',
    audioSrc: '',
    youtubeId: 'pZr_kMdRSLE',
    isYoutube: true,
  },
  {
    id: 'stream',
    title: 'Mountain Stream',
    description: 'Flowing water for mental clarity',
    icon: '🏔️',
    color: '#00BCD4',
    audioSrc: '',
    youtubeId: 'qHXFLsnKDq0',
    isYoutube: true,
  },
  {
    id: 'whitenoise',
    title: 'White Noise',
    description: 'Soothing white noise for focus',
    icon: '⚪',
    color: '#9E9E9E',
    audioSrc: '',
    youtubeId: 'nMfPqeZjc2c',
    isYoutube: true,
  },
];

interface CalmProps {
  onNavigateHome?: () => void;
}

const Calm: React.FC<CalmProps> = ({ onNavigateHome }) => {
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const youtubePlayerRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    // Cleanup YouTube iframe when component unmounts
    return () => {
      if (youtubePlayerRef.current) {
        youtubePlayerRef.current.remove();
        youtubePlayerRef.current = null;
      }
    };
  }, []);

  const playSound = (soundId: string) => {
    console.log(`Playing sound: ${soundId}`);
    
    // If the same sound is playing, stop it
    if (currentlyPlaying === soundId && isPlaying) {
      console.log(`Stopping ${soundId}`);
      stopAllSounds();
      return;
    }

    // Stop any currently playing audio first
    stopAllSounds();

    // Find the sound option
    const soundOption = soundOptions.find(sound => sound.id === soundId);
    if (!soundOption) {
      console.error(`Sound option not found for ${soundId}`);
      return;
    }

    // Set loading state
    setIsLoading(soundId);

    // Handle YouTube videos only
    if (soundOption.isYoutube && soundOption.youtubeId) {
      playYouTubeAudio(soundId, soundOption.youtubeId);
      return;
    }

    // If no YouTube ID, show error
    console.error('No YouTube ID available for', soundId);
    setIsLoading(null);
    setCurrentlyPlaying(null);
    setIsPlaying(false);
  };

  const playYouTubeAudio = (soundId: string, youtubeId: string) => {
    console.log(`Creating YouTube player for ${soundId} with ID: ${youtubeId}`);
    
    // Create a hidden iframe for YouTube audio
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&loop=1&playlist=${youtubeId}&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&showinfo=0`;
    iframe.allow = 'autoplay';
    iframe.width = '0';
    iframe.height = '0';
    
    document.body.appendChild(iframe);
    youtubePlayerRef.current = iframe;
    
    // Set state
    setCurrentlyPlaying(soundId);
    setIsPlaying(true);
    setIsLoading(null);
    
    console.log(`YouTube player created for ${soundId}`);
  };

  const forceStopEverything = () => {
    console.log('🚨 FORCE STOPPING EVERYTHING');

    // Remove ALL YouTube iframes
    const allIframes = document.querySelectorAll('iframe');
    allIframes.forEach(iframe => {
      if (iframe.src.includes('youtube.com') || iframe.src.includes('youtu.be')) {
        try {
          iframe.remove();
          console.log('✅ Removed YouTube iframe');
        } catch (e) {
          console.log('❌ Error removing iframe:', e);
        }
      }
    });

    // Reset all refs and state
    youtubePlayerRef.current = null;
    
    setCurrentlyPlaying(null);
    setIsPlaying(false);
    setIsLoading(null);
    
    console.log('🎯 FORCE STOP COMPLETE');
  };

  const stopAllSounds = () => {
    console.log('🛑 Stopping all sounds...');

    // Remove YouTube iframe
    if (youtubePlayerRef.current) {
      try {
        youtubePlayerRef.current.remove();
        console.log('✅ YouTube iframe removed');
      } catch (e) {
        console.log('❌ Error removing YouTube iframe:', e);
      }
      youtubePlayerRef.current = null;
    }

    // Find and remove any hidden YouTube iframes that might exist
    const hiddenIframes = document.querySelectorAll('iframe[src*="youtube.com"]');
    hiddenIframes.forEach((iframe) => {
      try {
        iframe.remove();
        console.log('✅ Removed hidden YouTube iframe');
      } catch (e) {
        console.log('❌ Error removing hidden iframe:', e);
      }
    });
    
    // Reset all state
    setCurrentlyPlaying(null);
    setIsPlaying(false);
    setIsLoading(null);
    
    console.log('🎯 All sounds stopped and state reset');
  };

  return (
    <div className="calm-container">
      <Space direction="vertical" size={24} style={{ width: "100%" }}>
        {/* Header Card */}
        <Card className="header-card">
          <div className="header-content">
            <span className="meditation-icon">🧘</span>
            <div>
              <Title level={2} className="header-title">
                Calm & Relaxation
              </Title>
              <Text type="secondary" className="header-subtitle">
                Beautiful sounds streamed from YouTube for your comfort
              </Text>
            </div>
          </div>
        </Card>

        {/* Soothing Sounds Section */}
        <div className="sounds-section">
          <div className="sounds-grid">
            {soundOptions.map((sound) => (
              <div
                key={sound.id}
                className={`sound-card ${currentlyPlaying === sound.id ? 'playing' : ''} ${isLoading === sound.id ? 'loading' : ''}`}
                onClick={() => playSound(sound.id)}
              >
                <div className="sound-icon" style={{ backgroundColor: sound.color }}>
                  <span className="sound-emoji">{sound.icon}</span>
                  <div className="play-button">
                    {isLoading === sound.id ? (
                      <div className="loading-spinner">⏳</div>
                    ) : currentlyPlaying === sound.id && isPlaying ? (
                      <PauseCircleOutlined />
                    ) : (
                      <PlayCircleOutlined />
                    )}
                  </div>
                </div>
                
                <div className="sound-info">
                  <h3 className="sound-title">{sound.title}</h3>
                  <p className="sound-description">
                    {isLoading === sound.id 
                      ? 'Loading...' 
                      : sound.isYoutube 
                        ? `${sound.description} (YouTube)` 
                        : sound.description
                    }
                  </p>
                </div>

                {currentlyPlaying === sound.id && isPlaying && (
                  <div className="playing-indicator">
                    <div className="sound-waves">
                      <div className="wave"></div>
                      <div className="wave"></div>
                      <div className="wave"></div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </Space>
    </div>
  );
};

export default Calm;
