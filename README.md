# NeuroNest - Mood Check-in App

A React-based mood tracking application with voice recording and AI-powered insights, featuring Azure Speech-to-Text integration.

The PPT Link: 

https://avanade-my.sharepoint.com/:p:/r/personal/shijing_liu_avanade_com/Documents/Microsoft%20Teams%20Chat%20Files/AI%202025-1.pptx?d=wcb8a345023084ccbaeb8292e5356e86e&csf=1&web=1&e=iTbbVD

here is the recording link:
https://avanade-my.sharepoint.com/:v:/r/personal/shijing_liu_avanade_com/Documents/AI%20Brenda%20Team%20Hackathon.mp4?csf=1&web=1&e=67Pck4&nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJTdHJlYW1XZWJBcHAiLCJyZWZlcnJhbFZpZXciOiJTaGFyZURpYWxvZy1MaW5rIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXcifX0%3D



## Features

- **Daily Mood Check-in**: Select from 9 different mood options with visual feedback
- **Voice Recording**: Record your thoughts and feelings with audio
- **Azure Speech-to-Text**: Convert voice recordings to text using Azure Cognitive Services
- **AI Analysis**: Get insights and suggestions based on your mood and thoughts
- **Modern UI**: Built with Ant Design for a beautiful, responsive interface
- **Persistent Audio**: Review and replay recordings multiple times
- **Real-time Timer**: 60-second recording limit with visual feedback

## Azure Speech Service Setup

This app integrates with Azure Speech Service for accurate speech-to-text conversion. Follow these steps to set it up:

### 1. Create Azure Speech Resource

1. Go to the [Azure Portal](https://portal.azure.com)
2. Create a new **Azure AI Services** or **Speech Services** resource
3. Choose a subscription, resource group, and region
4. Select a pricing tier (Free tier available for testing)
5. Once deployed, go to your resource and find the **Keys and Endpoint** section

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your Azure Speech Service credentials:

   ```bash
   VITE_AZURE_SPEECH_KEY=your_actual_azure_speech_key_here
   VITE_AZURE_SPEECH_REGION=your_azure_region_here
   ```

   **Example:**

   ```bash
   VITE_AZURE_SPEECH_KEY=abc123def456ghi789jkl012mno345pq
   VITE_AZURE_SPEECH_REGION=eastus
   ```

### 3. Supported Regions

Common Azure Speech Service regions include:

- `eastus` - East US
- `westus2` - West US 2
- `westeurope` - West Europe
- `eastasia` - East Asia
- `southeastasia` - Southeast Asia

### 4. Language Support

The app defaults to English (en-US), but you can modify the language in the hook configuration. Supported languages include:

- `en-US` - English (United States)
- `en-GB` - English (United Kingdom)
- `es-ES` - Spanish (Spain)
- `fr-FR` - French (France)
- `de-DE` - German (Germany)
- And many more...

## Installation & Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd neuro-nest-fs
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables** (see Azure Speech Service Setup above)

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## Usage

### Recording Voice Notes

1. **Select a mood** from the available options
2. **Click the voice button** to start recording (up to 60 seconds)
3. **Speak your thoughts** clearly into the microphone
4. **Click the voice button again** to stop recording
5. **Review your recording** using the play/pause controls
6. **Process the recording** to convert speech to text using Azure Speech Service

### Processing Options

- **With Azure Speech Service**: Accurate, real-time speech-to-text conversion
- **Without Azure**: Falls back to simulated text for development/testing

### Reviewing Audio

- **Play/Pause**: Listen to your recording multiple times
- **Delete & Re-record**: Start over if you're not satisfied
- **Process Recording**: Convert speech to text and add to your thoughts

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Library**: Ant Design
- **Speech Service**: Azure Cognitive Services Speech SDK
- **Audio Processing**: Web MediaRecorder API
- **State Management**: React Hooks
- **Styling**: CSS with glassmorphism effects

## Troubleshooting

### Azure Speech Service Issues

1. **Authentication Error**: Verify your `VITE_AZURE_SPEECH_KEY` and `VITE_AZURE_SPEECH_REGION` are correct
2. **No Speech Detected**: Ensure your microphone is working and you're speaking clearly
3. **Network Error**: Check your internet connection and Azure service status

### Audio Recording Issues

1. **Microphone Permission**: Grant microphone access when prompted by the browser
2. **Audio Format**: The app supports WebM, MP4, and WAV formats depending on browser
3. **Playback Error**: Try refreshing the page if audio playback fails

### Environment Variables

- Ensure `.env.local` is in the project root directory
- Restart the development server after changing environment variables
- Check that variable names start with `VITE_` prefix

## Development

### Project Structure

```
src/
├── components/           # Reusable UI components
├── hooks/               # Custom React hooks
│   └── useAzureSpeech.ts # Azure Speech Service integration
├── modules/             # Feature modules
│   ├── moodCheckIn/     # Mood check-in component
│   └── dashboard/       # Analytics dashboard
└── assets/              # Static assets
```

### Adding New Features

1. Create new hooks in `src/hooks/`
2. Add components in `src/components/`
3. Update modules in `src/modules/`
4. Add types in TypeScript files

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

---

## Original Vite Template Info

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
