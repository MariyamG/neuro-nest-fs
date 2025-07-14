import { useState, useEffect } from "react";
import { Flex, Typography, Input, Button, Card, Progress, Space, Tag, Divider, Avatar } from "antd";
import "./index.css";
import {
  AudioOutlined,
  SendOutlined,
  ThunderboltOutlined,
  HeartOutlined,
  SmileOutlined,
  MehOutlined,
  FrownOutlined,
  CrownOutlined,
  FireOutlined,
  CloudOutlined,
  StarOutlined,
  RobotOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

const { Text, Title, Paragraph } = Typography;
const { TextArea } = Input;

type MoodOption = {
  icon: React.ReactNode;
  label: string;
  color: string;
  value: number;
  description: string;
};

const moodOptions: Array<MoodOption> = [
  {
    icon: <CrownOutlined style={{ fontSize: 24 }} />,
    label: "Ecstatic",
    color: "#52c41a",
    value: 10,
    description: "On top of the world!",
  },
  {
    icon: <StarOutlined style={{ fontSize: 24 }} />,
    label: "Great",
    color: "#73d13d",
    value: 8,
    description: "Feeling amazing",
  },
  {
    icon: <SmileOutlined style={{ fontSize: 24 }} />,
    label: "Good",
    color: "#95de64",
    value: 7,
    description: "Pretty good day",
  },
  {
    icon: <HeartOutlined style={{ fontSize: 24 }} />,
    label: "Content",
    color: "#faad14",
    value: 6,
    description: "Feeling balanced",
  },
  {
    icon: <MehOutlined style={{ fontSize: 24 }} />,
    label: "Okay",
    color: "#fa8c16",
    value: 5,
    description: "Just average",
  },
  {
    icon: <CloudOutlined style={{ fontSize: 24 }} />,
    label: "Meh",
    color: "#ffa940",
    value: 4,
    description: "Not great, not terrible",
  },
  {
    icon: <FrownOutlined style={{ fontSize: 24 }} />,
    label: "Down",
    color: "#ff7a45",
    value: 3,
    description: "Feeling low",
  },
  {
    icon: <FireOutlined style={{ fontSize: 24 }} />,
    label: "Angry",
    color: "#ff4d4f",
    value: 2,
    description: "Really frustrated",
  },
  {
    icon: <ThunderboltOutlined style={{ fontSize: 24 }} />,
    label: "Anxious",
    color: "#f759ab",
    value: 1,
    description: "Feeling worried",
  },
];

const MAX_RECORDING_TIME = 60; // seconds

export default function MoodCheckIn() {
  const [selectedMood, setSelectedMood] = useState<MoodOption | null>(null);
  const [thoughts, setThoughts] = useState<string>("");
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingTimer, setRecordingTimer] = useState<NodeJS.Timeout | null>(null);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [showReviewControls, setShowReviewControls] = useState(false);
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);

  // Cleanup effect to ensure timer is cleared on unmount
  useEffect(() => {
    return () => {
      if (recordingTimer) {
        clearInterval(recordingTimer);
      }
      // Stop any audio playback
      if (audioElement) {
        audioElement.pause();
      }
      // Clean up audio URL
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      // Also stop any ongoing recording
      if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
      }
    };
  }, [recordingTimer, mediaRecorder, audioElement, audioUrl]);

  const cleanupRecording = () => {
    console.log("Cleaning up recording...");

    // Clear timer first
    if (recordingTimer) {
      clearInterval(recordingTimer);
      setRecordingTimer(null);
    }

    // Stop audio playback if playing
    if (audioElement) {
      try {
        audioElement.pause();
        audioElement.currentTime = 0;
      } catch (error) {
        console.warn("Error stopping audio:", error);
      }
    }

    // Clean up audio URL to prevent memory leaks
    if (audioUrl) {
      try {
        URL.revokeObjectURL(audioUrl);
      } catch (error) {
        console.warn("Error revoking audio URL:", error);
      }
    }

    // Reset all recording-related states
    setIsRecording(false);
    setRecordingTime(0);
    setRecordedAudioBlob(null);
    setAudioUrl(null);
    setIsPlaying(false);
    setAudioElement(null);
    setRecordingDuration(0);
    setShowReviewControls(false);
    setIsProcessingAudio(false);

    console.log("Recording cleanup completed");
  };

  const startRecording = async () => {
    // Prevent starting if already recording or if there's an active timer
    if (isRecording || recordingTimer) {
      console.error("Already recording or timer is active");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Check for supported MIME types with better fallbacks
      let mimeType = "";
      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
        mimeType = "audio/webm;codecs=opus";
      } else if (MediaRecorder.isTypeSupported("audio/webm")) {
        mimeType = "audio/webm";
      } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
        mimeType = "audio/mp4";
      } else if (MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")) {
        mimeType = "audio/ogg;codecs=opus";
      } else {
        // Fallback to default
        mimeType = "audio/webm";
      }

      console.log("Selected MIME type:", mimeType);

      const recorder = new MediaRecorder(stream, { mimeType });
      const audioChunks: Blob[] = [];

      // Collect audio data
      recorder.ondataavailable = (event) => {
        console.log("Data available:", event.data.size, "bytes");
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      // Handle recording stop
      recorder.onstop = () => {
        console.log("Recording stopped, processing audio chunks:", audioChunks.length);
        stream.getTracks().forEach((track) => track.stop());

        if (audioChunks.length === 0) {
          console.error("No audio data recorded");
          cleanupRecording();
          return;
        }

        // Create audio blob from chunks with the same MIME type
        const audioBlob = new Blob(audioChunks, { type: mimeType });
        console.log("Created audio blob:", audioBlob.size, "bytes, type:", audioBlob.type);

        const url = URL.createObjectURL(audioBlob);
        console.log("Created audio URL:", url);

        // Save the recording data
        setRecordedAudioBlob(audioBlob);
        setAudioUrl(url);
        setRecordingDuration(recordingTime);
        setShowReviewControls(true);

        // Clean up recording states but keep the audio data
        if (recordingTimer) {
          clearInterval(recordingTimer);
          setRecordingTimer(null);
        }
        setIsRecording(false);
        setRecordingTime(0);
      };

      recorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        cleanupRecording();
      };

      // Start recording and update the timer
      console.log("Starting MediaRecorder with timeslice of 1000ms");
      recorder.start(1000); // Collect data every second

      // Set initial states
      setMediaRecorder(recorder);
      setRecordingTime(0);
      setIsRecording(true);

      // Handle recording time updates to ensure it doesn't exceed 60 seconds
      const timer = setInterval(() => {
        setRecordingTime((prev) => {
          const newTime = prev + 1;
          if (newTime >= MAX_RECORDING_TIME) {
            // Max 60 seconds - stop recording
            stopRecording();
            return MAX_RECORDING_TIME; // Keep it at 60 until cleanup
          }
          return newTime;
        });
      }, 1000);
      setRecordingTimer(timer);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      cleanupRecording(); // Cleanup on error
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      // The onstop event will handle the rest of the cleanup and setup review controls
    } else {
      // If for some reason the media recorder is not available, cleanup manually
      cleanupRecording();
    }
  };

  const handleVoiceInput = () => {
    if (isRecording) {
      stopRecording();
    } else if (showReviewControls) {
      // If we're in review mode, clear the recording to start a new one
      clearRecording();
    } else {
      // Make sure we're not already recording before starting
      if (!mediaRecorder || mediaRecorder.state !== "recording") {
        startRecording();
      }
    }
  };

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

    // Stop any ongoing recording before submitting
    if (isRecording) {
      stopRecording();
    }

    const logData = {
      mood: selectedMood,
      thoughts: thoughts,
      analysis: aiAnalysis,
      timestamp: new Date().toISOString(),
    };

    console.log("Mood log submitted:", logData);

    // Reset form
    setSelectedMood(null);
    setThoughts("");
    setAiAnalysis("");

    // Ensure recording states are also reset
    cleanupRecording();
  };

  const playRecording = () => {
    if (!recordedAudioBlob) {
      console.error("No audio blob available for playback");
      return;
    }

    console.log("Attempting to play audio blob:", recordedAudioBlob.size, "bytes");

    // If we have an existing audio element and it's ready, reuse it
    if (audioElement && audioUrl) {
      try {
        audioElement.currentTime = 0; // Reset to beginning
        audioElement
          .play()
          .then(() => {
            console.log("Audio playback started successfully (reused element)");
            setIsPlaying(true);
          })
          .catch((error) => {
            console.warn("Failed to play with existing element, creating new one:", error);
            createNewAudioElement();
          });
        return;
      } catch (error) {
        console.warn("Error with existing audio element, creating new one:", error);
      }
    }

    // Create a new audio element
    createNewAudioElement();
  };

  const createNewAudioElement = () => {
    if (!recordedAudioBlob) return;

    console.log("Creating new audio element");

    // Clean up previous audio URL if it exists
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    // Create a fresh URL from the blob
    const newUrl = URL.createObjectURL(recordedAudioBlob);
    console.log("Created new audio URL:", newUrl);
    setAudioUrl(newUrl);

    const audio = new Audio(newUrl);

    // Set up event handlers
    audio.onloadstart = () => {
      console.log("Audio loading started");
    };

    audio.oncanplay = () => {
      console.log("Audio can start playing");
    };

    audio.onended = () => {
      console.log("Audio playback ended");
      setIsPlaying(false);
      // Keep the audio element for potential replay
    };

    audio.onpause = () => {
      console.log("Audio paused");
      setIsPlaying(false);
    };

    audio.onerror = (e) => {
      console.error("Audio playback error:", e);
      console.error("Audio error details:", audio.error);
      setIsPlaying(false);

      // Log additional debugging info
      console.log("Audio src:", audio.src);
      console.log("Audio networkState:", audio.networkState);
      console.log("Audio readyState:", audio.readyState);
    };

    // Store the audio element
    setAudioElement(audio);

    // Start playback
    audio
      .play()
      .then(() => {
        console.log("Audio playback started successfully (new element)");
        setIsPlaying(true);
      })
      .catch((error) => {
        console.error("Failed to start audio playback (new element):", error);
        setIsPlaying(false);
        setAudioElement(null);

        // Clean up the URL we just created since it didn't work
        URL.revokeObjectURL(newUrl);
        setAudioUrl(null);
      });
  };

  const pauseRecording = () => {
    if (audioElement && !audioElement.paused) {
      audioElement.pause();
      setIsPlaying(false);
    }
  };

  const clearRecording = () => {
    cleanupRecording();
  };

  const processRecording = async () => {
    if (!recordedAudioBlob) return;

    setIsProcessingAudio(true);

    // Here you would send the audio to a speech-to-text service
    console.log("Processing audio:", recordedAudioBlob);

    // TODO: Add actual audio processing logic here through Azure audio service.
    // Simulate speech-to-text conversion
    setTimeout(() => {
      const simulatedText = `I'm feeling quite positive today. Had a good morning walk and enjoyed my coffee. Looking forward to the rest of the day. This recording was ${recordingDuration} seconds long.`;
      setThoughts((prev) => prev + (prev ? " " : "") + simulatedText);

      // Clear the recording after processing
      cleanupRecording();
    }, 1500);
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
              {moodOptions.map((mood, index) => (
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
              <RobotOutlined className="section-icon" />
              Share your thoughts
            </Title>
            <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
              Express what's on your mind and let AI help you process your emotions
            </Text>

            <TextArea
              rows={6}
              value={thoughts}
              onChange={(e) => setThoughts(e.target.value)}
              placeholder="Write about your day, feelings, or anything that's on your mind..."
              className="thoughts-textarea"
              maxLength={1000}
              showCount
            />

            {isRecording && (
              <div className="recording-indicator">
                <Space
                  align="center"
                  style={{
                    background: "rgba(255, 77, 79, 0.1)",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255, 77, 79, 0.3)",
                    marginTop: "8px",
                  }}
                >
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "#ff4d4f",
                      animation: "recordingDot 1s infinite",
                    }}
                  />
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    Recording... {recordingTime}s / 60s
                  </Text>
                  <Text type="secondary" style={{ fontSize: "11px" }}>
                    (Click voice button to stop)
                  </Text>
                </Space>
              </div>
            )}

            {/* Recording Review Controls */}
            {showReviewControls && (
              <Card className="audio-review-card" style={{ marginTop: 16 }}>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text strong>Review Your Recording ({recordingDuration}s)</Text>
                    <Text type="secondary" style={{ fontSize: "12px" }}>
                      Listen and decide what to do next
                    </Text>
                  </div>

                  <Flex gap={12} justify="center" style={{ padding: "16px 0" }}>
                    <Button
                      type="primary"
                      size="large"
                      icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                      onClick={isPlaying ? pauseRecording : playRecording}
                      style={{ minWidth: "120px" }}
                      className={isPlaying ? "audio-playing" : ""}
                    >
                      {isPlaying ? "Pause" : "Play"}
                    </Button>
                  </Flex>

                  <Flex gap={12} justify="space-between">
                    <Button icon={<DeleteOutlined />} onClick={clearRecording} danger>
                      Delete & Re-record
                    </Button>
                    <Button
                      type="primary"
                      icon={<CheckCircleOutlined />}
                      onClick={processRecording}
                      loading={isProcessingAudio}
                      disabled={isProcessingAudio}
                    >
                      {isProcessingAudio ? "Processing..." : "Process Recording"}
                    </Button>
                  </Flex>

                  {/* Debug info */}
                  <div style={{ marginTop: 8, fontSize: "11px", color: "#666" }}>
                    Debug: Blob size: {recordedAudioBlob?.size || 0} bytes, Type:{" "}
                    {recordedAudioBlob?.type || "unknown"}
                    {audioUrl && <div>URL: {audioUrl.substring(0, 50)}...</div>}
                  </div>
                </Space>
              </Card>
            )}

            <Flex gap={12} justify="flex-end" style={{ marginTop: 12 }}>
              <Button
                icon={<AudioOutlined />}
                type={isRecording ? "primary" : showReviewControls ? "default" : "text"}
                onClick={handleVoiceInput}
                danger={isRecording}
                title={
                  isRecording
                    ? `Recording... ${recordingTime}s`
                    : showReviewControls
                    ? "Record new audio"
                    : "Voice input"
                }
                className={isRecording ? "recording-btn" : ""}
                style={{
                  background: isRecording ? "#ff4d4f" : undefined,
                  borderColor: isRecording ? "#ff4d4f" : undefined,
                }}
              >
                {isRecording ? `${recordingTime}s` : showReviewControls ? "New Recording" : "Voice"}
              </Button>
              <Button
                type="primary"
                icon={<RobotOutlined />}
                onClick={handleAnalyzeThoughts}
                loading={isAnalyzing}
                disabled={!thoughts.trim()}
              >
                {isAnalyzing ? "Analyzing..." : "Analyze with AI"}
              </Button>
            </Flex>
          </div>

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
            <Flex justify="center">
              <Button
                type="primary"
                size="large"
                icon={<SendOutlined />}
                onClick={handleSubmit}
                disabled={!selectedMood}
                className="submit-button"
              >
                Save Mood Entry
              </Button>
            </Flex>
          </div>
        </Space>
      </Card>
    </div>
  );
}
