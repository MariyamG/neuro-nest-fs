import React from "react";
import "./EmergencySupportModal.css";

interface EmergencySupportModalProps {
  open: boolean;
  onCancel: () => void;
  onContinue: () => void;
}

const EmergencySupportModal: React.FC<EmergencySupportModalProps> = ({ open, onCancel, onContinue }) => {
  if (!open) return null;
  return (
    <div className="emergency-modal-backdrop">
      <div className="emergency-modal">
        <h2 className="emergency-modal-title">Emergency Support</h2>
        <p className="emergency-modal-message">
          Just checking in: Would you like to<br />
          visit the Emergency/Anxiety support<br />
          page for calming help?
        </p>
        <div className="emergency-modal-actions">
          <button className="emergency-modal-cancel" onClick={onCancel}>Cancel</button>
          <button className="emergency-modal-continue" onClick={onContinue}>Continue</button>
        </div>
      </div>
    </div>
  );
};

export default EmergencySupportModal; 