import React, { useRef, useState } from "react";
import "./ChatBotModal.css";
import { azureOpenAIService } from "../services/azureOpenAIService";

interface Message {
  sender: "user" | "ai";
  text: string;
}

interface ChatBotModalProps {
  open: boolean;
  onClose: () => void;
}

const ChatBotModal: React.FC<ChatBotModalProps> = ({ open, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Hi! I'm here to help you relax and find calm. Would you like to talk about what's on your mind or get some calming suggestions?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { sender: "user" as const, text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const aiText = await azureOpenAIService.generateCompletion(input);
      setMessages((prev) => [...prev, { sender: "ai", text: aiText }]);
    } catch (e) {
      setMessages((prev) => [...prev, { sender: "ai", text: "Sorry, I couldn't process that. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !loading) {
      handleSend();
    }
  };

  // Placeholder for voice input
  const handleVoice = () => {
    alert("Voice input coming soon!");
  };

  return (
    <div className="chatbot-modal-backdrop">
      <div className="chatbot-modal">
        <div className="chatbot-modal-header">
          <span className="chatbot-modal-title">AI Support Chat</span>
          <button className="chatbot-modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="chatbot-modal-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chatbot-msg chatbot-msg-${msg.sender}`}>
              {msg.text}
            </div>
          ))}
          {loading && <div className="chatbot-msg chatbot-msg-ai">...</div>}
        </div>
        <div className="chatbot-modal-input-row">
          <button className="chatbot-mic-btn" onClick={handleVoice} aria-label="Record voice">
            <span role="img" aria-label="microphone" style={{ fontSize: 22 }}>🎤</span>
          </button>
          <input
            ref={inputRef}
            className="chatbot-modal-input"
            type="text"
            placeholder="Type your message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
            disabled={loading}
          />
          <button className="chatbot-send-btn" onClick={handleSend} disabled={loading || !input.trim()}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBotModal; 