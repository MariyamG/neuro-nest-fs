import React, { useState, useEffect } from "react";
import {
  HeartOutlined,
  BookOutlined,
  SettingOutlined,
  SmileOutlined,
  MenuOutlined,
  CloseOutlined,
  ThunderboltOutlined,
  CheckSquareOutlined,
} from "@ant-design/icons";
import { Typography } from "antd";
import Journal from "./modules/journal/journal";
import Calm from "./modules/calm/calm";
import Breathe from "./modules/breathe/breathe";
import Task from "./modules/task/task";
import "./App.css";
import MoodCheckIn from "./modules/moodCheckIn/moodCheckin";
import EmergencyButton from "./components/EmergencyButton";
import EmergencySupportPage from "./components/EmergencySupportPage";
import ChatBotButton from "./components/ChatBotButton";
import ThinkingAssistant from "./modules/thinkingAssistant/thinkingAssistant";
import ThoughtTrackerDashboard from "./modules/thoughtTrackerDashboard/ThoughtTrackerDashboard";

const { Text } = Typography;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState("mood");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Function to reset scroll position to top
  const resetScrollPosition = () => {
    // Reset scroll for the main content container
    const appContent = document.querySelector(".app-content");
    if (appContent) {
      appContent.scrollTop = 0;
    }

    // Reset scroll for the entire window/document
    window.scrollTo({ top: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  // Function to handle tab click
  const handleTabClick = (tabKey: string) => {
    setActiveTab(tabKey);
    setIsMobileMenuOpen(false); // Close mobile menu when tab is clicked
    setTimeout(resetScrollPosition, 0); // Reset scroll after state update
  };

  // Reset scroll position whenever activeTab changes
  useEffect(() => {
    resetScrollPosition();
  }, [activeTab]);

  const handleThinkCommunicateAI = () => {
    setActiveTab("thinking");
  };

  // Create tabsConfig with navigation function
  const tabsConfig = [
    {
      key: "mood",
      icon: <HeartOutlined />,
      label: "Home",
      component: <MoodCheckIn onThinkCommunicateAI={handleThinkCommunicateAI} />,
    },
    {
      key: "emergency",
      icon: <ThunderboltOutlined style={{ color: '#ef4444' }} />,
      label: "Emergency",
      component: <EmergencySupportPage onBreathe={() => setActiveTab("breathe")} onSounds={() => setActiveTab("calm")} />,
    },
    {
      key: "journal",
      icon: <BookOutlined />,
      label: "Journal",
      component: <Journal />,
    },
    {
      key: "task",
      icon: <CheckSquareOutlined />,
      label: "Task & Focus",
      component: <Task />,
    },
    {
      key: "calm",
      icon: <SmileOutlined />,
      label: "Calm",
      component: <Calm />,
    },
    {
      key: "breathe",
      icon: <ThunderboltOutlined />,
      label: "Breathe",
      component: <Breathe />,
    },
    {
      key: "thinking",
      icon: <BookOutlined style={{ color: '#a78bfa' }} />, // purple accent
      label: "Thinking Assistant",
      component: <ThinkingAssistant setActiveTab={setActiveTab} />,
    },
    {
      key: "thought-tracker",
      icon: <BookOutlined style={{ color: '#a78bfa' }} />,
      label: "Thought Tracker",
      component: <ThoughtTrackerDashboard />,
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
      {/* Emergency Button - always visible */}
      <EmergencyButton setActiveTab={setActiveTab} />
      {/* Header with Logo and Navigation */}
      <header className="app-header">
        <div className="logo-section">
          <div
            className="logo"
            onClick={() => handleTabClick("mood")}
            style={{ cursor: "pointer" }}
          >
            <HeartOutlined className="logo-icon" />
            <span className="logo-text">NeuroNest</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="nav-section desktop-nav">
          {tabsConfig.filter(tab => tab.key !== "emergency" && tab.key !== "thought-tracker").map((tab) => (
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
            {tabsConfig.filter(tab => tab.key !== "emergency").map((tab) => (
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
      <main key={activeTab} className="app-content">
        {activeComponent}
      </main>
      <ChatBotButton />
    </div>
  );
};

export default App;