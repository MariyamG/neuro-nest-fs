import { useState, useCallback } from "react";
import { message } from "antd";
import { azureOpenAIService, type MoodAnalysisResult } from "../services/azureOpenAIService";
import type { MoodOption } from "./useMoodEntries";

export interface MoodAnalysisState {
  isAnalyzing: boolean;
  result: MoodAnalysisResult | null;
  error: string | null;
}

export const useMoodAnalysis = () => {
  const [state, setState] = useState<MoodAnalysisState>({
    isAnalyzing: false,
    result: null,
    error: null,
  });

  // Analyze text with full analysis
  const analyzeText = useCallback(
    async (text: string, availableMoods: MoodOption[]): Promise<MoodAnalysisResult> => {
      setState((prev) => ({ ...prev, isAnalyzing: true, error: null }));

      try {
        const result = await azureOpenAIService.analyzeMoodFromText(text, availableMoods);

        setState((prev) => ({
          ...prev,
          isAnalyzing: false,
          result,
          error: null,
        }));

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Analysis failed";
        setState((prev) => ({
          ...prev,
          isAnalyzing: false,
          error: errorMessage,
        }));

        message.error(errorMessage);
        throw error;
      }
    },
    []
  );

  // Reset analysis state
  const resetAnalysis = useCallback(() => {
    setState({
      isAnalyzing: false,
      result: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    analyzeText,
    resetAnalysis,
  };
};
