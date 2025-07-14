import { useState } from "react";
import {
  Flex,
  Typography,
  Button,
  Card,
  Progress,
  Space,
  Tag,
  Divider,
  Avatar,
  message,
} from "antd";
import "./index.css";
import { SendOutlined, HeartOutlined, SmileOutlined, StarOutlined } from "@ant-design/icons";
import { useMoodEntries, type MoodOption } from "../../hooks/useMoodEntries";
import { MOOD_OPTIONS } from "../../utils/moodUtils";
import { RecentMoods } from "../../components/RecentMoods";
import { VoiceTextInput } from "../../components/VoiceTextInput";

const { Text, Title, Paragraph } = Typography;

export default function MoodCheckIn() {
  const [selectedMood, setSelectedMood] = useState<MoodOption | null>(null);

  // Use the mood entries hook
  const moodEntries = useMoodEntries(MOOD_OPTIONS);
  const [thoughts, setThoughts] = useState<string>("");
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyzeThoughts = async () => {
    if (!thoughts.trim()) return;

    setIsAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      const analysis = `Based on your thoughts and selected mood (${selectedMood?.label}), I can see that you're processing some important emotions. Here are some insights:

• Your current emotional state suggests you might benefit from mindfulness practices
• Consider taking a few deep breaths and acknowledging these feelings
• Remember that emotions are temporary and it's okay to feel this way
• If these feelings persist, consider talking to someone you trust

Your mood score today: ${selectedMood?.value}/10`;

      setAiAnalysis(analysis);
      setIsAnalyzing(false);
    }, 2000);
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
    message.success(`Mood entry saved! You're feeling ${selectedMood.label} today.`);

    // Reset form
    setSelectedMood(null);
    setThoughts("");
    setAiAnalysis("");
  };

  return (
    <div className="mood-checkin-container">
      <Card className="main-card">
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {/* Header - Updated to match Dashboard style */}
          <div className="dashboard-header">
            <Avatar size={48} icon={<HeartOutlined />} className="dashboard-avatar" />
            <div>
              <Title level={2} className="dashboard-title">
                Daily Mood Check-In
              </Title>
              <Text type="secondary">
                Track your emotional well-being and get AI-powered insights
              </Text>
            </div>
          </div>

          <Divider />

          {/* Mood Selection */}
          <div className="mood-selection-section">
            <Title level={4} className="section-title">
              <SmileOutlined className="section-icon" />
              How are you feeling today?
            </Title>

            <div className="mood-grid">
              {MOOD_OPTIONS.map((mood, index) => (
                <Card
                  key={index}
                  hoverable
                  className={`mood-card ${selectedMood?.label === mood.label ? "selected" : ""}`}
                  onClick={() => setSelectedMood(mood)}
                  style={{
                    borderColor: selectedMood?.label === mood.label ? mood.color : undefined,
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
              <Card className="selected-mood-summary">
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
          </div>

          <Divider />

          {/* Thoughts Input */}
          <div className="thoughts-section">
            <Title level={4} className="section-title">
              🤖 Share your thoughts
            </Title>
            <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
              Express what's on your mind and let AI help you process your emotions
            </Text>

            <VoiceTextInput
              value={thoughts}
              onChange={setThoughts}
              onAnalyze={handleAnalyzeThoughts}
              placeholder="Write about your day, feelings, or anything that's on your mind..."
              rows={6}
              maxLength={1000}
              showAnalyzeButton={true}
              isAnalyzing={isAnalyzing}
              analyzeButtonText="Analyze with AI"
              className="mood-voice-input"
              buttonAlignment="flex-start"
            />
          </div>

          <Divider />

          {/* Recent Mood Entries - Simple emoticons only */}
          <RecentMoods entries={moodEntries.entries} maxDisplay={7} />

          {/* AI Analysis */}
          {(aiAnalysis || isAnalyzing) && (
            <>
              <Divider />
              <div className="analysis-section">
                <Title level={4} className="section-title">
                  <StarOutlined className="section-icon" />
                  AI Insights
                </Title>

                <Card className="ai-analysis-card" loading={isAnalyzing}>
                  {aiAnalysis && (
                    <div className="ai-analysis-content">
                      <Paragraph className="ai-analysis-text">
                        {aiAnalysis.split("\n").map((line, index) => (
                          <div key={index} style={{ marginBottom: line.startsWith("•") ? 8 : 16 }}>
                            {line}
                          </div>
                        ))}
                      </Paragraph>
                    </div>
                  )}
                </Card>
              </div>
            </>
          )}

          <Divider />

          {/* Submit Button */}
          <div className="submit-section">
            {(() => {
              const todaysEntry = moodEntries.getTodaysEntry();

              return (
                <>
                  {todaysEntry && selectedMood && (
                    <div
                      style={{
                        background: "#fff7e6",
                        border: "1px solid #ffd591",
                        borderRadius: "6px",
                        padding: "12px",
                        marginBottom: "16px",
                        textAlign: "center",
                      }}
                    >
                      <Text style={{ fontSize: "13px", color: "#ad6800" }}>
                        ⚠️ You already have a mood entry for today ({todaysEntry.mood.label}).
                        Submitting will replace your previous entry.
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
                    <div
                      style={{
                        textAlign: "center",
                        marginTop: 8,
                        fontSize: "12px",
                        color: "#666",
                      }}
                    >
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
          </div>
        </Space>
      </Card>
    </div>
  );
}
