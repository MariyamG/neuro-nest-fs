import { useState } from "react";
import {
  Card,
  Space,
  Typography,
  Avatar,
  Divider,
  Row,
  Col,
  Statistic,
  Button,
  message,
} from "antd";
import {
  BookOutlined,
  SmileOutlined,
  TrophyOutlined,
  CalendarOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { MoodJournal } from "../../components/MoodJournal";
import { VoiceTextInput } from "../../components/VoiceTextInput";
import { useMoodEntries } from "../../hooks/useMoodEntries";
import { MOOD_OPTIONS } from "../../utils/moodUtils";
import "./index.css";

const { Text, Title } = Typography;

export default function Journal() {
  // Use the mood entries hook to get all entries
  const moodEntries = useMoodEntries(MOOD_OPTIONS);

  // Journal entry state
  const [journalText, setJournalText] = useState<string>("");
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Calculate statistics
  const totalEntries = moodEntries.entries.length;
  const averageMood =
    totalEntries > 0
      ? (
          moodEntries.entries.reduce((sum, entry) => sum + entry.mood.value, 0) / totalEntries
        ).toFixed(1)
      : 0;

  // Find most frequent mood
  const moodCounts = moodEntries.entries.reduce((counts, entry) => {
    counts[entry.mood.label] = (counts[entry.mood.label] || 0) + 1;
    return counts;
  }, {} as Record<string, number>);

  const mostFrequentMood =
    Object.entries(moodCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || "None";

  const handleAnalyzeJournal = async () => {
    if (!journalText.trim()) return;
    setIsAnalyzing(true);

    // Simulate AI analysis
    setTimeout(() => {
      const analysis = `Based on your journal entry, I can provide these insights:

• Your writing shows thoughtful self-reflection and emotional awareness
• Consider the patterns and themes that emerge from your thoughts
• Your emotional processing appears healthy and constructive
• Remember that journaling is a powerful tool for mental well-being

Continue to use writing as a way to understand and process your emotions.`;

      setAiAnalysis(analysis);
      setIsAnalyzing(false);
    }, 2000);
  };

  const handleSaveJournal = () => {
    if (!journalText.trim()) {
      message.warning("Please write something in your journal before saving.");
      return;
    }

    // Create a journal entry with default mood
    const journalEntry = {
      mood: MOOD_OPTIONS[4], // Default to "Okay" mood
      thoughts: journalText,
      aiAnalysis: aiAnalysis,
    };

    moodEntries.addEntry(journalEntry);
    message.success("Journal entry saved successfully!");

    // Reset form
    setJournalText("");
    setAiAnalysis("");
  };

  return (
    <div className="journal-container">
      <Card className="main-card">
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {/* Header */}
          <div className="dashboard-header">
            <Avatar size={48} icon={<BookOutlined />} className="dashboard-avatar" />
            <div>
              <Title level={2} className="dashboard-title">
                Mood Journal
              </Title>
              <Text type="secondary">
                Track your emotional journey and discover patterns over time
              </Text>
            </div>
          </div>

          <Divider />

          {/* Statistics Section */}
          {totalEntries > 0 && (
            <>
              <Card className="journal-stats-card">
                <Title level={5} style={{ marginBottom: 16 }}>
                  📊 Your Mood Journey Overview
                </Title>
                <Row gutter={16}>
                  <Col span={8}>
                    <Statistic
                      title="Total Entries"
                      value={totalEntries}
                      prefix={<CalendarOutlined />}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Average Mood"
                      value={averageMood}
                      suffix="/ 10"
                      prefix={<SmileOutlined />}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Most Frequent"
                      value={mostFrequentMood}
                      prefix={<TrophyOutlined />}
                    />
                  </Col>
                </Row>
              </Card>
              <Divider />
            </>
          )}

          {/* Journal Entry Input Section */}
          <div className="journal-entry-section">
            <Title level={4} className="section-title">
              📝 Add New Journal Entry
            </Title>
            <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
              Express your thoughts and feelings. Use voice input or type your reflections.
            </Text>

            <VoiceTextInput
              value={journalText}
              onChange={setJournalText}
              onAnalyze={handleAnalyzeJournal}
              placeholder="Write about your thoughts, experiences, or feelings today..."
              rows={6}
              maxLength={2000}
              showAnalyzeButton={true}
              isAnalyzing={isAnalyzing}
              analyzeButtonText="Analyze with AI"
              className="journal-voice-input"
              buttonAlignment="flex-start"
            />

            <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
              <Button
                type="primary"
                size="large"
                icon={<SendOutlined />}
                onClick={handleSaveJournal}
                disabled={!journalText.trim()}
              >
                Save Journal Entry
              </Button>
            </div>
          </div>

          {/* AI Analysis */}
          {(aiAnalysis || isAnalyzing) && (
            <>
              <Divider />
              <div className="analysis-section">
                <Title level={4} className="section-title">
                  ✨ AI Insights
                </Title>

                <Card className="ai-analysis-card" loading={isAnalyzing}>
                  {aiAnalysis && (
                    <div className="ai-analysis-content">
                      <Text style={{ lineHeight: "1.6" }}>
                        {aiAnalysis.split("\n").map((line, index) => (
                          <div key={index} style={{ marginBottom: line.startsWith("•") ? 8 : 16 }}>
                            {line}
                          </div>
                        ))}
                      </Text>
                    </div>
                  )}
                </Card>
              </div>
            </>
          )}

          <Divider />

          {/* Mood Journal Component */}
          <MoodJournal entries={moodEntries.entries} />
        </Space>
      </Card>
    </div>
  );
}
