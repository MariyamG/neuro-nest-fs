import React from "react";
import { Typography, Card, Tag, Flex, Button } from "antd";
import {
  StarOutlined,
  SmileOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import type { MoodEntry } from "../hooks/useMoodEntries";
import "./MoodJournal.css";

const { Text, Title } = Typography;

interface MoodJournalProps {
  entries: MoodEntry[];
  onEditEntry?: (entry: MoodEntry) => void;
  onDeleteEntry?: (entryId: string) => void;
  onViewEntry?: (entry: MoodEntry) => void;
  showActions?: boolean;
  maxDisplay?: number;
}

export const MoodJournal: React.FC<MoodJournalProps> = ({
  entries,
  onEditEntry,
  onDeleteEntry,
  onViewEntry,
  showActions = false,
  maxDisplay,
}) => {
  const displayEntries = maxDisplay ? entries.slice(0, maxDisplay) : entries;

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
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  return (
    <div className="mood-journal">
      <Title level={4} className="section-title">
        <StarOutlined className="section-icon" />
        Journal History
      </Title>
      <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
        Your emotional journey over time
      </Text>

      <div className="journal-entries-list">
        {displayEntries.length > 0 ? (
          displayEntries.map((entry) => (
            <Card key={entry.id} className="journal-entry-card" size="small">
              <div className="journal-entry-content">
                <div className="journal-entry-header">
                  <div className="journal-entry-mood">
                    <div
                      className="journal-entry-icon"
                      style={{ color: entry.mood.color, fontSize: "20px" }}
                    >
                      {entry.mood.icon}
                    </div>
                    <div className="journal-entry-info">
                      <Text strong style={{ color: entry.mood.color }}>
                        {entry.mood.label}
                      </Text>
                      <Tag color={entry.mood.color} style={{ fontSize: "11px", marginLeft: 8 }}>
                        {entry.mood.value}/10
                      </Tag>
                    </div>
                  </div>

                  <div className="journal-entry-meta">
                    <Text type="secondary" style={{ fontSize: "12px" }}>
                      {formatDate(entry.timestamp)}
                    </Text>
                    <Text type="secondary" style={{ fontSize: "11px", display: "block" }}>
                      {formatTime(entry.timestamp)}
                    </Text>
                  </div>
                </div>

                {entry.thoughts && (
                  <div className="journal-entry-thoughts">
                    <Text style={{ fontSize: "13px", lineHeight: "1.5" }}>
                      {truncateText(entry.thoughts, 150)}
                    </Text>
                  </div>
                )}

                {entry.aiAnalysis && (
                  <div className="journal-entry-analysis">
                    <Text
                      type="secondary"
                      style={{
                        fontSize: "12px",
                        fontStyle: "italic",
                        background: "rgba(24, 144, 255, 0.05)",
                        padding: "6px 10px",
                        borderRadius: "4px",
                        display: "block",
                        borderLeft: "3px solid #1890ff",
                      }}
                    >
                      💡 {truncateText(entry.aiAnalysis, 100)}
                    </Text>
                  </div>
                )}

                {showActions && (
                  <div className="journal-entry-actions">
                    <Flex gap={8} justify="flex-end" style={{ marginTop: 12 }}>
                      {onViewEntry && (
                        <Button
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => onViewEntry(entry)}
                        >
                          View
                        </Button>
                      )}
                      {onEditEntry && (
                        <Button
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => onEditEntry(entry)}
                        >
                          Edit
                        </Button>
                      )}
                      {onDeleteEntry && (
                        <Button
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => onDeleteEntry(entry.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </Flex>
                  </div>
                )}
              </div>
            </Card>
          ))
        ) : (
          <Card className="empty-journal-card" style={{ textAlign: "center", padding: "24px" }}>
            <div style={{ color: "#999", fontSize: "14px" }}>
              <SmileOutlined style={{ fontSize: "24px", marginBottom: "8px", display: "block" }} />
              No journal entries yet. Start by checking in with your mood!
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
