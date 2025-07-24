import React, { useState } from "react";
import { Card, Typography, Input, Button, Space, message } from "antd";
import { BulbOutlined, HomeOutlined, BookOutlined, DeleteOutlined, DashboardOutlined } from "@ant-design/icons";
import "./thinkingAssistant.css";
import { useContext } from 'react';

const { Title, Text } = Typography;

interface ThinkingAssistantProps {
  setActiveTab?: (tab: string) => void;
}

const ThinkingAssistant: React.FC<ThinkingAssistantProps> = ({ setActiveTab }) => {
  const [thought, setThought] = useState("");

  const handleGenerate = () => {
    message.info("Reframing will be generated (placeholder)");
  };

  const handleClear = () => {
    setThought("");
  };

  const handleDashboard = () => {
    if (setActiveTab) {
      setActiveTab('thought-tracker');
    } else {
      // fallback: try window event
      window.dispatchEvent(new CustomEvent('navigate-thought-tracker'));
    }
  };

  const handleThinkCommunicateAI = () => {
    setActiveTab("thinking");
  };

  return (
    <div className="thinking-assistant-bg">
      <div className="thinking-assistant-header-redesign">
        <div className="thinking-assistant-header-icon">
          <BulbOutlined style={{ fontSize: 48, color: '#fff' }} />
        </div>
        <h1 className="thinking-assistant-title-gradient">Thinking Assistant</h1>
        <div className="thinking-assistant-feature-badges">
          <div className="feature-badge">
            <span className="feature-icon" role="img" aria-label="sparkles">✨</span>
            <span className="feature-text">Reframe negative thoughts</span>
          </div>
          <div className="feature-badge">
            <span className="feature-icon" role="img" aria-label="brain">🧠</span>
            <span className="feature-text">Develop healthier thinking</span>
          </div>
          <div className="feature-badge">
            <span className="feature-icon" role="img" aria-label="message">💬</span>
            <span className="feature-text">Transform messages for professional/social communication</span>
          </div>
        </div>
      </div>
      <Card className="thinking-assistant-section-card">
        <Title level={4} style={{ marginBottom: 8 }}>
          <span role="img" aria-label="thought">💭</span> Current Thought
        </Title>
        <Input.TextArea
          value={thought}
          onChange={e => setThought(e.target.value)}
          placeholder="💬 Enter your negative or challenging thought here... 🌱"
          autoSize={{ minRows: 3, maxRows: 5 }}
          style={{ marginBottom: 16, fontSize: 16 }}
        />
        <Space>
          <Button type="primary" style={{ background: "#a78bfa", borderColor: "#a78bfa" }} onClick={handleGenerate}>
            ✨ Generate Reframing
          </Button>
          <Button icon={<DeleteOutlined />} onClick={handleClear}>
            Clear
          </Button>
          <Button style={{ background: "#fbbf24", borderColor: "#fbbf24", color: "#fff" }} onClick={handleDashboard}>
            📚 Thought Tracker Dashboard
          </Button>
        </Space>
      </Card>
      <Card className="thinking-assistant-section-card">
        <Title level={4} style={{ marginBottom: 8 }}>
          ✨ How to Use This Tool ✨
        </Title>
        <ol style={{ fontSize: 16, paddingLeft: 20 }}>
          <li>💬 Write down your negative or challenging thought</li>
          <li>✨ Click "Generate Reframing" to get alternative perspectives</li>
          <li>🧠 Work through the breakdown steps to challenge your thinking</li>
          <li>💖 Save helpful perspectives as affirmations for later use</li>
        </ol>
      </Card>

      {/* Communication Tips for ADHD Section */}
      <Card className="thinking-assistant-section-card">
        <Title level={4} style={{ marginBottom: 8 }}>
          <span role="img" aria-label="lightbulb">💡</span> Communication Tips for ADHD:
        </Title>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: 16 }}>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="target">🎯</span> <b style={{ color: '#6366f1' }}>Be specific:</b> Instead of "this is bad," explain what specifically needs improvement
          </li>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="handshake">🤝</span> <b style={{ color: '#f59e42' }}>Focus on solutions:</b> Present problems with potential solutions
          </li>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="alarm clock">⏰</span> <b style={{ color: '#f472b6' }}>Take your time:</b> Pause before responding to emotional situations
          </li>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="memo">📝</span> <b style={{ color: '#818cf8' }}>Write it down:</b> Draft important messages before sending
          </li>
          <li style={{ marginBottom: 0 }}>
            <span role="img" aria-label="sun">🌟</span> <b style={{ color: '#fbbf24' }}>Stay positive:</b> Frame concerns constructively rather than complaining
          </li>
        </ul>
      </Card>
    </div>
  );
};

export default ThinkingAssistant; 