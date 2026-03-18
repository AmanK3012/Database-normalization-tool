import React, { useState, useEffect } from 'react';

const WelcomeIntro = ({ onComplete }) => {
  const [phase, setPhase] = useState(0); // 0: chaotic, 1: organizing, 2: snapping to grid, 3: titles, 4: fading out

  const blocks = [
    { id: 1, text: 'StudentID', type: 'pk' },
    { id: 2, text: 'CourseID', type: 'pk' },
    { id: 3, text: 'Semester', type: 'pk' },
    { id: 4, text: 'InstructorID', type: 'fk' },
    { id: 5, text: 'Grade', type: 'attr' },
    { id: 6, text: 'StudentName', type: 'attr' },
    { id: 7, text: 'CourseName', type: 'attr' },
    { id: 8, text: 'Department', type: 'attr' }
  ];

  // Random initial positions off-center
  const getInitialPosition = (index) => {
    const angle = (index / blocks.length) * Math.PI * 2;
    const radius = 150 + Math.random() * 100;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rot: (Math.random() - 0.5) * 60 // Random rotation
    };
  };

  useEffect(() => {
    // Sequence the phases
    const timeouts = [];
    
    // Phase 1: Blocks start moving
    timeouts.push(setTimeout(() => setPhase(1), 500));
    
    // Phase 2: Blocks snap into grid structure
    timeouts.push(setTimeout(() => setPhase(2), 1500));
    
    // Phase 3: Titles appear
    timeouts.push(setTimeout(() => setPhase(3), 2200));
    
    // Phase 4: Fade out whole overlay
    timeouts.push(setTimeout(() => setPhase(4), 4000));
    
    // Complete
    timeouts.push(setTimeout(() => {
        if (onComplete) onComplete();
    }, 4500));

    return () => timeouts.forEach(clearTimeout);
  }, [onComplete]);

  const introMessages = [
    "Analyzing relational structure...",
    "Preparing normalization engine...",
    "Optimizing schema design...",
    "Done"
  ];
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (phase < 3) {
      const interval = setInterval(() => {
        setMsgIdx(prev => (prev + 1) % 3);
      }, 700);
      return () => clearInterval(interval);
    } else {
        setMsgIdx(3); // "Done"
    }
  }, [phase]);

  return (
    <div className={`welcome-intro-overlay ${phase === 4 ? 'fade-out' : ''}`}>
      <div className="welcome-content">
        <div className="blocks-container">
          {blocks.map((block, i) => {
            const initial = getInitialPosition(i);
            
            // Phase styling logic
            let transform = `translate(${initial.x}px, ${initial.y}px) rotate(${initial.rot}deg)`;
            let opacity = 0;
            
            if (phase >= 0) {
              opacity = 1; // fade them in quickly on mount
            }
            if (phase >= 1) {
              // move closer but still chaotic
              transform = `translate(${initial.x * 0.4}px, ${initial.y * 0.4}px) rotate(${initial.rot * 0.5}deg)`;
            }
            // In phase 2, the CSS grid takes over and we drop absolute positioning overrides
            // via a class change, but for smooth translation, we zero out the inline transform.
            if (phase >= 2) {
               transform = `translate(0px, 0px) rotate(0deg)`;
            }

            return (
              <div 
                key={block.id} 
                className={`attr-block ${block.type} phase-${phase}`}
                style={{ 
                  transform, 
                  opacity,
                  transition: `transform ${phase === 2 ? '0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' : '1s ease-in-out'}, opacity 0.5s ease-in-out` 
                }}
              >
                {block.text}
              </div>
            );
          })}
        </div>

        <div className={`welcome-text-container ${phase >= 3 ? 'show' : ''}`}>
          <h1 className="welcome-title">DBMS Schema Normalization Tool</h1>
          <p className="welcome-subtitle">Analyze dependencies and transform schemas into normalized relations.</p>
        </div>

        <div className={`welcome-status-text ${phase >= 3 ? 'hide' : ''}`}>
            {introMessages[msgIdx]}
        </div>
      </div>
    </div>
  );
};

export default WelcomeIntro;
