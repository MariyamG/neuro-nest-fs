import { OpenAI } from "openai";
import type { MoodOption } from "../hooks/useMoodEntries";

export interface MoodAnalysisResult {
  detectedMood: MoodOption | null;
  confidence: number;
  insights: string;
  recommendations: string[];
  emotionalKeywords: string[];
  sentiment: "positive" | "negative" | "neutral";
}

export interface AzureOpenAIConfig {
  endpoint: string;
  apiKey: string;
  deploymentName: string;
  apiVersion?: string;
}

class AzureOpenAIService {
  private client: OpenAI | null = null;
  private config: AzureOpenAIConfig | null = null;

  constructor() {
    try {
      this.initializeClient();
    } catch (error) {
      console.warn("Azure OpenAI service initialization failed:", error);
      // Don't throw error, allow fallback to work
    }
  }

  private initializeClient() {
    // Get configuration from environment variables
    const endpoint = import.meta.env.VITE_AZURE_OPENAI_ENDPOINT;
    const apiKey = import.meta.env.VITE_AZURE_OPENAI_KEY;
    const deploymentName = import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT;
    const apiVersion = import.meta.env.VITE_AZURE_OPENAI_API_VERSION || "2024-02-01";

    if (!endpoint || !apiKey || !deploymentName) {
      console.warn(
        "Azure OpenAI configuration missing. Please set VITE_AZURE_OPENAI_ENDPOINT, VITE_AZURE_OPENAI_KEY, and VITE_AZURE_OPENAI_DEPLOYMENT environment variables."
      );
      return; // Don't throw error, allow fallback to work
    }

    this.config = {
      endpoint,
      apiKey,
      deploymentName,
      apiVersion,
    };

    try {
      // Initialize Azure OpenAI client
      this.client = new OpenAI({
        apiKey: apiKey,
        baseURL: `${endpoint}/openai/deployments/${deploymentName}`,
        defaultQuery: { "api-version": apiVersion },
        defaultHeaders: {
          "api-key": apiKey,
        },
        dangerouslyAllowBrowser: true, // Required for browser usage
      });

      console.log("Azure OpenAI client initialized successfully");
    } catch (error) {
      console.error("Failed to initialize Azure OpenAI client:", error);
      this.client = null;
      this.config = null;
    }
  }

  public isConfigured(): boolean {
    return this.client !== null && this.config !== null;
  }

  public async analyzeMoodFromText(
    text: string,
    availableMoods: MoodOption[]
  ): Promise<MoodAnalysisResult> {
    if (!this.isConfigured()) {
      throw new Error("Azure OpenAI is not configured. Please check your environment variables.");
    }

    try {
      const prompt = this.createMoodAnalysisPrompt(text, availableMoods);

      const response = await this.client!.chat.completions.create({
        model: this.config!.deploymentName,
        messages: [
          {
            role: "system",
            content:
              "You are an expert emotional intelligence AI assistant specializing in mood analysis and mental health support. Analyze text and provide empathetic, supportive insights.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_completion_tokens: 1000,
        stream: false,
      });

      const aiResponse = response.choices[0]?.message?.content;

      if (!aiResponse) {
        throw new Error("No response from Azure OpenAI");
      }

      // Parse the JSON response
      let parsedResponse;
      try {
        parsedResponse = JSON.parse(aiResponse);
        console.log("Parsed Azure OpenAI response:", parsedResponse);
      } catch (parseError) {
        console.error("Failed to parse Azure OpenAI response as JSON:", parseError);
        // Fallback: create a basic response from the raw text
        parsedResponse = {
          detectedMood: null,
          confidence: 0.7,
          insights: aiResponse,
          recommendations: [
            "Take time to reflect on your feelings",
            "Consider self-care activities",
          ],
          emotionalKeywords: [],
          sentiment: "neutral",
        };
      }

      // Map the detected mood to the available moods
      const detectedMood = availableMoods.find(
        (mood) => mood.label.toLowerCase() === parsedResponse.detectedMood?.toLowerCase()
      );

      return {
        detectedMood: detectedMood || null,
        confidence: parsedResponse.confidence || 0.8,
        insights: parsedResponse.insights || "Analysis completed successfully.",
        recommendations: parsedResponse.recommendations || [],
        emotionalKeywords: parsedResponse.emotionalKeywords || [],
        sentiment: parsedResponse.sentiment || "neutral",
      };
    } catch (error) {
      console.error("Azure OpenAI analysis failed:", error);
      throw new Error(
        `Mood analysis failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  private createMoodAnalysisPrompt(text: string, availableMoods: MoodOption[]): string {
    const moodDescriptions = availableMoods
      .map((mood) => `${mood.label} (${mood.value}/10): ${mood.description}`)
      .join("\n");

    return `Analyze this emotional text and provide comprehensive insights:

TEXT: "${text}"

AVAILABLE MOODS:
${moodDescriptions}

Respond with this exact JSON format:
{
  "detectedMood": "mood_label_from_available_options",
  "confidence": 0.85,
  "insights": "Detailed emotional analysis and empathetic response...",
  "recommendations": [
    "Specific actionable advice 1",
    "Specific actionable advice 2", 
    "Specific actionable advice 3"
  ],
  "emotionalKeywords": ["keyword1", "keyword2", "keyword3"],
  "sentiment": "positive"
}

Be empathetic, supportive, and provide evidence-based insights. Focus on emotional support and practical self-care recommendations.`;
  }

  public async generateCompletion(prompt: string): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error("Azure OpenAI is not configured. Please check your environment variables.");
    }

    try {
      const response = await this.client!.chat.completions.create({
        model: this.config!.deploymentName,
        messages: [
          {
            role: "system",
            content:
              "You are an AI assistant that helps users analyze and break down tasks into manageable sub-tasks with realistic time estimates.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_completion_tokens: 2000,
        stream: false,
      });

      const aiResponse = response.choices[0]?.message?.content;

      if (!aiResponse) {
        throw new Error("No response from Azure OpenAI");
      }

      return aiResponse;
    } catch (error) {
      console.error("Azure OpenAI completion error:", error);
      throw new Error(
        `Failed to generate completion: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  public async createImage(prompt: string): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error("Azure OpenAI is not configured. Please check your environment variables.");
    }
    try {
      // Use OpenAI's images.generate endpoint (DALL-E)
      const response = await this.client!.images.generate({
        prompt,
        n: 1,
        size: "512x512",
        response_format: "url",
      });
      const url = response.data[0]?.url;
      if (!url) throw new Error("No image URL returned from OpenAI");
      return url;
    } catch (error) {
      console.error("Azure OpenAI DALL-E image generation error:", error);
      throw new Error(
        `Failed to generate image: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }
}

// Export a singleton instance
export const azureOpenAIService = new AzureOpenAIService();
