import React from "react";
import "./QuickCalmActions.css";

interface QuickCalmActionsProps {
  onBreathe: () => void;
  onGround: () => void;
  onSounds: () => void;
  onHug: () => void;
}

const actions = [
  {
    key: "breathe",
    icon: "🫁",
    title: "Breathe with Me",
    subtitle: "Let's take some calming breaths together",
  },
  {
    key: "ground",
    icon: "🦶",
    title: "Ground Yourself",
    subtitle: "Find your feet and feel the earth",
  },
  {
    key: "sounds",
    icon: "🎵",
    title: "Soothing Sounds",
    subtitle: "Listen to gentle nature sounds",
  },
  {
    key: "hug",
    icon: "🤗",
    title: "Self Hug",
    subtitle: "Give yourself a warm, comforting hug",
  },
];

const QuickCalmActions: React.FC<QuickCalmActionsProps> = ({ onBreathe, onGround, onSounds, onHug }) => {
  const handlers: Record<string, () => void> = {
    breathe: onBreathe,
    ground: onGround,
    sounds: onSounds,
    hug: onHug,
  };
  return (
    <div className="quick-calm-actions">
      {actions.map((action) => (
        <div
          key={action.key}
          className={`calm-action-card calm-action-${action.key}`}
          onClick={handlers[action.key]}
          tabIndex={0}
          role="button"
        >
          <div className="calm-action-icon">{action.icon}</div>
          <div className="calm-action-title">{action.title}</div>
          <div className="calm-action-subtitle">{action.subtitle}</div>
        </div>
      ))}
    </div>
  );
};

export default QuickCalmActions; 