import { useState, useCallback } from "react";
import * as sdk from "microsoft-cognitiveservices-speech-sdk";
import {
  convertToWAV,
  analyzeAudioBlob,
  type AudioConversionResult,
} from "../utils/audioConverter";

interface SpeechResult {
  text: string;
  confidence?: number;
  errorDetails?: string;
}

interface SpeechConfig {
  subscriptionKey: string;
  serviceRegion: string;
  language?: string;
}

interface UseAzureSpeechReturn {
  processAudio: (audioBlob: Blob, config: SpeechConfig) => Promise<SpeechResult>;
  isProcessing: boolean;
  error: string | null;
  clearError: () => void;
}

// Helper function to convert audio blob to PCM format for Azure Speech Service
const processAudioForAzure = async (
  audioBlob: Blob
): Promise<{
  audioData: Uint8Array;
  audioFormat: sdk.AudioStreamFormat;
  conversionInfo: string;
}> => {
  try {
    console.log("Analyzing audio blob...");
    const analysis = await analyzeAudioBlob(audioBlob);
    console.log("Audio analysis:", analysis);

    // Convert to WAV format for best Azure compatibility
    console.log("Converting audio to WAV PCM format...");
    const conversionResult: AudioConversionResult = await convertToWAV(audioBlob);

    console.log("Audio conversion result:", {
      format: conversionResult.format,
      sampleRate: conversionResult.sampleRate,
      channels: conversionResult.channels,
      bitsPerSample: conversionResult.bitsPerSample,
      dataSize: conversionResult.audioData.length,
    });

    // Create appropriate audio format for Azure Speech SDK
    const audioFormat = sdk.AudioStreamFormat.getWaveFormatPCM(
      conversionResult.sampleRate,
      conversionResult.bitsPerSample,
      conversionResult.channels
    );

    return {
      audioData: conversionResult.audioData,
      audioFormat,
      conversionInfo: `${conversionResult.format} (${conversionResult.sampleRate}Hz, ${conversionResult.channels}ch, ${conversionResult.bitsPerSample}bit)`,
    };
  } catch (error) {
    console.error("Audio processing failed:", error);

    // Fallback: use original audio data
    console.log("Using original audio format as fallback");
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioData = new Uint8Array(arrayBuffer);

    // Try to create a reasonable audio format - Azure will attempt auto-detection
    const audioFormat = sdk.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1);

    return {
      audioData,
      audioFormat,
      conversionInfo: `fallback (original format: ${audioBlob.type})`,
    };
  }
};

