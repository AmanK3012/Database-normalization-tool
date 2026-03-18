import React, { useState, useEffect } from 'react';

const LoadingOverlay = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  const messages = [
    "Normalizing your schema...",
    "Analyzing functional dependencies...",
    "Computing attribute closures...",
    "Decomposing relations linearly..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="loading-overlay">
      <div className="loading-content">
        <div className="animation-container">
          <div className="data-node node-1">R1</div>
          <div className="orbit-path"></div>
          <div className="data-node node-2">R2</div>
          <div className="orbit-path delay"></div>
          <div className="data-node node-3">R3</div>
          <div className="db-core">DB</div>
        </div>
        <h2 className="loading-text">{messages[messageIndex]}</h2>
        <div className="loading-bar-container">
          <div className="loading-bar-fill"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
