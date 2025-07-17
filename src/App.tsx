import React, { useState } from "react";
import { HeartOutlined, BookOutlined, SettingOutlined, SmileOutlined, MenuOutlined, CloseOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { Typography } from "antd";
import MoodCheckIn from "./modules/moodCheckIn/moodcheckin";
import Journal from "./modules/journal/journal";
import Calm from "./modules/calm/calm";
import Breathe from "./modules/breathe/breathe";
import "./App.css";

const { Text } = Typography;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState("mood");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Function to navigate to home
  const navigateToHome = () => {
    setActiveTab("mood");
    setIsMobileMenuOpen(false); // Close mobile menu when navigating
  };

  // Function to handle tab click
  const handleTabClick = (tabKey: string) => {
    setActiveTab(tabKey);
    setIsMobileMenuOpen(false); // Close mobile menu when tab is clicked
  };

  // Create tabsConfig with navigation function
  const tabsConfig = [
    {
      key: "mood",
      icon: <HeartOutlined />,
      label: "Home",
      component: <MoodCheckIn onNavigateToTab={handleTabClick} />,
    },
    {
      key: "journal",
      icon: <BookOutlined />,
      label: "Journal",
      component: <Journal />,
    },
    {
      key: "calm",
      icon: <SmileOutlined />,
      label: "Calm",
      component: <Calm onNavigateHome={navigateToHome} />,
    },
    {
      key: "breathe",
      icon: <ThunderboltOutlined />,
      label: "Breathe",
      component: <Breathe />,
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
      component: (
        <div style={{ padding: "48px", textAlign: "center" }}>
          <h2>Settings</h2>
          <p>Coming soon! Configure your mood tracking preferences here.</p>
        </div>
      ),
    },
  ];

  const activeComponent = tabsConfig.find((tab) => tab.key === activeTab)?.component;

  return (
    <div className="app-container">
      {/* Header with Logo and Navigation */}
      <header className="app-header">
        <div className="logo-section">
          <div 
            className="logo" 
            onClick={() => handleTabClick("mood")}
            style={{ cursor: 'pointer' }}
          >
            <HeartOutlined className="logo-icon" />
            <span className="logo-text">NeuroNest</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="nav-section desktop-nav">
          {tabsConfig.map((tab) => (
            <button
              key={tab.key}
              className={`nav-tab ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => handleTabClick(tab.key)}
            >
              {tab.icon}
              <Text className="nav-tab-text">{tab.label}</Text>
            </button>
          ))}
        </nav>

        {/* Mobile Hamburger Button */}
        <button 
          className="mobile-menu-button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <CloseOutlined /> : <MenuOutlined />}
        </button>
      </header>

      {/* Mobile Navigation Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-nav-overlay">
          <nav className="mobile-nav">
            {tabsConfig.map((tab) => (
              <button
                key={tab.key}
                className={`mobile-nav-tab ${activeTab === tab.key ? "active" : ""}`}
                onClick={() => handleTabClick(tab.key)}
              >
                {tab.icon}
                <Text className="mobile-nav-tab-text">{tab.label}</Text>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Content */}
      <main className="app-content">{activeComponent}</main>
    </div>
  );
};

export default App;
