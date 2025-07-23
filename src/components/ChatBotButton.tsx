import React, { useState } from "react";
import "./ChatBotButton.css";
import ChatBotModal from "./ChatBotModal";

const ChatBotButton: React.FC = () => {
  const [hovered, setHovered] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <div className="chatbot-btn-container"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <button className="chatbot-btn" aria-label="Chat with AI" onClick={() => setModalOpen(true)}>
          <span role="img" aria-label="chat bubble" style={{ fontSize: 36 }}>
            💬
          </span>
        </button>
        {hovered && (
          <div className="chatbot-tooltip">
            Chat with AI for emotion support
          </div>
        )}
      </div>
      <ChatBotModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
};

export default ChatBotButton; 