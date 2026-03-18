import React from 'react';

const ExampleCard = ({ onSelectExample }) => {
  return (
    <div className="glass-card example-card">
      <h3>Quick Examples</h3>
      <p className="example-desc">Click an example to load it into the fields.</p>
      
      <div 
        className="example-box clickable"
        onClick={() => onSelectExample('R(A,B,C,D,E)', 'A -> BC\nCD -> E\nB -> D\nE -> A')}
      >
        <div className="example-header">Example 1 (Basic)</div>
        <div className="example-content">
          <strong>Attributes:</strong> R(A,B,C,D,E)<br />
          <strong>FDs:</strong><br />
          A -{">"} BC<br />
          CD -{">"} E<br />
          B -{">"} D<br />
          E -{">"} A
        </div>
      </div>
      
      <div 
        className="example-box clickable"
        onClick={() => onSelectExample('StudentID, CourseID, Grade, Professor', 'StudentID, CourseID -> Grade\nCourseID -> Professor')}
      >
        <div className="example-header">Example 2 (Practical)</div>
        <div className="example-content">
          <strong>Attributes:</strong> StudentID, CourseID, Grade, Professor<br />
          <strong>FDs:</strong><br />
          StudentID, CourseID -{">"} Grade<br />
          CourseID -{">"} Professor
        </div>
      </div>
    </div>
  );
};

export default ExampleCard;
