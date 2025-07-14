/**
 * Audio conversion utilities for Azure Speech Service compatibility
 * Converts various audio formats to WAV PCM 16kHz 16-bit mono format
 */

export interface AudioConversionResult {
  audioData: Uint8Array;
  format: "wav" | "original";
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
}

/**
 * Convert audio blob to WAV format with PCM 16kHz 16-bit mono
 * This format is optimal for Azure Speech Service
 */
export const convertToWAV = async (audioBlob: Blob): Promise<AudioConversionResult> => {
  try {
    console.log("Converting audio to WAV format...", {
      originalSize: audioBlob.size,
      originalType: audioBlob.type,
    });

    // Use AudioContext for conversion
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextClass) {
      throw new Error("AudioContext not supported in this browser");
    }

    const audioContext = new AudioContextClass();

    // Read the audio blob
    const arrayBuffer = await audioBlob.arrayBuffer();

    // Decode the audio data
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    console.log("Original audio buffer:", {
      sampleRate: audioBuffer.sampleRate,
      numberOfChannels: audioBuffer.numberOfChannels,
      duration: audioBuffer.duration,
      length: audioBuffer.length,
    });

    // Target format for Azure Speech Service
    const targetSampleRate = 16000;
    const targetChannels = 1; // Mono
    const targetBitsPerSample = 16;

    // Calculate the length for resampled audio
    const targetLength = Math.floor(audioBuffer.duration * targetSampleRate);

    // Create offline context for resampling
    const offlineContext = new OfflineAudioContext(targetChannels, targetLength, targetSampleRate);

    // Create buffer source
    const source = offlineContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(offlineContext.destination);
    source.start();

    // Render the resampled audio
    const renderedBuffer = await offlineContext.startRendering();

    console.log("Resampled audio buffer:", {
      sampleRate: renderedBuffer.sampleRate,
      numberOfChannels: renderedBuffer.numberOfChannels,
      duration: renderedBuffer.duration,
      length: renderedBuffer.length,
    });

    // Convert to 16-bit PCM
    const channelData = renderedBuffer.getChannelData(0);
    const pcmData = new Int16Array(channelData.length);

    for (let i = 0; i < channelData.length; i++) {
      // Convert float32 (-1 to 1) to int16 (-32768 to 32767)
      let sample = channelData[i];
      sample = Math.max(-1, Math.min(1, sample)); // Clamp to valid range
      pcmData[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    }

    // Create WAV file with proper header
    const wavBuffer = createWAVBuffer(
      pcmData,
      targetSampleRate,
      targetChannels,
      targetBitsPerSample
    );

    console.log("WAV conversion completed:", {
      wavSize: wavBuffer.length,
      compressionRatio: (audioBlob.size / wavBuffer.length).toFixed(2),
    });

    await audioContext.close();

    return {
      audioData: wavBuffer,
      format: "wav",
      sampleRate: targetSampleRate,
      channels: targetChannels,
      bitsPerSample: targetBitsPerSample,
    };
  } catch (error) {
    console.error("Audio conversion failed:", error);

    // Fallback: return original audio data
    console.log("Using original audio format as fallback");
    const arrayBuffer = await audioBlob.arrayBuffer();

    return {
      audioData: new Uint8Array(arrayBuffer),
      format: "original",
      sampleRate: 44100, // Assume standard rate
      channels: 2, // Assume stereo
      bitsPerSample: 16, // Assume 16-bit
    };
  }
};

/**
 * Create a proper WAV file buffer with header
 */
function createWAVBuffer(
  pcmData: Int16Array,
  sampleRate: number,
  numChannels: number,
  bitsPerSample: number
): Uint8Array {
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmData.length * bytesPerSample;
  const fileSize = 36 + dataSize;

  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // WAV header
  // "RIFF" chunk descriptor
  writeString(view, 0, "RIFF");
  view.setUint32(4, fileSize, true); // File size - 8
  writeString(view, 8, "WAVE");

  // "fmt " sub-chunk
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true); // Sub-chunk size (16 for PCM)
  view.setUint16(20, 1, true); // Audio format (1 for PCM)
  view.setUint16(22, numChannels, true); // Number of channels
  view.setUint32(24, sampleRate, true); // Sample rate
  view.setUint32(28, byteRate, true); // Byte rate
  view.setUint16(32, blockAlign, true); // Block align
  view.setUint16(34, bitsPerSample, true); // Bits per sample

  // "data" sub-chunk
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true); // Data size

  // Write PCM data
  const uint8View = new Uint8Array(buffer);
  const pcmBytes = new Uint8Array(pcmData.buffer);
  uint8View.set(pcmBytes, 44);

  return uint8View;
}

/**
 * Write a string to a DataView at the specified offset
 */
function writeString(view: DataView, offset: number, string: string): void {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Analyze audio blob and return format information
 */
export const analyzeAudioBlob = async (
  audioBlob: Blob
): Promise<{
  type: string;
  size: number;
  isWAV: boolean;
  isPCM: boolean;
}> => {
  const type = audioBlob.type;
  const size = audioBlob.size;

  // Check if it's already WAV
  const isWAV = type.includes("wav") || type.includes("wave");

  // For more detailed analysis, we'd need to read the file header
  // but for now, we'll make educated guesses
  const isPCM = isWAV; // Assume WAV files are PCM

  return {
    type,
    size,
    isWAV,
    isPCM,
  };
};

/**
 * Create a WAV blob from PCM data
 */
export const createWAVBlob = (pcmData: Int16Array, sampleRate: number = 16000): Blob => {
  const wavBuffer = createWAVBuffer(pcmData, sampleRate, 1, 16);
  return new Blob([wavBuffer], { type: "audio/wav" });
};
