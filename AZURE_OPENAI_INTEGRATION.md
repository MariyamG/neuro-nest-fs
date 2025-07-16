# Azure OpenAI Integration for Mood Analysis

This implementation integrates Azure OpenAI to analyze user text from the mood check-in textarea, following the [Microsoft Azure AI Foundry OpenAI documentation](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/chatgpt-quickstart?tabs=api-key%2Ctypescript-keyless%2Cpython-new%2Ccommand-line&pivots=programming-language-javascript).

## Features

- **Real-time Mood Detection**: Automatically detects user mood as they type
- **Comprehensive Analysis**: Provides insights, recommendations, and emotional keywords
- **Azure OpenAI Integration**: Uses Azure's ChatGPT models for analysis
- **Fallback Support**: Automatically falls back to mock mode if Azure is not configured
- **TypeScript Support**: Fully typed for better development experience

## Setup Instructions

### 1. Install Dependencies

The OpenAI SDK is already installed in the project:

```bash
npm install openai
```

### 2. Azure OpenAI Resource Setup

1. **Create Azure OpenAI Resource**:

   - Go to the [Azure Portal](https://portal.azure.com/)
   - Create a new Azure OpenAI resource
   - Choose your subscription, resource group, and region

2. **Deploy a Model**:

   - In your Azure OpenAI resource, go to "Deployments"
   - Create a new deployment
   - Choose a model (e.g., `gpt-35-turbo` or `gpt-4`)
   - Give it a deployment name (e.g., `mood-analysis`)

3. **Get Your Credentials**:
   - Go to "Keys and Endpoint" in your Azure OpenAI resource
   - Copy the endpoint URL and one of the API keys

### 3. Environment Configuration

1. **Copy the example environment file**:

   ```bash
   cp .env.example .env
   ```

2. **Fill in your Azure OpenAI credentials** in `.env`:
   ```env
   VITE_AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com/
   VITE_AZURE_OPENAI_KEY=your-api-key-here
   VITE_AZURE_OPENAI_DEPLOYMENT=your-deployment-name
   VITE_AZURE_OPENAI_API_VERSION=2024-02-01
   ```

### 4. Restart the Development Server

After setting up the environment variables:

```bash
npm run dev
```

## How It Works

### Architecture

1. **AzureOpenAIService** (`src/services/azureOpenAIService.ts`):

   - Handles Azure OpenAI client initialization
   - Provides mood analysis and quick detection methods
   - Automatically falls back to mock mode if not configured

2. **useMoodAnalysis Hook** (`src/hooks/useMoodAnalysis.ts`):

   - React hook that wraps the Azure OpenAI service
   - Manages loading states and error handling
   - Provides easy integration with React components

3. **Mood Check-in Integration** (`src/modules/moodCheckIn/index.tsx`):
   - Uses the hook for real-time analysis
   - Shows loading states and results
   - Handles user interactions

### Features in Action

#### 1. Real-time Mood Detection

- As users type in the textarea (after 20+ characters)
- Automatically suggests mood with confidence level
- Non-intrusive notifications

#### 2. Full Analysis

- Click "Analyze with AI" button
- Comprehensive insights and recommendations
- Emotional keywords and sentiment analysis

#### 3. Automatic Fallback

- If Azure is not configured, uses mock analysis
- Seamless development experience
- No errors or broken functionality

### API Integration Details

The service follows Azure OpenAI best practices:

```typescript
// Azure OpenAI client configuration
const client = new OpenAI({
  apiKey: apiKey,
  baseURL: `${endpoint}/openai/deployments/${deploymentName}`,
  defaultQuery: { "api-version": apiVersion },
  defaultHeaders: {
    "api-key": apiKey,
  },
  dangerouslyAllowBrowser: true, // Required for browser usage
});

// Chat completion call
const response = await client.chat.completions.create({
  model: deploymentName, // Use deployment name as model for Azure
  messages: [
    {
      role: "system",
      content: "You are an expert emotional intelligence AI assistant...",
    },
    {
      role: "user",
      content: prompt,
    },
  ],
  max_tokens: 1000,
  temperature: 0.7,
  top_p: 0.95,
});
```

### Response Format

The AI returns structured JSON responses:

```typescript
interface MoodAnalysisResult {
  detectedMood: MoodOption | null;
  confidence: number;
  insights: string;
  recommendations: string[];
  emotionalKeywords: string[];
  sentiment: "positive" | "negative" | "neutral";
}
```

## Testing

### Mock Mode Testing

1. Don't set environment variables
2. The system automatically uses mock mode
3. Test all functionality without Azure costs

### Azure Mode Testing

1. Set up environment variables
2. Test with real Azure OpenAI
3. Monitor usage in Azure portal

### Browser Console

Check the browser console for helpful logs:

- Configuration status
- Analysis modes (Azure vs Mock)
- Error messages and debugging info

## Security Considerations

1. **Environment Variables**: Never commit API keys to version control
2. **Browser Safety**: Uses `dangerouslyAllowBrowser: true` - consider proxy for production
3. **API Limits**: Monitor usage to avoid unexpected costs
4. **Error Handling**: Graceful fallbacks ensure app stability

## Customization

### Prompts

Modify prompts in `azureOpenAIService.ts`:

```typescript
private createMoodAnalysisPrompt(text: string, availableMoods: MoodOption[]): string {
  // Customize your analysis prompt here
}
```

### Mood Detection Sensitivity

Adjust detection thresholds in the component:

```typescript
if (detection.mood && detection.confidence > 0.6) {
  // Adjust confidence threshold as needed
}
```

### Analysis Parameters

Modify OpenAI parameters:

```typescript
{
  max_tokens: 1000,     // Response length
  temperature: 0.7,     // Creativity (0-1)
  top_p: 0.95          // Nucleus sampling
}
```

## Troubleshooting

### Common Issues

1. **"Using mock mode" in console**:

   - Check environment variables are set correctly
   - Ensure `.env` file exists and variables start with `VITE_`
   - Restart development server after changes

2. **API Errors**:

   - Verify Azure OpenAI resource is active
   - Check deployment name matches your Azure deployment
   - Ensure API key is valid and not expired

3. **Network Issues**:
   - Check Azure resource region
   - Verify firewall/CORS settings
   - Test endpoint accessibility

### Production Deployment

For production, consider:

1. **Proxy Server**: Route requests through your backend
2. **Rate Limiting**: Implement client-side rate limiting
3. **Caching**: Cache similar requests to reduce costs
4. **Monitoring**: Set up alerts for unusual usage

## Cost Management

- Monitor usage in Azure portal
- Set spending limits if needed
- Use mock mode for development to avoid costs
- Consider caching for repeated similar requests

---

The integration is now complete and ready to use! The system will automatically detect your configuration and use either Azure OpenAI or mock mode accordingly.
