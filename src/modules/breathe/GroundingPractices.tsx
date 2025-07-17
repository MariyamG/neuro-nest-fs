import React, { useState, useEffect } from 'react';
import './GroundingPractices.css';

const GroundingPractices: React.FC = () => {
  const [currentPractice, setCurrentPractice] = useState<'desk-pressure' | 'tapping'>('desk-pressure');
  const [practiceStep, setPracticeStep] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isPracticeActive, setIsPracticeActive] = useState(false);
  const [isPracticeComplete, setIsPracticeComplete] = useState(false);

  // Desk pressure practice steps
  const deskPressureSteps = [
    {
      title: "Hand Press",
      description: "Place your palms flat on the desk and press down firmly for 5 seconds",
      instruction: "Press down with your hands",
      duration: 5
    },
    {
      title: "Forearm Press", 
      description: "Place your forearms on the desk and press down",
      instruction: "Press with your forearms",
      duration: 5
    },
    {
      title: "Shoulder Press",
      description: "Press your shoulders down while sitting straight",
      instruction: "Press shoulders down",
      duration: 5
    },
    {
      title: "Release",
      description: "Slowly release all pressure and take a deep breath",
      instruction: "Release and breathe",
      duration: 3
    }
  ];

  // Tapping practice steps
  const tappingSteps = [
    {
      title: "Head Tapping",
      description: "Gently tap the top of your head with your fingertips",
      instruction: "Tap your head gently",
      duration: 10
    },
    {
      title: "Shoulder Tapping",
      description: "Tap your shoulders with alternating hands",
      instruction: "Tap your shoulders",
      duration: 10
    },
    {
      title: "Chest Tapping",
      description: "Gently tap your chest with both hands",
      instruction: "Tap your chest",
      duration: 10
    },
    {
      title: "Arm Tapping",
      description: "Tap down your arms from shoulder to wrist",
      instruction: "Tap your arms",
      duration: 10
    }
  ];

  const currentSteps = currentPractice === "desk-pressure" ? deskPressureSteps : tappingSteps;
  const startPractice = () => {
    setIsPracticeActive(true);
    setPracticeStep(0);
    setTimer(0);
    setIsPracticeComplete(false);
  };

  const stopPractice = () => {
    setIsPracticeActive(false);
    setPracticeStep(0);
    setTimer(0);
    setIsPracticeComplete(false);
  };
  useEffect(() => {
    let interval: number | null = null;
    
    if (isPracticeActive && currentSteps && currentSteps.length > 0) {
      interval = setInterval(() => {
        setTimer(prev => {
          const newTimer = prev + 1;
          const currentStepDuration = currentSteps[practiceStep]?.duration || 0;
          
          if (newTimer >= currentStepDuration) {
            // Move to next step or finish practice
            if (practiceStep < currentSteps.length - 1) {
              setPracticeStep(prev => prev + 1);
              return 0; // Reset timer for next step
            } else {
              // Practice complete
              setIsPracticeActive(false);
              setIsPracticeComplete(true);
              setPracticeStep(0);
              return 0;
            }
          }
          
          return newTimer;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isPracticeActive, practiceStep, currentSteps]);

  return (
    <section className="grounding-section">
      <div className="grounding-card">
        <h2 className="section-title">Grounding Practices</h2>
        <p className="section-subtitle">
          Physical exercises to help you feel more present and calm
        </p>
        
        <div className="practice-selector">
          <button
            className={`practice-tab ${currentPractice === "desk-pressure" ? "active" : ""}`}
            onClick={() => {
              setCurrentPractice("desk-pressure");
              setPracticeStep(0);
              setTimer(0);
              setIsPracticeActive(false);
            }}
          >
            Desk Pressure
          </button>
          <button
            className={`practice-tab ${currentPractice === "tapping" ? "active" : ""}`}
            onClick={() => {
              setCurrentPractice("tapping");
              setPracticeStep(0);
              setTimer(0);
              setIsPracticeActive(false);
            }}
          >
            Tapping
          </button>
        </div>
        <div className="practice-container">
          {!isPracticeActive && !isPracticeComplete ? (
            <div className="practice-intro">
              <div className="practice-icon">
                {currentPractice === "desk-pressure" ? "🖐️" : "👆"}
              </div>
              <h3 className="practice-title">
                {currentPractice === "desk-pressure" ? "Desk Pressure Practice" : "Tapping Practice"}
              </h3>
              <p className="practice-description">
                {currentPractice === "desk-pressure" 
                  ? "Use gentle pressure on your desk to help ground yourself and feel more present."
                  : "Gentle tapping helps regulate your nervous system and brings you back to the present moment."
                }
              </p>
              <button 
                className="btn btn-primary btn-large"
                onClick={startPractice}
              >
                Start Practice
              </button>
            </div>
          ) : isPracticeActive && currentSteps[practiceStep] ? (
            <div className="practice-active">
              <div className="practice-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ 
                      width: `${((practiceStep * 100) + (timer / (currentSteps[practiceStep]?.duration || 1)) * 100) / currentSteps.length}%` 
                    }}
                  />
                </div>
                <div className="progress-text">
                  Step {practiceStep + 1} of {currentSteps.length}
                </div>
              </div>
              
              <div className="practice-step">
                <div className="step-timer">
                  {(currentSteps[practiceStep]?.duration || 0) - timer}s
                </div>
                <h3 className="step-title">{currentSteps[practiceStep]?.title || 'Loading...'}</h3>
                <p className="step-description">{currentSteps[practiceStep]?.description || ''}</p>
                <div className="step-instruction">
                  {currentSteps[practiceStep]?.instruction || ''}
                </div>
              </div>
              
              <button 
                className="btn btn-danger"
                onClick={stopPractice}
              >
                Stop Practice
              </button>
            </div>
          ) : isPracticeComplete ? (
            <div className="practice-complete">
              <h3>Practice Complete!</h3>
              <p>Great job! You have finished the grounding practice.</p>
              <button className="btn btn-primary" onClick={startPractice}>
                Restart Practice
              </button>
            </div>
          ) : (
            <div className="practice-loading">
              <p>Loading practice...</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default GroundingPractices;
