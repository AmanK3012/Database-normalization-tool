import React from 'react';

const ActionButtons = ({ onParse, onKeys, onNormalize, onReset, loading, disabled }) => {
  return (
    <div className="button-group">
        <button 
            type="button" 
            onClick={onParse} 
            className="btn btn-primary"
            disabled={loading || disabled}
        >
            {loading ? 'Processing...' : 'Parse Input'}
        </button>
        <button 
            type="button" 
            onClick={onKeys} 
            className="btn btn-secondary"
            disabled={loading || disabled}
        >
            Find Candidate Keys
        </button>
        <button 
            type="button" 
            onClick={onNormalize} 
            className="btn btn-accent"
            disabled={loading || disabled}
        >
            Normalize
        </button>
        <button 
            type="button" 
            onClick={onReset} 
            className="btn btn-outline"
        >
            Reset
        </button>
    </div>
  );
};

export default ActionButtons;
