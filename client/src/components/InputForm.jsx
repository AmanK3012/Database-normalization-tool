import React from 'react';
import ActionButtons from './ActionButtons';

const InputForm = ({ schema, setSchema, fds, setFds, onParse, onKeys, onNormalize, onReset, loading }) => {
  return (
    <div className="glass-card">
      <h2>Schema Definition</h2>
      <div className="form-group">
        <label htmlFor="schema">Relation Attributes</label>
        <input 
          type="text" 
          id="schema" 
          value={schema}
          onChange={(e) => setSchema(e.target.value)}
          placeholder="e.g., R(A, B, C, D, E) or simply A, B, C, D, E" 
        />
        <small className="helper-text">Single letters (A, B) or words (StudentID, CourseID) comma separated.</small>
      </div>

      <div className="form-group">
        <label htmlFor="fds">Functional Dependencies</label>
        <textarea 
          id="fds" 
          rows="6" 
          value={fds}
          onChange={(e) => setFds(e.target.value)}
          placeholder="A -> BC&#10;AB -> D&#10;C -> E" 
        ></textarea>
        <small className="helper-text">One FD per line. Use '-&gt;' between determinant and dependent.</small>
      </div>

      <ActionButtons 
        onParse={onParse} 
        onKeys={onKeys} 
        onNormalize={onNormalize} 
        onReset={onReset} 
        loading={loading} 
        disabled={!schema || !fds}
      />
    </div>
  );
};

export default InputForm;
