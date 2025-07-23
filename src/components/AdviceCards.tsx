import React from "react";
import "./AdviceCards.css";

const adviceList = [
  { icon: "✨", text: "Take a warm bubble bath" },
  { icon: "🎨", text: "Draw or color something" },
  { icon: "📖", text: "Read a favorite book" },
  { icon: "🍵", text: "Make a cup of tea" },
  { icon: "🐾", text: "Pet your pet (or a stuffed animal)" },
  { icon: "🪴", text: "Water your plants" },
  { icon: "📝", text: "Write down your feelings" },
  { icon: "🎵", text: "Listen to your favorite music" },
];

const AdviceCards: React.FC = () => (
  <div className="advice-section">
    <div className="advice-section-title">More Ways to Feel Better</div>
    <div className="advice-cards-grid">
      {adviceList.map((advice, idx) => (
        <div className="advice-card" key={idx} tabIndex={0}>
          <span className="advice-icon">{advice.icon}</span>
          <span className="advice-text">{advice.text}</span>
        </div>
      ))}
    </div>
  </div>
);

export default AdviceCards; 