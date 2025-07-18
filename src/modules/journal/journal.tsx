import { useState } from "react";
import {
  Card,
  Space,
  Typography,
  Avatar,
  Row,
  Col,
  Statistic,
  Button,
  message,
  Flex,
  Tag,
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
import { useMoodEntries, type MoodOption } from "../../hooks/useMoodEntries";
import { MOOD_OPTIONS } from "../../utils/moodUtils";
import "./journal.css";

const { Text, Title } = Typography;

export default function Journal() {
  // Use the mood entries hook to get all entries
  const moodEntries = useMoodEntries(MOOD_OPTIONS);

  // Journal entry state
  const [journalText, setJournalText] = useState<string>("");
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [detectedMood, setDetectedMood] = useState<MoodOption | null>(null);

  // Callback handlers for VoiceTextInput
  const handleRecordingStart = () => {
    // Clear existing analysis when starting a new recording
    setAiAnalysis("");
    setDetectedMood(null);
  };

  const handleAudioProcessed = (transcription: string) => {
    // Set the transcribed text
    setJournalText(transcription);
    // Note: AI analysis will be triggered automatically by VoiceTextInput
  };

  const handleInsightsGenerated = (insights: string) => {
    // Receive insights from VoiceTextInput component
    setAiAnalysis(insights);
  };

  const handleMoodDetected = (mood: MoodOption) => {
    // Receive detected mood from VoiceTextInput component
    setDetectedMood(mood);
  };

  const handleTextChange = (newText: string) => {
    setJournalText(newText);
    // Clear mood and analysis when text is manually changed
    if (!newText.trim()) {
      setDetectedMood(null);
      setAiAnalysis("");
    }
  };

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

  const handleSaveJournal = () => {
    if (!journalText.trim()) {
      message.warning("Please write something in your journal before saving.");
      return;
    }

    // Use detected mood from AI analysis, or default to "Okay"
    const moodToUse = detectedMood || MOOD_OPTIONS[4]; // Default to "Okay" mood

    // Create a journal entry with AI-detected mood
    const journalEntry = {
      mood: moodToUse,
      thoughts: journalText,
      aiAnalysis: aiAnalysis,
    };

    moodEntries.addEntry(journalEntry);
    message.success(`Journal entry saved with mood: ${moodToUse.label}!`);

    // Reset form
    setJournalText("");
    setAiAnalysis("");
    setDetectedMood(null);
  };

  return (
    <div className="journal-container">
      <Space direction="vertical" size={24} style={{ width: "100%" }}>
        {/* Header Card */}
        <Card className="header-card">
          <div className="header-content">
            <div className="header-left">
              <Avatar size={48} icon={<BookOutlined />} className="header-avatar" />
              <div className="header-text">
                <Title level={2} className="header-title">
                  Mood Journal
                </Title>
                <Text type="secondary" className="header-subtitle">
                  Track your emotional journey and discover patterns over time
                </Text>
              </div>
            </div>
          </div>
        </Card>

        {/* Statistics Card */}
        {totalEntries > 0 && (
          <Card className="stats-card">
            <div className="card-header">
              <span className="card-icon">📊</span>
              <Title level={4} className="card-title">
                Your Mood Journey Overview
              </Title>
            </div>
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
        )}

        {/* Journal Entry Input Card */}
        <Card className="journal-entry-card">
          <div className="card-header">
            <span className="card-icon">📝</span>
            <Title level={4} className="card-title">
              Add New Journal Entry
            </Title>
          </div>
          <Text type="secondary" className="card-subtitle">
            Express your thoughts and feelings. AI insights will be generated automatically as you
            write or use voice input.
          </Text>

          <VoiceTextInput
            value={journalText}
            onChange={handleTextChange}
            onRecordingStart={handleRecordingStart}
            onAudioProcessed={handleAudioProcessed}
            onMoodDetected={handleMoodDetected}
            onInsightsGenerated={handleInsightsGenerated}
            placeholder="Write about your thoughts, experiences, or feelings today..."
            rows={6}
            maxLength={2000}
            showAnalyzeButton={true}
            showInsights={true}
            insightsType="journal"
            analyzeButtonText="Analyze with AI"
            className="journal-voice-input"
            buttonAlignment="flex-start"
          />

          {/* Show detected mood if available */}
          {detectedMood && (
            <div style={{ marginTop: 12 }}>
              <Space>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  AI detected mood:
                </Text>
                <Tag
                  color={detectedMood.value > 6 ? "green" : detectedMood.value < 4 ? "red" : "blue"}
                  style={{ fontSize: 12 }}
                >
                  {detectedMood.icon} {detectedMood.label} ({detectedMood.value}/10)
                </Tag>
              </Space>
            </div>
          )}

          <Flex justify="flex-end" style={{ marginTop: 16 }}>
            <Button
              type="primary"
              size="large"
              icon={<SendOutlined />}
              onClick={handleSaveJournal}
              disabled={!journalText.trim()}
              className="submit-button"
            >
              Save Journal Entry
            </Button>
          </Flex>
        </Card>

        {/* Journal History Card */}
        <Card className="journal-history-card">
          <div className="card-header">
            <span className="card-icon">📚</span>
            <Title level={4} className="card-title">
              Journal History
            </Title>
          </div>
          <MoodJournal entries={moodEntries.entries} />
        </Card>
      </Space>
    </div>
  );
}
