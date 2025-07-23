import React, { useState } from "react";
import "./EmergencyButton.css";
import EmergencySupportModal from "./EmergencySupportModal";

interface EmergencyButtonProps {
  setActiveTab: (tab: string) => void;
}

const EmergencyButton: React.FC<EmergencyButtonProps> = ({ setActiveTab }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <>
      <div
        className="emergency-btn-container"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <button
          className="emergency-btn"
          onClick={() => setModalOpen(true)}
          aria-label="Emergency"
        >
          <span role="img" aria-label="emergency siren" style={{ fontSize: 40 }}>
            🚨
          </span>
        </button>
        {hovered && (
          <div className="emergency-tooltip">
            Fix my anxiety
          </div>
        )}
      </div>
      <EmergencySupportModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onContinue={() => {
          setModalOpen(false);
          setActiveTab("emergency");
        }}
      />
    </>
  );
};

export default EmergencyButton; 