export const useAzureSpeech = (): UseAzureSpeechReturn => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const processAudio = useCallback(
    async (audioBlob: Blob, config: SpeechConfig): Promise<SpeechResult> => {
      setIsProcessing(true);
      setError(null);

      try {
        // Validate configuration
        if (!config.subscriptionKey || !config.serviceRegion) {
          throw new Error("Azure Speech subscription key and service region are required");
        }

        // Create speech configuration
        const speechConfig = sdk.SpeechConfig.fromSubscription(
          config.subscriptionKey,
          config.serviceRegion
        );

        // Set recognition language (default to en-US)
        speechConfig.speechRecognitionLanguage = config.language || "en-US";

        // Enable detailed results and improve speech detection
        speechConfig.outputFormat = sdk.OutputFormat.Detailed;
        speechConfig.setProperty(sdk.PropertyId.Speech_SegmentationSilenceTimeoutMs, "5000");
        speechConfig.setProperty(
          sdk.PropertyId.SpeechServiceConnection_InitialSilenceTimeoutMs,
          "10000"
        );

        console.log("Processing audio blob:", {
          size: audioBlob.size,
          type: audioBlob.type,
          config: { region: config.serviceRegion, language: config.language },
        });

        // Convert the audio blob to a format Azure Speech Service can handle
        const audioProcessingResult = await processAudioForAzure(audioBlob);

        console.log("Audio processing completed:", {
          originalSize: audioBlob.size,
          processedSize: audioProcessingResult.audioData.length,
          originalType: audioBlob.type,
          conversionInfo: audioProcessingResult.conversionInfo,
        });

        // Create push audio input stream with the processed audio format
        const pushStream = sdk.AudioInputStream.createPushStream(audioProcessingResult.audioFormat);

        // Write audio data to stream
        pushStream.write(audioProcessingResult.audioData);
        pushStream.close();

        // Create audio config from stream
        const audioConfig = sdk.AudioConfig.fromStreamInput(pushStream);

        // Create speech recognizer
        const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);

        // Return a promise that resolves with the recognition result
        return new Promise((resolve, reject) => {
          recognizer.recognizeOnceAsync(
            (result) => {
              console.log("Azure Speech recognition result:", {
                resultId: result.resultId,
                reason: result.reason,
                text: result.text,
                duration: result.duration,
                offset: result.offset,
                errorDetails: result.errorDetails,
              });

              switch (result.reason) {
                case sdk.ResultReason.RecognizedSpeech: {
                  resolve({
                    text: result.text,
                    confidence: result.properties?.getProperty(
                      sdk.PropertyId.SpeechServiceResponse_JsonResult
                    )
                      ? JSON.parse(
                          result.properties.getProperty(
                            sdk.PropertyId.SpeechServiceResponse_JsonResult
                          )
                        )?.NBest?.[0]?.Confidence
                      : undefined,
                  });
                  break;
                }

                case sdk.ResultReason.NoMatch: {
                  const noMatchDetails = sdk.NoMatchDetails.fromResult(result);
                  console.log("NoMatch details:", {
                    reason: noMatchDetails.reason,
                    reasonText: sdk.NoMatchReason[noMatchDetails.reason] || "Unknown",
                  });

                  let errorMessage = "No speech could be recognized";
                  switch (noMatchDetails.reason) {
                    case sdk.NoMatchReason.NotRecognized:
                      errorMessage =
                        "Speech was detected but could not be recognized. Please speak more clearly or check your microphone.";
                      break;
                    case sdk.NoMatchReason.InitialSilenceTimeout:
                      errorMessage =
                        "No speech was detected in the audio. Please ensure you are speaking into the microphone.";
                      break;
                    case sdk.NoMatchReason.InitialBabbleTimeout:
                      errorMessage =
                        "Too much background noise detected. Please try recording in a quieter environment.";
                      break;
                    default:
                      errorMessage = `Audio processing failed (reason: ${noMatchDetails.reason}). The audio format may not be compatible or the speech was unclear.`;
                  }

                  reject(new Error(errorMessage));
                  break;
                }

                case sdk.ResultReason.Canceled: {
                  const cancellationDetails = sdk.CancellationDetails.fromResult(result);
                  let errorMessage = `Speech recognition was canceled. Reason: ${cancellationDetails.reason}`;

                  if (cancellationDetails.reason === sdk.CancellationReason.Error) {
                    errorMessage += `. Error details: ${cancellationDetails.errorDetails}`;
                    if (cancellationDetails.errorDetails.includes("authentication")) {
                      errorMessage +=
                        ". Please check your Azure Speech subscription key and region.";
                    }
                  }

                  reject(new Error(errorMessage));
                  break;
                }

                default: {
                  reject(new Error(`Unexpected recognition result reason: ${result.reason}`));
                  break;
                }
              }

              // Clean up resources
              recognizer.close();
            },
            (error) => {
              console.error("Azure Speech recognition error:", error);
              recognizer.close();
              reject(new Error(`Recognition failed: ${error}`));
            }
          );
        });
      } catch (err) {
        console.error("Azure Speech processing error:", err);
        const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  return {
    processAudio,
    isProcessing,
    error,
    clearError,
  };
};

// Environment variable helper for getting Azure config
export const getAzureSpeechConfig = (): SpeechConfig | null => {
  const subscriptionKey = import.meta.env.VITE_AZURE_SPEECH_KEY;
  const serviceRegion = import.meta.env.VITE_AZURE_SPEECH_REGION;

  if (!subscriptionKey || !serviceRegion) {
    console.warn(
      "Azure Speech configuration not found. Please set VITE_AZURE_SPEECH_KEY and VITE_AZURE_SPEECH_REGION environment variables."
    );
    return null;
  }

  return {
    subscriptionKey,
    serviceRegion,
    language: "en-US", // Default language
  };
};

export default useAzureSpeech;
