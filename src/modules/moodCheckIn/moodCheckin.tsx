import { useState } from "react";
import {
  Flex,
  Typography,
  Button,
  Card,
  Progress,
  Space,
  Tag,
  Avatar,
  message,
} from "antd";
import "./moodCheckin.css";
import {
  SendOutlined,
  HeartOutlined,
  SmileOutlined,
  ThunderboltOutlined,
  BookOutlined,
} from "@ant-design/icons";
import { useMoodEntries, type MoodOption } from "../../hooks/useMoodEntries";
import { MOOD_OPTIONS } from "../../utils/moodUtils";
import { VoiceTextInput } from "../../components/VoiceTextInput";

const { Text, Title } = Typography;

interface MoodCheckInProps {
  onNavigateToTab?: (tabKey: string) => void;
}

export default function MoodCheckIn({ onNavigateToTab }: MoodCheckInProps) {
  const [selectedMood, setSelectedMood] = useState<MoodOption | null>(null);
  const [thoughts, setThoughts] = useState<string>("");
  const [aiAnalysis, setAiAnalysis] = useState<string>("");

  // Use the mood entries hook
  const moodEntries = useMoodEntries(MOOD_OPTIONS);

  // Callback handlers for VoiceTextInput
  const handleRecordingStart = () => {
    // Clear existing analysis when starting a new recording
    setAiAnalysis("");
  };

  const handleAudioProcessed = (transcription: string) => {
    // Set the transcribed text
    setThoughts(transcription);
    // Note: AI analysis and mood suggestion will be handled automatically by VoiceTextInput
  };

  const handleInsightsGenerated = (insights: string) => {
    // Receive insights from VoiceTextInput component
    setAiAnalysis(insights);
  };

  const handleMoodSuggested = (moodOption: MoodOption) => {
    // Auto-select the suggested mood
    setSelectedMood(moodOption);
    message.success(
      `AI suggested mood: ${moodOption.label}. You can adjust this if needed.`
    );
  };

  const handleSubmit = () => {
    if (!selectedMood) return;

    // Add entry using the hook
    const newEntry = moodEntries.addEntry({
      mood: selectedMood,
      thoughts: thoughts,
      aiAnalysis: aiAnalysis,
    });

    console.log("Mood log submitted:", newEntry);
    message.success(
      `Mood entry saved! You're feeling ${selectedMood.label} today.`
    );

    // Reset form
    setSelectedMood(null);
    setThoughts("");
    setAiAnalysis("");
  };

  return (
    <div className="mood-checkin-container">
      <Space direction="vertical" size={24} style={{ width: "100%" }}>
        {/* Header Card */}
        <Card className="header-card">
          <div className="header-content">
            <Avatar
              size={48}
              icon={<HeartOutlined />}
              className="header-avatar"
            />
            <div>
              <Title level={2} className="header-title">
                Daily Mood Check-In
              </Title>
              <Text type="secondary" className="header-subtitle">
                Track your emotional well-being and get AI-powered insights
              </Text>
            </div>
          </div>
        </Card>

        {/* Mood Selection Card */}
        <Card className="mood-selection-card">
          <div className="card-header">
            <SmileOutlined className="card-icon" />
            <Title level={4} className="card-title">
              How are you feeling today?
            </Title>
          </div>

          <div className="mood-grid">
            {MOOD_OPTIONS.map((mood, index) => (
              <Card
                key={index}
                hoverable
                className={`mood-card ${
                  selectedMood?.label === mood.label ? "selected" : ""
                }`}
                onClick={() => setSelectedMood(mood)}
                style={{
                  borderColor:
                    selectedMood?.label === mood.label ? mood.color : undefined,
                }}
              >
                <div className="mood-card-content">
                  <div className="mood-icon" style={{ color: mood.color }}>
                    {mood.icon}
                  </div>
                  <Title level={5} className="mood-label">
                    {mood.label}
                  </Title>
                  <Text type="secondary" className="mood-description">
                    {mood.description}
                  </Text>
                  <div className="mood-score">
                    <Tag color={mood.color}>{mood.value}/10</Tag>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {selectedMood && (
            <Card className="selected-mood-summary" size="small">
              <Text strong>Selected Mood: </Text>
              <Tag color={selectedMood.color} style={{ marginLeft: 8 }}>
                {selectedMood.label} ({selectedMood.value}/10)
              </Tag>
              <Progress
                percent={(selectedMood.value / 10) * 100}
                strokeColor={selectedMood.color}
                showInfo={false}
                style={{ marginTop: 8 }}
              />
            </Card>
          )}
        </Card>

        {/* Thoughts Input Card */}
        <Card className="thoughts-card">
          <div className="card-header">
            <span className="card-icon">🤖</span>
            <Title level={4} className="card-title">
              Share your thoughts
            </Title>
          </div>
          <Text type="secondary" className="card-subtitle">
            Express what's on your mind and let AI help you process your
            emotions
          </Text>

          <VoiceTextInput
            value={thoughts}
            onChange={setThoughts}
            onRecordingStart={handleRecordingStart}
            onAudioProcessed={handleAudioProcessed}
            onMoodSuggested={handleMoodSuggested}
            onInsightsGenerated={handleInsightsGenerated}
            placeholder="Write about your day, feelings, or anything that's on your mind..."
            rows={6}
            maxLength={1000}
            showAnalyzeButton={true}
            showInsights={true}
            insightsType="mood-checkin"
            analyzeButtonText="Analyze with AI"
            className="mood-voice-input"
            buttonAlignment="flex-start"
          />
        </Card>
        {/* Submit Card */}
        <Card className="submit-card">
          {(() => {
            const todaysEntry = moodEntries.getTodaysEntry();

            return (
              <>
                {todaysEntry && selectedMood && (
                  <div className="warning-notice">
                    <Text style={{ fontSize: "13px", color: "#ad6800" }}>
                      ⚠️ You already have a mood entry for today (
                      {todaysEntry.mood.label}). Submitting will replace your
                      previous entry.
                    </Text>
                  </div>
                )}

                <Flex justify="flex-end">
                  <Button
                    type="primary"
                    size="large"
                    icon={<SendOutlined />}
                    onClick={handleSubmit}
                    disabled={!selectedMood}
                    className="submit-button"
                    style={{
                      background: selectedMood ? undefined : "#f5f5f5",
                      borderColor: selectedMood ? undefined : "#d9d9d9",
                      color: selectedMood ? undefined : "#bfbfbf",
                    }}
                  >
                    {selectedMood
                      ? todaysEntry
                        ? `Update Today's Mood to ${selectedMood.label}`
                        : `Save ${selectedMood.label} Mood Entry`
                      : "Select a Mood to Continue"}
                  </Button>
                </Flex>

                {selectedMood && (
                  <div className="submit-date-info">
                    Your mood entry will be saved for{" "}
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                )}
              </>
            );
          })()}
        </Card>

        {/* Quick Access Tools */}
        <Card className="quick-access-card">
          <div className="quick-access-header">
            <Title level={3} className="quick-access-title">
              Quick Access Tools
            </Title>
            <Text type="secondary" className="quick-access-subtitle">
              Access helpful tools and techniques when you need them most
            </Text>
          </div>

          <div className="quick-access-grid">
            <div
              className="quick-access-item breathe-item"
              onClick={() => onNavigateToTab?.("breathe")}
            >
              <div className="quick-access-icon breathe-icon">
                <ThunderboltOutlined />
              </div>
              <div className="quick-access-content">
                <Title level={4} className="quick-access-item-title">
                  Breathe
                </Title>
                <Text
                  type="secondary"
                  className="quick-access-item-description"
                >
                  Guided breathing exercises to help you relax and focus
                </Text>
              </div>
            </div>

            <div
              className="quick-access-item calm-item"
              onClick={() => onNavigateToTab?.("calm")}
            >
              <div className="quick-access-icon calm-icon">
                <SmileOutlined />
              </div>
              <div className="quick-access-content">
                <Title level={4} className="quick-access-item-title">
                  Calm
                </Title>
                <Text
                  type="secondary"
                  className="quick-access-item-description"
                >
                  Meditation and mindfulness practices for inner peace
                </Text>
              </div>
            </div>

            <div
              className="quick-access-item journal-item"
              onClick={() => onNavigateToTab?.("journal")}
            >
              <div className="quick-access-icon journal-icon">
                <BookOutlined />
              </div>
              <div className="quick-access-content">
                <Title level={4} className="quick-access-item-title">
                  Journal
                </Title>
                <Text
                  type="secondary"
                  className="quick-access-item-description"
                >
                  Write down your thoughts and track your progress
                </Text>
              </div>
            </div>
          </div>
        </Card>

        {/* Weekly Mood Overview Card */}
        <Card className="weekly-mood-card">
          <div className="card-header">
            <span className="card-icon">📈</span>
            <Title level={4} className="card-title">
              Weekly Mood Overview
            </Title>
          </div>

          <div className="weekly-mood-content">
            {/* Weekly mood bars */}
            <div className="weekly-mood-bars">
              {(() => {
                const weekDays = [
                  "Mon",
                  "Tue",
                  "Wed",
                  "Thu",
                  "Fri",
                  "Sat",
                  "Sun",
                ];
                const currentDate = new Date();

                return weekDays.map((day, index) => {
                  // Calculate the date for each day of the week
                  const dayDate = new Date(currentDate);
                  const currentDayIndex =
                    currentDate.getDay() === 0 ? 6 : currentDate.getDay() - 1; // Convert Sunday=0 to Monday=0
                  dayDate.setDate(
                    currentDate.getDate() - (currentDayIndex - index)
                  );

                  // Get mood entry for this day
                  const dayEntry = moodEntries.entries.find((entry) => {
                    const entryDate = new Date(entry.timestamp);
                    return entryDate.toDateString() === dayDate.toDateString();
                  });

                  const moodValue = dayEntry?.mood.value || 0;
                  const isToday =
                    dayDate.toDateString() === currentDate.toDateString();
                  const isFutureDay = dayDate > currentDate;

                  // Determine what to show for the emoji/icon
                  let displayElement;
                  if (dayEntry) {
                    // Has entry - show colored emoji
                    displayElement = (
                      <div
                        className="mood-emoji"
                        style={{ color: dayEntry.mood.color, filter: "none" }}
                      >
                        {dayEntry.mood.icon}
                      </div>
                    );
                  } else if (isFutureDay) {
                    // Future day - show dotted circle
                    displayElement = (
                      <div className="mood-emoji-placeholder future">
                        <div className="dotted-circle"></div>
                      </div>
                    );
                  } else {
                    // Past day with no entry - show gray dotted circle
                    displayElement = (
                      <div className="mood-emoji-placeholder missing">
                        <div className="dotted-circle"></div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={day}
                      className={`mood-day ${isToday ? "today" : ""} ${
                        isFutureDay ? "future" : ""
                      } ${!dayEntry ? "no-entry" : ""}`}
                    >
                      {displayElement}
                      <div className="mood-bar-container">
                        <div
                          className="mood-bar"
                          style={{
                            height: `${Math.max(moodValue * 10, 10)}%`,
                            background: dayEntry
                              ? dayEntry.mood.color
                              : isFutureDay
                              ? "#f0f0f0"
                              : "#e8e8e8",
                            opacity: !dayEntry ? 0.3 : 1,
                          }}
                        />
                      </div>
                      <Text
                        className="day-label"
                        type={isToday ? undefined : "secondary"}
                      >
                        {day}
                      </Text>
                    </div>
                  );
                });
              })()}
            </div>

            {/* Weekly summary stats */}
            <div className="weekly-stats">
              {(() => {
                const weekEntries = moodEntries.entries.filter((entry) => {
                  const entryDate = new Date(entry.timestamp);
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return entryDate >= weekAgo;
                });

                const avgMood =
                  weekEntries.length > 0
                    ? (
                        weekEntries.reduce(
                          (sum, entry) => sum + entry.mood.value,
                          0
                        ) / weekEntries.length
                      ).toFixed(1)
                    : "0";

                const entriesThisWeek = weekEntries.length;

                return (
                  <Flex justify="space-between" style={{ marginTop: 16 }}>
                    <div className="stat-item">
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        Average Mood
                      </Text>
                      <div
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#1890ff",
                        }}
                      >
                        {avgMood}/10
                      </div>
                    </div>
                    <div className="stat-item">
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        Entries This Week
                      </Text>
                      <div
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#52c41a",
                        }}
                      >
                        {entriesThisWeek}/7
                      </div>
                    </div>
                    <div className="stat-item">
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        Completion Rate
                      </Text>
                      <div
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#722ed1",
                        }}
                      >
                        {Math.round((entriesThisWeek / 7) * 100)}%
                      </div>
                    </div>
                  </Flex>
                );
              })()}
            </div>
          </div>
        </Card>
      </Space>
    </div>
  );
}
