import React from "react";
import { Card, Typography, Progress, Space } from "antd";
import { BookOutlined, BarChartOutlined } from "@ant-design/icons";
import "./ThoughtTrackerDashboard.css";

const { Title, Text } = Typography;

const mockTrends = [
  { text: '"I can\'t do this"', count: 12, percent: 34, color: '#ef4444' },
  { text: '"This is too hard"', count: 8, percent: 23, color: '#f59e42' },
  { text: '"I\'m not good enough"', count: 6, percent: 17, color: '#fbbf24' },
  { text: '"I\'ll fail"', count: 5, percent: 14, color: '#a78bfa' },
  { text: '"Others are better"', count: 4, percent: 12, color: '#06b6d4' },
];

const mockTriggers = [
  { label: 'Before meetings', percent: 62, color: '#ef4444' },
  { label: 'When multitasking', percent: 41, color: '#f59e42' },
  { label: 'When tired', percent: 38, color: '#fbbf24' },
  { label: 'Under pressure', percent: 35, color: '#a78bfa' },
  { label: 'Social situations', percent: 28, color: '#06b6d4' },
  { label: 'New challenges', percent: 25, color: '#10b981' },
];

const mockInterventions = [
  { label: 'Breathing exercises', percent: 78, color: '#10b981', badge: { text: 'Good', icon: '🔥', color: '#fbbf24' } },
  { label: 'Thought reframing', percent: 64, color: '#a78bfa', badge: { text: 'Good', icon: '🔥', color: '#fbbf24' } },
  { label: 'Specialist chat', percent: 92, color: '#06b6d4', badge: { text: 'Excellent', icon: '🌟', color: '#fbbf24' } },
  { label: 'Mindfulness', percent: 71, color: '#f59e42', badge: { text: 'Good', icon: '🔥', color: '#fbbf24' } },
  { label: 'Physical activity', percent: 58, color: '#fbbf24', badge: { text: 'Fair', icon: '⚠️', color: '#fbbf24' } },
];

const ThoughtTrackerDashboard: React.FC = () => {
  return (
    <div className="thought-tracker-dashboard-bg">
      <div className="thought-tracker-header">
        <div className="thought-tracker-header-icon">
          <BarChartOutlined style={{ fontSize: 44, color: '#fff' }} />
        </div>
        <h1 className="thought-tracker-title-gradient">Thought Tracker Dashboard</h1>
        <Text className="thought-tracker-subtitle">
          ✨ Track your cognitive patterns and mental health progress over time ✨
        </Text>
      </div>
      <Card className="thought-tracker-section-card">
        <div className="thought-tracker-trends-header">
          <BookOutlined style={{ color: '#2563eb', fontSize: 28, marginRight: 10 }} />
          <Title level={4} style={{ margin: 0, display: 'inline-block' }}>Repetitive Thought Trends</Title>
        </div>
        <Text type="secondary" style={{ marginBottom: 18, display: 'block' }}>
          Your most common negative thoughts and their frequency
        </Text>
        <Space direction="vertical" size={18} style={{ width: '100%' }}>
          {mockTrends.map((trend, idx) => (
            <Card key={trend.text} className="thought-trend-card">
              <div className="trend-row">
                <span className="trend-text">{trend.text}</span>
                <span className="trend-count">{trend.count} times ({trend.percent}%)</span>
              </div>
              <Progress
                percent={trend.percent}
                showInfo={false}
                strokeColor={trend.color}
                trailColor="#f3f4f6"
                style={{ marginTop: 8 }}
              />
            </Card>
          ))}
        </Space>
      </Card>

      {/* Trigger Identification Section */}
      <Card className="thought-tracker-section-card">
        <div className="trigger-identification-header">
          <span className="trigger-flag-icon" role="img" aria-label="flag">🏳️‍🌈</span>
          <Title level={4} style={{ margin: 0, display: 'inline-block' }}>Trigger Identification</Title>
        </div>
        <Text type="secondary" style={{ marginBottom: 18, display: 'block' }}>
          Situations that commonly trigger negative thoughts
        </Text>
        <div className="trigger-grid">
          {mockTriggers.map((trigger, idx) => (
            <div className="trigger-card" key={trigger.label}>
              <div className="trigger-row">
                <span className="trigger-label">{trigger.label}</span>
                <span className="trigger-percent">{trigger.percent}%</span>
              </div>
              <Progress
                percent={trigger.percent}
                showInfo={false}
                strokeColor={trigger.color}
                trailColor="#f3f4f6"
                style={{ marginTop: 8 }}
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Intervention Success Rate Section */}
      <Card className="thought-tracker-section-card">
        <div className="intervention-success-header">
          <span className="intervention-lightbulb-icon" role="img" aria-label="lightbulb">💡</span>
          <Title level={4} style={{ margin: 0, display: 'inline-block' }}>Intervention Success Rate</Title>
        </div>
        <Text type="secondary" style={{ marginBottom: 18, display: 'block' }}>
          How effective different coping strategies are for you
        </Text>
        <div className="intervention-list">
          {mockInterventions.map((item) => (
            <div className="intervention-card" key={item.label}>
              <div className="intervention-row">
                <span className="intervention-label">{item.label}</span>
                <span className="intervention-percent">{item.percent}% effective</span>
              </div>
              <Progress
                percent={item.percent}
                showInfo={false}
                strokeColor={item.color}
                trailColor="#f3f4f6"
                style={{ marginTop: 8 }}
              />
              <div className="intervention-badge" style={{ color: item.badge.color }}>
                <span style={{ marginRight: 4 }}>{item.badge.icon}</span>
                {item.badge.text}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="thinking-assistant-section-card">
        <Title level={4} style={{ marginBottom: 8 }}>
          <span role="img" aria-label="lightbulb">💡</span> Key Insights:
        </Title>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: 16 }}>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="target">🎯</span> <b style={{ color: '#6366f1' }}>Top Trigger:</b> Meetings (62%) - Consider pre-meeting preparation techniques
          </li>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="handshake">🤝</span> <b style={{ color: '#f59e42' }}>Most Common Thought:</b> "I can't do this" - Focus on breaking tasks into smaller steps
          </li>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="alarm clock">⏰</span> <b style={{ color: '#f472b6' }}>Best Intervention:</b> Specialist chat (92%) - Human connection is very effective for you
          </li>
          <li style={{ marginBottom: 12 }}>
            <span role="img" aria-label="memo">📝</span> <b style={{ color: '#818cf8' }}>Progress:</b> Your intervention success rates are improving over time
          </li>
        </ul>
      </Card>
    </div>
  );
};

export default ThoughtTrackerDashboard; 