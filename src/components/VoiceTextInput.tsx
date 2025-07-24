import { useState, useEffect } from "react";
import { Input, Button, Flex, Space, Card, Typography, message, Tag } from "antd";
import {
  AudioOutlined,
  RobotOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  BulbOutlined,
  StarOutlined,
} from "@ant-design/icons";
import { useAzureSpeech, getAzureSpeechConfig } from "../hooks/useAzureSpeech";
import { MAX_RECORDING_TIME } from "../constants/moodOptions";
import type { MoodOption } from "../hooks/useMoodEntries";
import { MOOD_OPTIONS } from "../utils/moodUtils";
import { azureOpenAIService } from "../services/azureOpenAIService";
import "./VoiceTextInput.css";

const { Text } = Typography;
const { TextArea } = Input;

interface VoiceTextInputProps {
  value: string;
  onChange: (value: string) => void;
  onAnalyze?: () => void;
  onAudioProcessed?: (transcribedText: string) => void;
  onRecordingStart?: () => void;
  onMoodSuggested?: (moodOption: MoodOption) => void; // For mood check-in auto-selection
  onMoodDetected?: (moodOption: MoodOption) => void; // For journal mood detection
  onInsightsGenerated?: (insights: string) => void; // For passing AI insights to parent
  onThinkCommunicateAI?: () => void; // New prop for Think & Communicate With AI
  showThinkCommunicateAIButton?: boolean; // Only show this button if true
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  showAnalyzeButton?: boolean;
  showInsights?: boolean;
  insightsType?: "mood-checkin" | "journal";
  isAnalyzing?: boolean;
  analyzeButtonText?: string;
  className?: string;
  disabled?: boolean;
  buttonAlignment?:
    | "flex-start"
    | "flex-end"
    | "center"
    | "space-between"
    | "space-around"
    | "space-evenly";
}

