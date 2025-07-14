import { useState, useEffect } from "react";
import { Input, Button, Flex, Space, Card, Typography, message } from "antd";
import {
  AudioOutlined,
  RobotOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useAzureSpeech, getAzureSpeechConfig } from "../hooks/useAzureSpeech";
import { MAX_RECORDING_TIME } from "../constants/moodOptions";
import "./VoiceTextInput.css";

const { Text } = Typography;
const { TextArea } = Input;

interface VoiceTextInputProps {
  value: string;
  onChange: (value: string) => void;
  onAnalyze?: () => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  showAnalyzeButton?: boolean;
  isAnalyzing?: boolean;
  analyzeButtonText?: string;
  className?: string;
  disabled?: boolean;
  buttonAlignment?: "flex-start" | "flex-end" | "center" | "space-between" | "space-around" | "space-evenly";
}

export const VoiceTextInput: React.FC<VoiceTextInputProps> = ({
  value,
  onChange,
  onAnalyze,
  placeholder = "Write your thoughts or use voice input...",
  rows = 6,
  maxLength = 1000,
  showAnalyzeButton = true,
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
    if (recordingTimer) {
      clearInterval(recordingTimer);
      setRecordingTimer(null);
    }
    if (audioElement) {
      try {
        audioElement.pause();
        audioElement.currentTime = 0;
      } catch (error) {
        console.warn("Error stopping audio:", error);
      }
    }
    if (audioUrl) {
      try {
        URL.revokeObjectURL(audioUrl);
      } catch (error) {
        console.warn("Error revoking audio URL:", error);
      }
    }
    setIsRecording(false);
    setRecordingTime(0);
    setRecordedAudioBlob(null);
    setAudioUrl(null);
    setIsPlaying(false);
    setAudioElement(null);
    setRecordingDuration(0);
    setShowReviewControls(false);
    setIsProcessingAudio(false);
  };

  const startRecording = async () => {
    if (isRecording || recordingTimer) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/wav") ? "audio/wav" : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (audioChunks.length === 0) {
          cleanupRecording();
          return;
        }
        const audioBlob = new Blob(audioChunks, { type: mimeType });
        const url = URL.createObjectURL(audioBlob);
        setRecordedAudioBlob(audioBlob);
        setAudioUrl(url);
        setRecordingDuration(recordingTime);
        setShowReviewControls(true);
        if (recordingTimer) {
          clearInterval(recordingTimer);
          setRecordingTimer(null);
        }
        setIsRecording(false);
        setRecordingTime(0);
      };

      recorder.start(1000);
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
      cleanupRecording();
    } else {
      if (!mediaRecorder || mediaRecorder.state !== "recording") {
        startRecording();
      }
    }
  };

  const playRecording = () => {
    if (!recordedAudioBlob || !audioUrl) return;

    if (audioElement) {
      try {
        audioElement.currentTime = 0;
        audioElement.play().then(() => setIsPlaying(true));
        return;
      } catch (error) {
        console.warn("Error with existing audio element:", error);
      }
    }

    const audio = new Audio(audioUrl);
    audio.onended = () => setIsPlaying(false);
    audio.onpause = () => setIsPlaying(false);
    audio.onerror = () => {
      console.error("Audio playback error");
      setIsPlaying(false);
    };

    setAudioElement(audio);
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch((error) => {
        console.error("Failed to play audio:", error);
        setIsPlaying(false);
      });
  };

  const pauseRecording = () => {
    if (audioElement && !audioElement.paused) {
      audioElement.pause();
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
          onChange(value + (value ? " " : "") + result.text);
          message.success("Audio successfully processed!");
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
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="voice-text-textarea"
        maxLength={maxLength}
        showCount
        disabled={disabled}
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
                Listen and decide what to do next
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

        {showAnalyzeButton && onAnalyze && (
          <Button
            type="primary"
            icon={<RobotOutlined />}
            onClick={onAnalyze}
            loading={isAnalyzing}
            disabled={!value.trim() || disabled}
          >
            {isAnalyzing ? "Analyzing..." : analyzeButtonText}
          </Button>
        )}
      </Flex>
    </div>
  );
};
