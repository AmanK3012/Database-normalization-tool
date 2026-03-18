import React from 'react';

const ResultSection = ({ results }) => {
  if (!results || !results.data) return null;

  const { type, data } = results;

  return (
    <section className="results-section">
      <div className="glass-card full-width">
        <h2 className="results-title">Analysis Results</h2>
        
        <div className="results-grid">
          {/* Parsed Attributes & FDs (shown in all valid results) */}
          {data.attributes && (
            <div className="result-block">
              <h3>Parsed Schema Attributes</h3>
              <div className="code-box">
                {'{ ' + data.attributes.join(', ') + ' }'}
              </div>
            </div>
          )}

          {data.displayFDs && (
            <div className="result-block">
              <h3>Parsed Functional Dependencies</h3>
              <div className="code-box">
                {data.displayFDs.length > 0 ? (
                  data.displayFDs.map((fd, i) => <div key={i}>{fd}</div>)
                ) : (
                  <div className="text-muted">No functional dependencies provided.</div>
                )}
              </div>
            </div>
          )}

          {/* Keys Info (shown in keys and normalize) */}
          {data.candidateKeys && (
            <div className="result-block highlight-block">
              <h3>Candidate Keys</h3>
              <div className="code-box keys-box">
                {data.candidateKeys.map((ck, i) => (
                  <span key={i} className="badge badge-primary">
                    {'{ ' + ck.join(', ') + ' }'}
                  </span>
                ))}
              </div>
            </div>
          )}

          {data.primeAttributes && (
            <div className="result-block">
              <h3>Prime Attributes</h3>
              <div className="code-box keys-box">
                {data.primeAttributes.map((pa, i) => (
                  <span key={i} className="badge badge-secondary">{pa}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Normalization Full Results */}
        {type === 'normalize' && data.normalForms && (
          <div className="normalization-steps">
            <h3 className="section-divider">Normalization Validation</h3>
            
            {['1NF', '2NF', '3NF', 'BCNF'].map((nf) => {
              const info = data.normalForms[nf];
              const isSatisfied = info.status;
              
              return (
                <div key={nf} className={`nf-card ${isSatisfied ? 'status-pass' : 'status-fail'}`}>
                  <div className="nf-header">
                    <h4>{nf} Status</h4>
                    <span className={`status-badge ${isSatisfied ? 'bg-success' : 'bg-danger'}`}>
                      {isSatisfied ? 'Satisfied' : 'Violated'}
                    </span>
                  </div>
                  <div className="nf-body">
                    <p><strong>Reasoning:</strong> {info.reason}</p>
                    
                    {!isSatisfied && info.violations && info.violations.length > 0 && (
                      <div className="violations-box">
                        <strong>Violations found:</strong>
                        <ul>
                          {info.violations.map((v, i) => (
                            <li key={i}>{v}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {!isSatisfied && info.decompositions && info.decompositions.length > 0 && (
                      <div className="decompositions-box" style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', borderLeft: '4px solid #4a90e2' }}>
                        <strong style={{ display: 'block', marginBottom: '8px', color: '#61dafb' }}>Decomposition Steps:</strong>
                        {info.decompositions.map((decompStep, i) => (
                          <div key={i} className="decomp-step" style={{ marginBottom: '10px', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.9em' }}>
                            {decompStep}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
};

export default ResultSection;
