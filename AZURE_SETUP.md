# Azure Speech Service Setup Guide

## Quick Start

1. **Create Azure Account** (if you don't have one)

   - Go to [Azure Portal](https://portal.azure.com)
   - Sign up for free (includes $200 credit)

2. **Create Speech Resource**

   - Click "Create a resource"
   - Search for "Speech Services" or "Azure AI Services"
   - Click "Create"
   - Fill in the details:
     - **Subscription**: Your Azure subscription
     - **Resource Group**: Create new or use existing
     - **Region**: Choose closest to you (e.g., East US, West Europe)
     - **Name**: Give it a unique name
     - **Pricing Tier**: F0 (Free) for testing, S0 (Standard) for production

3. **Get Your Credentials**

   - After deployment, go to your Speech resource
   - Click "Keys and Endpoint" in the left menu
   - Copy **Key 1** and **Location/Region**

4. **Add to Your App**

   - Copy `.env.example` to `.env.local`
   - Add your credentials:
     ```
     VITE_AZURE_SPEECH_KEY=your_key_here
     VITE_AZURE_SPEECH_REGION=your_region_here
     ```

5. **Test It**
   - Restart your dev server: `npm run dev`
   - Record audio in the app
   - Click "Process Recording"
   - Your speech should be converted to text!

## Pricing (as of 2025)

- **Free Tier (F0)**: 5 hours of audio per month
- **Standard Tier (S0)**: $1 per hour of audio

## Supported Languages

The app is configured for English (en-US) by default, but Azure Speech supports 100+ languages including:

- English: en-US, en-GB, en-AU, en-CA
- Spanish: es-ES, es-MX, es-AR
- French: fr-FR, fr-CA
- German: de-DE
- Japanese: ja-JP
- Chinese: zh-CN, zh-TW
- And many more...

## Troubleshooting

### Common Issues

1. **"Authentication failed"**

   - Check your VITE_AZURE_SPEECH_KEY is correct
   - Ensure you copied the full key without extra spaces

2. **"No speech could be recognized"**

   - Speak clearly and loudly
   - Check your microphone is working
   - Try recording in a quiet environment

3. **"Failed to load"**
   - Check your VITE_AZURE_SPEECH_REGION matches your resource
   - Verify your internet connection

### Testing Your Setup

You can test your Azure Speech Service directly using curl:

```bash
# Replace YOUR_KEY and YOUR_REGION with your actual values
curl -X POST \
  "https://YOUR_REGION.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US" \
  -H "Ocp-Apim-Subscription-Key: YOUR_KEY" \
  -H "Content-Type: audio/wav" \
  --data-binary @your_audio_file.wav
```

## Security Notes

- Never commit your `.env.local` file to git
- Regenerate keys if they're accidentally exposed
- Use Azure Key Vault for production applications
- Consider using managed identities in Azure deployments

## Need Help?

- [Azure Speech Service Documentation](https://docs.microsoft.com/en-us/azure/cognitive-services/speech-service/)
- [Azure Support](https://azure.microsoft.com/support/)
- Check the app's debug section for configuration status
