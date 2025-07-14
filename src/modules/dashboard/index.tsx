import {
  Card,
  Col,
  Row,
  Typography,
  Progress,
  Tag,
  Timeline,
  Statistic,
  Avatar,
  Space,
  Button,
  Divider,
} from "antd";
import {
  TrophyOutlined,
  HeartOutlined,
  CalendarOutlined,
  RiseOutlined,
  SmileOutlined,
  StarOutlined,
  FireOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import "./index.css";

const { Title, Text, Paragraph } = Typography;

// Mock data for demonstration
const mockMoodData = [
  { date: "2025-07-14", mood: "Great", value: 8, color: "#73d13d" },
  { date: "2025-07-13", mood: "Good", value: 7, color: "#95de64" },
  { date: "2025-07-12", mood: "Content", value: 6, color: "#faad14" },
  { date: "2025-07-11", mood: "Great", value: 8, color: "#73d13d" },
  { date: "2025-07-10", mood: "Okay", value: 5, color: "#fa8c16" },
  { date: "2025-07-09", mood: "Good", value: 7, color: "#95de64" },
  { date: "2025-07-08", mood: "Ecstatic", value: 10, color: "#52c41a" },
];

const insights = [
  {
    title: "Mood Patterns",
    description:
      "Your mood has been consistently positive this week, with an average score of 7.3/10.",
    icon: <RiseOutlined />,
    color: "#52c41a",
  },
  {
    title: "Best Day",
    description: "July 8th was your best day with an 'Ecstatic' mood rating. Great job!",
    icon: <TrophyOutlined />,
    color: "#faad14",
  },
  {
    title: "Improvement Area",
    description: "Consider morning meditation to maintain consistent positive moods.",
    icon: <StarOutlined />,
    color: "#1890ff",
  },
];

export default function Dashboard() {
  const averageMood = mockMoodData.reduce((sum, day) => sum + day.value, 0) / mockMoodData.length;
  const bestMood = Math.max(...mockMoodData.map((day) => day.value));
  const moodStreak = 3; // Days with positive mood

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <Avatar size={48} icon={<HeartOutlined />} className="dashboard-avatar" />
        <div>
          <Title level={2} className="dashboard-title">
            Your Wellness Dashboard
          </Title>
          <Text type="secondary">Track your emotional journey and celebrate progress</Text>
        </div>
      </div>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="Average Mood"
              value={averageMood.toFixed(1)}
              suffix="/ 10"
              valueStyle={{ color: "#52c41a", fontSize: "2rem", fontWeight: "bold" }}
              prefix={<SmileOutlined />}
            />
            <Progress
              percent={(averageMood / 10) * 100}
              strokeColor="#52c41a"
              showInfo={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="Best Mood"
              value={bestMood}
              suffix="/ 10"
              valueStyle={{ color: "#faad14", fontSize: "2rem", fontWeight: "bold" }}
              prefix={<TrophyOutlined />}
            />
            <Text type="secondary">Keep up the great work!</Text>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="Positive Streak"
              value={moodStreak}
              suffix="days"
              valueStyle={{ color: "#1890ff", fontSize: "2rem", fontWeight: "bold" }}
              prefix={<FireOutlined />}
            />
            <Text type="secondary">You're on a roll!</Text>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Mood Timeline */}
        <Col xs={24} lg={14}>
          <Card
            title={
              <Space>
                <CalendarOutlined />
                <span>Recent Mood Entries</span>
              </Space>
            }
            className="timeline-card"
          >
            <Timeline
              items={mockMoodData.map((day) => ({
                dot: (
                  <div className="timeline-dot" style={{ backgroundColor: day.color }}>
                    {day.value}
                  </div>
                ),
                children: (
                  <div className="timeline-item">
                    <div className="timeline-content">
                      <Text strong>{day.date}</Text>
                      <Tag color={day.color} style={{ marginLeft: 8 }}>
                        {day.mood}
                      </Tag>
                    </div>
                    <Progress
                      percent={(day.value / 10) * 100}
                      strokeColor={day.color}
                      showInfo={false}
                      size="small"
                      style={{ width: 100 }}
                    />
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>

        {/* Insights Panel */}
        <Col xs={24} lg={10}>
          <Card
            title={
              <Space>
                <ThunderboltOutlined />
                <span>AI Insights</span>
              </Space>
            }
            className="insights-card"
          >
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              {insights.map((insight, index) => (
                <Card key={index} size="small" className="insight-item">
                  <Space align="start">
                    <Avatar
                      icon={insight.icon}
                      style={{ backgroundColor: insight.color }}
                      size="small"
                    />
                    <div>
                      <Text strong style={{ display: "block", marginBottom: 4 }}>
                        {insight.title}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {insight.description}
                      </Text>
                    </div>
                  </Space>
                </Card>
              ))}
            </Space>

            <Divider />

            <div className="action-section">
              <Title level={5}>Quick Actions</Title>
              <Space direction="vertical" style={{ width: "100%" }}>
                <Button type="primary" block icon={<HeartOutlined />}>
                  Log Today's Mood
                </Button>
                <Button block icon={<StarOutlined />}>
                  View Detailed Analytics
                </Button>
              </Space>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Weekly Summary */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="Weekly Summary" className="summary-card">
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Title level={5}>This Week's Highlights</Title>
                <ul className="highlights-list">
                  <li>📈 Mood trending upward with 71% positive days</li>
                  <li>🎯 Achieved 3-day positive mood streak</li>
                  <li>💡 Most productive on high-mood days</li>
                  <li>🌟 Consistency improved by 23% from last week</li>
                </ul>
              </Col>
              <Col xs={24} md={12}>
                <Title level={5}>Recommendations</Title>
                <Paragraph className="recommendations">
                  Based on your mood patterns, consider:
                  <br />• Morning mindfulness practice (5-10 minutes) • Regular sleep schedule to
                  maintain energy • Celebrating small wins to boost positivity • Connecting with
                  friends on lower mood days
                </Paragraph>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
