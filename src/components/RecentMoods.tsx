import React from "react";
import { Typography, Card, Flex } from "antd";
import { StarOutlined, SmileOutlined } from "@ant-design/icons";
import type { MoodEntry } from "../hooks/useMoodEntries";
import "./RecentMoods.css";

const { Text, Title } = Typography;

interface RecentMoodsProps {
  entries: MoodEntry[];
  maxDisplay?: number;
  showEmptyState?: boolean;
}

export const RecentMoods: React.FC<RecentMoodsProps> = ({
  entries,
  maxDisplay = 7,
  showEmptyState = true,
}) => {
  const recentEntries = entries.slice(0, maxDisplay);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const entryDate = date.toISOString().split("T")[0];
    const todayDate = today.toISOString().split("T")[0];
    const yesterdayDate = yesterday.toISOString().split("T")[0];

    if (entryDate === todayDate) {
      return "Today";
    } else if (entryDate === yesterdayDate) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    }
  };

  return (
    <div className="recent-moods-simple">
      <Title level={4} className="section-title">
        <StarOutlined className="section-icon" />
        Recent Moods
      </Title>

      {recentEntries.length > 0 ? (
        <div className="mood-emoticons-list">
          <Flex gap={12} wrap="wrap">
            {recentEntries.map((entry) => (
              <div key={entry.id} className="mood-emoticon-item">
                <div
                  className="mood-emoticon"
                  style={{ color: entry.mood.color }}
                  title={`${entry.mood.label} - ${formatDate(entry.timestamp)}`}
                >
                  {entry.mood.icon}
                </div>
                <Text type="secondary" className="mood-emoticon-date">
                  {formatDate(entry.timestamp)}
                </Text>
              </div>
            ))}
          </Flex>
        </div>
      ) : (
        showEmptyState && (
          <Card className="empty-moods-card" style={{ textAlign: "center", padding: "16px" }}>
            <div style={{ color: "#999", fontSize: "14px" }}>
              <SmileOutlined style={{ fontSize: "20px", marginBottom: "8px", display: "block" }} />
              No mood entries yet. Start tracking your daily mood!
            </div>
          </Card>
        )
      )}
    </div>
  );
};