export const VoiceTextInput: React.FC<VoiceTextInputProps> = ({
  value,
  onChange,
  onAnalyze,
  onAudioProcessed,
  onRecordingStart,
  onMoodSuggested,
  onMoodDetected,
  onInsightsGenerated,
  onThinkCommunicateAI,
  showThinkCommunicateAIButton = false,
  placeholder = "Write your thoughts or use voice input...",
  rows = 6,
  maxLength = 1000,
  showAnalyzeButton = true,
  showInsights = false,
  insightsType = "journal",
  isAnalyzing = false,
  analyzeButtonText = "Analyze with AI",
  className = "",
  disabled = false,
  buttonAlignment = "flex-end",
}) => {
  // Voice recording state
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

  // AI Insights state
  const [aiInsights, setAiInsights] = useState<string>("");
  const [suggestedMood, setSuggestedMood] = useState<MoodOption | null>(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [showInsightsSection, setShowInsightsSection] = useState(false);

  // Azure Speech Service integration
  const { processAudio, isProcessing: isAzureProcessing } = useAzureSpeech();
  const azureConfig = getAzureSpeechConfig();

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (recordingTimer) {
        clearInterval(recordingTimer);
      }
      if (audioElement) {
        audioElement.pause();
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
      }
    };
  }, [recordingTimer, mediaRecorder, audioElement, audioUrl]);

  const cleanupRecording = () => {
    console.log("Cleaning up recording resources...");

    if (recordingTimer) {
      clearInterval(recordingTimer);
      setRecordingTimer(null);
    }

    if (audioElement) {
      try {
        audioElement.pause();
        audioElement.currentTime = 0;
        // Remove event listeners to prevent memory leaks
        audioElement.removeEventListener("ended", () => {});
        audioElement.removeEventListener("error", () => {});
        audioElement.removeEventListener("loadeddata", () => {});
        audioElement.src = "";
        audioElement.load();
      } catch (error) {
        console.warn("Error stopping audio:", error);
      }
    }

    // Note: We don't store permanent URLs anymore, so no need to revoke them here

    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try {
        mediaRecorder.stop();
      } catch (error) {
        console.warn("Error stopping media recorder:", error);
      }
    }

    // Reset all state
    setIsRecording(false);
    setRecordingTime(0);
    setRecordedAudioBlob(null);
    setAudioUrl(null);
    setIsPlaying(false);
    setAudioElement(null);
    setMediaRecorder(null);
    setRecordingDuration(0);
    setShowReviewControls(false);
    setIsProcessingAudio(false);

    console.log("Recording cleanup complete");
  };

  // Helper function to update insights and notify parent
  const updateInsights = (insights: string) => {
    setAiInsights(insights);
    if (onInsightsGenerated) {
      onInsightsGenerated(insights);
    }
  };

  // AI Insights generation function
  const generateAIInsights = async (text: string) => {
    if (!text.trim()) return;

    setIsGeneratingInsights(true);
    setShowInsightsSection(true);

    try {
      if (insightsType === "mood-checkin") {
        // Use Azure OpenAI for mood check-in analysis
        try {
          console.log("Analyzing mood with Azure OpenAI...");
          const analysisResult = await azureOpenAIService.analyzeMoodFromText(text, MOOD_OPTIONS);

          if (analysisResult.detectedMood) {
            setSuggestedMood(analysisResult.detectedMood);

            // Call the callback to auto-select mood
            if (onMoodSuggested) {
              onMoodSuggested(analysisResult.detectedMood);
            }
          }

          // Format insights for mood check-in
          const formattedInsights = `Based on your input, I sense you're feeling **${
            analysisResult.detectedMood?.label.toLowerCase() || "reflective"
          }** today.

**AI Analysis:**
${analysisResult.insights}

**Recommendations:**
${analysisResult.recommendations.map((rec) => `• ${rec}`).join("\n")}

**Emotional Keywords Detected:** ${analysisResult.emotionalKeywords.join(", ")}

*I've auto-selected "${
            analysisResult.detectedMood?.label || "a neutral mood"
          }" based on your input (${Math.round(
            analysisResult.confidence * 100
          )}% confidence). Feel free to adjust if needed.*`;

          updateInsights(formattedInsights);
        } catch (apiError) {
          console.warn("Azure OpenAI API failed, using fallback analysis:", apiError);

          // Fallback to simplified analysis if API fails
          const fallbackMood = await generateFallbackMoodAnalysis(text);
          setSuggestedMood(fallbackMood);

          if (onMoodSuggested) {
            onMoodSuggested(fallbackMood);
          }

          const fallbackInsights = `Based on your input, I sense you're feeling **${fallbackMood.label.toLowerCase()}** today.

**Analysis (Offline Mode):**
Your text suggests ${
            fallbackMood.value > 6
              ? "positive"
              : fallbackMood.value < 4
              ? "challenging"
              : "balanced"
          } emotions.

**Quick Insight:**
• ${
            fallbackMood.value > 6
              ? "This positive energy can be a great foundation for your day"
              : fallbackMood.value < 4
              ? "It's okay to feel this way - difficult emotions are valid and temporary"
              : "Neutral feelings are perfectly normal and healthy"
          }

*I've auto-selected "${
            fallbackMood.label
          }" based on keyword analysis. Feel free to adjust if needed.*

*Note: AI insights are currently running in offline mode.*`;

          updateInsights(fallbackInsights);
        }
      } else {
        // Use Azure OpenAI for journal analysis
        try {
          console.log("Analyzing journal entry with Azure OpenAI...");
          const analysisResult = await azureOpenAIService.analyzeMoodFromText(text, MOOD_OPTIONS);

          // Call the callback with detected mood for journal entries
          if (analysisResult.detectedMood && onMoodDetected) {
            onMoodDetected(analysisResult.detectedMood);
          }

          // Format insights for journal
          const formattedInsights = `**Emotional Analysis Summary:**

**Mood Assessment:** ${analysisResult.sentiment} (${analysisResult.detectedMood?.value || 5}/10)

**AI Insights:**
${analysisResult.insights}

**Key Recommendations:**
${analysisResult.recommendations.map((rec) => `• ${rec}`).join("\n")}

**Emotional Keywords:** ${analysisResult.emotionalKeywords.join(", ")}

**Confidence Level:** ${Math.round(analysisResult.confidence * 100)}%`;

          updateInsights(formattedInsights);
        } catch (apiError) {
          console.warn("Azure OpenAI API failed, using fallback analysis:", apiError);

          // Fallback to simplified analysis if API fails
          const fallbackMood = await generateFallbackJournalMoodAnalysis(text);
          if (fallbackMood && onMoodDetected) {
            onMoodDetected(fallbackMood);
          }

          const fallbackAnalysis = await generateFallbackJournalAnalysis(text);
          updateInsights(fallbackAnalysis);
        }
      }
    } catch (error) {
      console.error("Error generating insights:", error);
      message.error("Failed to generate insights. Please try again.");
      updateInsights("");
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  // Fallback mood analysis when API is unavailable
  const generateFallbackMoodAnalysis = async (text: string): Promise<MoodOption> => {
    const textLower = text.toLowerCase();

    if (
      textLower.includes("great") ||
      textLower.includes("amazing") ||
      textLower.includes("fantastic") ||
      textLower.includes("wonderful")
    ) {
      return MOOD_OPTIONS.find((m) => m.label === "Great") || MOOD_OPTIONS[9];
    } else if (
      textLower.includes("good") ||
      textLower.includes("happy") ||
      textLower.includes("positive") ||
      textLower.includes("pleased")
    ) {
      return MOOD_OPTIONS.find((m) => m.label === "Good") || MOOD_OPTIONS[7];
    } else if (
      textLower.includes("sad") ||
      textLower.includes("down") ||
      textLower.includes("upset") ||
      textLower.includes("disappointed")
    ) {
      return MOOD_OPTIONS.find((m) => m.label === "Sad") || MOOD_OPTIONS[2];
    } else if (
      textLower.includes("terrible") ||
      textLower.includes("awful") ||
      textLower.includes("horrible") ||
      textLower.includes("miserable")
    ) {
      return MOOD_OPTIONS.find((m) => m.label === "Terrible") || MOOD_OPTIONS[0];
    } else if (
      textLower.includes("stress") ||
      textLower.includes("anxious") ||
      textLower.includes("worry") ||
      textLower.includes("nervous")
    ) {
      return MOOD_OPTIONS.find((m) => m.label === "Not Great") || MOOD_OPTIONS[3];
    } else {
      return MOOD_OPTIONS.find((m) => m.label === "Okay") || MOOD_OPTIONS[5];
    }
  };

  // Fallback mood analysis for journal entries when API is unavailable
  const generateFallbackJournalMoodAnalysis = async (text: string): Promise<MoodOption> => {
    return generateFallbackMoodAnalysis(text);
  };

  // Fallback journal analysis when API is unavailable
  const generateFallbackJournalAnalysis = async (text: string): Promise<string> => {
    const textLower = text.toLowerCase();
    let emotionalTone = "neutral";
    let moodScore = 5;

    if (
      textLower.includes("happy") ||
      textLower.includes("joy") ||
      textLower.includes("excited") ||
      textLower.includes("grateful")
    ) {
      emotionalTone = "positive";
      moodScore = 8;
    } else if (
      textLower.includes("sad") ||
      textLower.includes("upset") ||
      textLower.includes("frustrated") ||
      textLower.includes("angry")
    ) {
      emotionalTone = "negative";
      moodScore = 3;
    } else if (
      textLower.includes("anxious") ||
      textLower.includes("worried") ||
      textLower.includes("nervous") ||
      textLower.includes("stress")
    ) {
      emotionalTone = "anxious";
      moodScore = 4;
    } else if (
      textLower.includes("calm") ||
      textLower.includes("peaceful") ||
      textLower.includes("relaxed")
    ) {
      emotionalTone = "calm";
      moodScore = 7;
    }

    return `**Emotional Analysis Summary (Offline Mode):**

**Mood Assessment:** ${emotionalTone} (${moodScore}/10)

**Key Insights:**
• Emotional tone: ${
      emotionalTone === "positive"
        ? "Optimistic and uplifting"
        : emotionalTone === "negative"
        ? "Processing difficult emotions"
        : emotionalTone === "anxious"
        ? "Some worry or stress present"
        : "Balanced and reflective"
    }
• Your writing shows ${
      text.length > 200
        ? "deep introspection and thoughtful processing"
        : text.length > 100
        ? "good self-awareness and reflection"
        : "honest emotional expression"
    }
• ${
      emotionalTone === "positive"
        ? "This positive mindset can enhance overall wellbeing"
        : emotionalTone === "negative"
        ? "Acknowledging difficult feelings is an important part of healing"
        : "This balanced perspective shows emotional maturity"
    }

**Recommendation:** ${
      emotionalTone === "negative"
        ? "Consider self-care activities or reaching out for support"
        : emotionalTone === "anxious"
        ? "Try relaxation techniques or mindfulness practices"
        : "Continue this valuable practice of self-reflection"
    }

*Note: AI insights are currently running in offline mode.*`;
  };

  // Clear insights when text is cleared
  const handleTextChange = (newValue: string) => {
    onChange(newValue);
    if (!newValue.trim()) {
      updateInsights("");
      setSuggestedMood(null);
      setShowInsightsSection(false);
    }
  };

  const startRecording = async () => {
    if (isRecording || recordingTimer) return;

    // Clear the text area when starting a new recording
    onChange("");

    // Notify parent component that recording started
    if (onRecordingStart) {
      onRecordingStart();
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Try different MIME types for better browser compatibility
      let mimeType = "audio/webm;codecs=opus";
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "audio/webm";
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "audio/mp4";
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "audio/wav";
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = ""; // Let browser choose
      }

      console.log("Using MIME type:", mimeType);

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        console.log("Recording stopped, processing audio chunks...");
        stream.getTracks().forEach((track) => track.stop());

        if (audioChunks.length === 0) {
          console.warn("No audio chunks recorded");
          message.warning("No audio was recorded. Please try again.");
          cleanupRecording();
          return;
        }

        try {
          // Use the actual MIME type from the recorder
          const actualMimeType = recorder.mimeType || mimeType || "audio/webm";
          const audioBlob = new Blob(audioChunks, { type: actualMimeType });

          console.log("Audio blob created:", {
            size: audioBlob.size,
            type: audioBlob.type,
            chunks: audioChunks.length,
            actualMimeType,
          });

          if (audioBlob.size === 0) {
            console.warn("Audio blob is empty");
            message.warning("Recording is empty. Please try again.");
            cleanupRecording();
            return;
          }

          // Don't create a persistent URL, just store the blob
          console.log("Audio blob ready for playback");

          setRecordedAudioBlob(audioBlob);
          setAudioUrl(null); // Clear any old URL
          setRecordingDuration(recordingTime);
          setShowReviewControls(true);

          if (recordingTimer) {
            clearInterval(recordingTimer);
            setRecordingTimer(null);
          }
          setIsRecording(false);
          setRecordingTime(0);

          console.log("Recording setup complete, ready for review");
        } catch (error) {
          console.error("Error processing audio blob:", error);
          message.error("Failed to process recording. Please try again.");
          cleanupRecording();
        }
      };

      recorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        message.error("Recording failed. Please try again.");
        cleanupRecording();
      };

      recorder.start(100); // Collect data more frequently for better quality
      setMediaRecorder(recorder);
      setRecordingTime(0);
      setIsRecording(true);

      const timer = setInterval(() => {
        setRecordingTime((prev) => {
          const newTime = prev + 1;
          if (newTime >= MAX_RECORDING_TIME) {
            stopRecording();
            return MAX_RECORDING_TIME;
          }
          return newTime;
        });
      }, 1000);
      setRecordingTimer(timer);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      message.error("Could not access microphone. Please check permissions.");
      cleanupRecording();
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    } else {
      cleanupRecording();
    }
  };

  const handleVoiceInput = () => {
    if (disabled) return;

    if (isRecording) {
      stopRecording();
    } else if (showReviewControls) {
      // Clear the text area when starting a new recording
      onChange("");

      // Notify parent component that recording started
      if (onRecordingStart) {
        onRecordingStart();
      }

      cleanupRecording();
    } else {
      if (!mediaRecorder || mediaRecorder.state !== "recording") {
        startRecording();
      }
    }
  };

  const playRecording = () => {
    if (!recordedAudioBlob) {
      console.error("No audio blob available for playback");
      message.error("No audio recording available to play");
      return;
    }

    console.log("Attempting to play audio:", {
      blobSize: recordedAudioBlob.size,
      blobType: recordedAudioBlob.type,
    });

    try {
      // Clean up any existing audio element
      if (audioElement) {
        audioElement.pause();
        audioElement.removeEventListener("ended", () => {});
        audioElement.removeEventListener("error", () => {});
        audioElement.src = "";
        audioElement.load();
      }

      // Create a fresh blob URL for this playback session
      let freshAudioUrl: string;
      try {
        freshAudioUrl = URL.createObjectURL(recordedAudioBlob);
        console.log("Created fresh audio URL:", freshAudioUrl);
      } catch (urlError) {
        console.error("Failed to create blob URL:", urlError);
        message.error("Failed to prepare audio for playback");
        return;
      }

      // Create a new audio element
      const audio = new Audio();

      // Set up event listeners before setting src
      const handleEnded = () => {
        console.log("Audio playback ended");
        setIsPlaying(false);
        // Clean up the temporary URL
        try {
          URL.revokeObjectURL(freshAudioUrl);
        } catch (e) {
          console.warn("Error revoking URL:", e);
        }
      };

      const handleError = (e: Event) => {
        console.error("Audio playback error:", e);
        console.error("Audio error details:", audio.error);

        if (audio.error) {
          let errorMessage = "Failed to play audio recording";
          switch (audio.error.code) {
            case 1: // MEDIA_ERR_ABORTED
              errorMessage = "Audio playback was aborted";
              break;
            case 2: // MEDIA_ERR_NETWORK
              errorMessage = "Network error while playing audio";
              break;
            case 3: // MEDIA_ERR_DECODE
              errorMessage = "Audio format not supported for playback";
              break;
            case 4: // MEDIA_ERR_SRC_NOT_SUPPORTED
              errorMessage = "Audio format not supported by browser";
              break;
            default:
              errorMessage = "Unknown audio playback error";
          }
          console.warn("Audio error:", errorMessage);
        }

        console.log("Trying fallback playback method...");
        message.warning("Primary playback failed, trying alternative method...");

        // Try fallback method with data URL
        tryDataUrlPlayback();

        setIsPlaying(false);
        // Clean up the temporary URL
        try {
          URL.revokeObjectURL(freshAudioUrl);
        } catch (e) {
          console.warn("Error revoking URL:", e);
        }
      };

      const handleLoadedData = () => {
        console.log("Audio data loaded successfully, duration:", audio.duration);
      };

      const tryDataUrlPlayback = () => {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const dataUrl = reader.result as string;
            const fallbackAudio = new Audio(dataUrl);

            fallbackAudio.addEventListener("ended", () => {
              console.log("Fallback audio playback ended");
              setIsPlaying(false);
            });

            fallbackAudio.addEventListener("error", () => {
              console.error("Fallback audio playback also failed");
              message.error("Audio playback failed. Please try recording again.");
              setIsPlaying(false);
            });

            setAudioElement(fallbackAudio);
            fallbackAudio
              .play()
              .then(() => {
                console.log("Fallback playback started successfully");
                setIsPlaying(true);
                message.success("Audio playing with fallback method");
              })
              .catch((error) => {
                console.error("Fallback playback failed:", error);
                message.error("All playback methods failed");
                setIsPlaying(false);
              });
          } catch (error) {
            console.error("Error in fallback playback:", error);
            message.error("Fallback playback failed");
            setIsPlaying(false);
          }
        };

        reader.onerror = () => {
          console.error("Failed to read audio blob for fallback");
          message.error("Could not process audio for playback");
          setIsPlaying(false);
        };

        reader.readAsDataURL(recordedAudioBlob);
      };

      audio.addEventListener("ended", handleEnded);
      audio.addEventListener("error", handleError);
      audio.addEventListener("loadeddata", handleLoadedData);

      // Set the audio source and store reference
      audio.src = freshAudioUrl;
      setAudioElement(audio);

      // Attempt to play
      const playPromise = audio.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log("Audio playback started successfully");
            setIsPlaying(true);
          })
          .catch((error) => {
            console.error("Failed to play audio:", error);

            // Don't show error message here, let the error handler deal with it
            if (error.name === "NotAllowedError") {
              message.error("Browser blocked autoplay. Please click play manually.");
            } else {
              console.log("Attempting fallback playback...");
              tryDataUrlPlayback();
            }

            setIsPlaying(false);
            // Clean up the temporary URL on error
            try {
              URL.revokeObjectURL(freshAudioUrl);
            } catch (e) {
              console.warn("Error revoking URL:", e);
            }
          });
      } else {
        // Fallback for older browsers
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Error creating audio element:", error);
      message.error("Failed to initialize audio playback");
      setIsPlaying(false);
    }
  };

  const pauseRecording = () => {
    if (audioElement) {
      try {
        if (!audioElement.paused) {
          audioElement.pause();
          console.log("Audio paused successfully");
        }
        setIsPlaying(false);
      } catch (error) {
        console.error("Error pausing audio:", error);
        setIsPlaying(false);
      }
    } else {
      console.warn("No audio element to pause");
      setIsPlaying(false);
    }
  };

  const processRecording = async () => {
    if (!recordedAudioBlob) return;
    setIsProcessingAudio(true);

    try {
      if (azureConfig) {
        const result = await processAudio(recordedAudioBlob, azureConfig);
        if (result.text && result.text.trim()) {
          const transcribedText = result.text.trim();
          onChange(value + (value ? " " : "") + transcribedText);
          message.success("Audio successfully processed!");

          // Call the callback with the transcribed text for auto-analysis
          if (onAudioProcessed) {
            onAudioProcessed(transcribedText);
          }

          // Auto-generate insights if enabled
          if (showInsights) {
            setTimeout(() => generateAIInsights(transcribedText), 500);
          }
        } else {
          message.warning("No speech detected. Please try again.");
        }
        cleanupRecording();
      } else {
        // Fallback simulation
        setTimeout(() => {
          const simulatedText = `This is a simulated transcription of your voice recording. The actual text would come from speech recognition service.`;
          onChange(value + (value ? " " : "") + simulatedText);
          message.success("Audio processed (simulated)!");

          // Call the callback with the simulated text for auto-analysis
          if (onAudioProcessed) {
            onAudioProcessed(simulatedText);
          }

          // Auto-generate insights if enabled
          if (showInsights) {
            setTimeout(() => generateAIInsights(simulatedText), 500);
          }

          cleanupRecording();
          setIsProcessingAudio(false);
        }, 1500);
      }
    } catch (error) {
      console.error("Processing failed:", error);
      message.error("Failed to process audio. Please try again.");
    } finally {
      if (azureConfig) {
        setIsProcessingAudio(false);
      }
    }
  };

  return (
    <div className={`voice-text-input ${className}`}>
      <TextArea
        rows={rows}
        value={value}
        onChange={(e) => handleTextChange(e.target.value)}
        placeholder={placeholder}
        className="voice-text-textarea"
        maxLength={maxLength}
        disabled={disabled}
      />

      {/* AI Insights Section */}
      {showInsights && showInsightsSection && (
        <Card
          className="ai-insights-card"
          style={{
            marginTop: 16,
            border: "1px solid #e6f7ff",
            background: "linear-gradient(135deg, #f0f9ff 0%, #e6f7ff 100%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <BulbOutlined style={{ color: "#1890ff", fontSize: 16 }} />
            <Text strong style={{ color: "#1890ff" }}>
              AI Insights{" "}
              {insightsType === "mood-checkin" ? "- Mood Analysis" : "- Journal Analysis"}
            </Text>
          </div>

          {isGeneratingInsights ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <Space direction="vertical" align="center">
                <div className="loading-spinner" />
                <Text type="secondary">
                  {insightsType === "mood-checkin"
                    ? "Analyzing your mood and generating insights..."
                    : "Analyzing your journal entry..."}
                </Text>
              </Space>
            </div>
          ) : aiInsights ? (
            <div>
              {suggestedMood && insightsType === "mood-checkin" && (
                <div style={{ marginBottom: 12 }}>
                  <Tag
                    color={
                      suggestedMood.value > 6 ? "green" : suggestedMood.value < 4 ? "red" : "blue"
                    }
                    style={{ fontSize: 12, padding: "2px 8px" }}
                  >
                    <StarOutlined style={{ marginRight: 4 }} />
                    Suggested: {suggestedMood.label}
                  </Tag>
                </div>
              )}
              <div
                style={{
                  background: "white",
                  padding: 12,
                  borderRadius: 8,
                  border: "1px solid #f0f0f0",
                  fontSize: 14,
                  lineHeight: 1.6,
                }}
                dangerouslySetInnerHTML={{
                  __html: aiInsights
                    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                    .replace(/\n/g, "<br/>"),
                }}
              />
            </div>
          ) : null}
        </Card>
      )}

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
            <div className="recording-dot" />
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
                {recordedAudioBlob
                  ? `Audio ready (${(recordedAudioBlob.size / 1024).toFixed(1)}KB)`
                  : "No audio data"}
              </Text>
            </div>

            {azureConfig && (
              <div
                style={{
                  background: "#f6ffed",
                  border: "1px solid #b7eb8f",
                  borderRadius: "6px",
                  padding: "8px 12px",
                  fontSize: "12px",
                  color: "#389e0d",
                }}
              >
                💡 <strong>Tips:</strong> Speak clearly and avoid background noise for better
                recognition.
              </div>
            )}

            <Flex gap={12} justify="center" style={{ padding: "16px 0" }}>
              <Button
                type="primary"
                size="large"
                icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                onClick={isPlaying ? pauseRecording : playRecording}
                style={{ minWidth: "120px" }}
              >
                {isPlaying ? "Pause" : "Play"}
              </Button>
            </Flex>

            <Flex gap={12} justify="space-between">
              <Button icon={<DeleteOutlined />} onClick={cleanupRecording} danger>
                Delete & Re-record
              </Button>
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={processRecording}
                loading={isProcessingAudio || isAzureProcessing}
                disabled={isProcessingAudio || isAzureProcessing}
              >
                {isProcessingAudio || isAzureProcessing
                  ? azureConfig
                    ? "Processing with Azure..."
                    : "Processing..."
                  : "Process Recording"}
              </Button>
            </Flex>

            {/* Debug info */}
            <div style={{ marginTop: 8, fontSize: "11px", color: "#666" }}>
              <div style={{ color: azureConfig ? "#52c41a" : "#ff4d4f" }}>
                Azure Speech:{" "}
                {azureConfig
                  ? "✓ Configured"
                  : "✗ Not configured (add VITE_AZURE_SPEECH_KEY and VITE_AZURE_SPEECH_REGION to .env.local)"}
              </div>
            </div>
          </Space>
        </Card>
      )}

      <Flex gap={12} justify={buttonAlignment} style={{ marginTop: 12 }}>
        <Button
          icon={<AudioOutlined />}
          type={isRecording ? "primary" : showReviewControls ? "default" : "text"}
          onClick={handleVoiceInput}
          danger={isRecording}
          disabled={disabled}
          title={
            isRecording
              ? `Recording... ${recordingTime}s`
              : showReviewControls
              ? "Record new audio"
              : "Voice input"
          }
          style={{
            background: isRecording ? "#ff4d4f" : undefined,
            borderColor: isRecording ? "#ff4d4f" : undefined,
          }}
        >
          {isRecording ? `${recordingTime}s` : showReviewControls ? "New Recording" : "Voice"}
        </Button>

        {showAnalyzeButton && (
          <>
            <Button
              type="primary"
              icon={<RobotOutlined />}
              onClick={() => {
                // Call the external onAnalyze if provided
                if (onAnalyze) {
                  onAnalyze();
                }
                // Always generate AI insights when analyze button is clicked
                if (value.trim()) {
                  generateAIInsights(value);
                }
              }}
              loading={isAnalyzing || isGeneratingInsights}
              disabled={!value.trim() || disabled}
            >
              {isAnalyzing || isGeneratingInsights ? "Analyzing..." : analyzeButtonText}
            </Button>
            {showThinkCommunicateAIButton && (
              <Button
                type="primary"
                icon={<BulbOutlined />}
                onClick={() => {
                  if (onThinkCommunicateAI) {
                    onThinkCommunicateAI();
                  }
                }}
              >
                Think & Communicate With AI
              </Button>
            )}
          </>
        )}

        {showInsights && !showAnalyzeButton && (
          <Button
            type="primary"
            icon={<BulbOutlined />}
            onClick={() => generateAIInsights(value)}
            loading={isGeneratingInsights}
            disabled={!value.trim() || disabled}
          >
            {isGeneratingInsights ? "Generating Insights..." : "Get AI Insights"}
          </Button>
        )}
      </Flex>
    </div>
  );
};
