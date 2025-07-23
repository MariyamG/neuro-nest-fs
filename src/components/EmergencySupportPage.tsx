import React from "react";
import QuickCalmActions from "./QuickCalmActions";
import AdviceCards from "./AdviceCards";
import "./EmergencySupportPage.css";

interface EmergencySupportPageProps {
  onBreathe: () => void;
  onSounds: () => void;
}

const EmergencySupportPage: React.FC<EmergencySupportPageProps> = ({ onBreathe, onSounds }) => {
  return (
    <div className="emergency-support-page">
      <div className="emergency-header">
        <h1 className="emergency-title">You're Safe Here</h1>
        <div className="emergency-subheader">
          Let's help you feel better together
        </div>
      </div>
      <div className="emergency-section-label">Quick Calm Actions</div>
      <QuickCalmActions
        onBreathe={onBreathe}
        onGround={() => {}}
        onSounds={onSounds}
        onHug={() => {}}
      />
      <AdviceCards />
    </div>
  );
};

export default EmergencySupportPage; 