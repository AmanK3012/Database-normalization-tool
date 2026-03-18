import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AnimatedFD from '../components/AnimatedFD';

const NormalizeResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  
  // Staged reveal state
  const [revealIndex, setRevealIndex] = useState(0);
  const [showFinal, setShowFinal] = useState(false);
  const bottomRef = useRef(null);

  // Page transition — fade-slide in on mount
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Automatic progression logic (Approach A)
  useEffect(() => {
    if (revealIndex < 8 && !showFinal) {
      const timer = setTimeout(() => {
        setRevealIndex(prev => prev + 1);
      }, 800); // 800ms per step for smooth reading pace
      return () => clearTimeout(timer);
    }
  }, [revealIndex, showFinal]);

  // Auto-scroll when new items appear in step flow
  useEffect(() => {
    if (bottomRef.current && !showFinal) {
      setTimeout(() => {
        bottomRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 100);
    }
  }, [revealIndex, showFinal]);

  if (!location.state || !location.state.data) {
    navigate('/');
    return null;
  }

  const { data, originalSchema, originalFds } = location.state;
  const { candidateKeys, primeAttributes, normalForms } = data;

  const fdLines = originalFds
    ? originalFds.split('\n').map(l => l.trim()).filter(Boolean)
    : [];

  const NF_ORDER = ['1NF', '2NF', '3NF', 'BCNF'];

  const renderNormalFormSection = (nfLabel, nfData, index) => {
    const isSatisfied = nfData.status;
    const isBaseVisible = revealIndex >= index * 2;
    const isDecompVisible = revealIndex >= index * 2 + 1;

    if (!isBaseVisible) return null;

    return (
      <div
        className={`nf-card premium-card ${isSatisfied ? 'status-pass' : 'status-fail'} nf-step-enter`}
        key={nfLabel}
      >
        <div className="nf-header-premium">
          <div className="nf-title-group">
            <h3 className="nf-label">{nfLabel} Status</h3>
            <span className={`status-badge-premium ${isSatisfied ? 'bg-success' : 'bg-danger'}`}>
              {isSatisfied ? '✓ Satisfied' : '✗ Violated'}
            </span>
          </div>
          <p className="nf-reasoning">
            <strong>Reasoning:</strong> {nfData.reason}
          </p>
        </div>

        {isDecompVisible && (
          <div className="nf-body-premium nf-step-enter">
            {!isSatisfied && nfData.violations && nfData.violations.length > 0 && (
              <div className="violations-box">
                <strong>Violations found:</strong>
                <ul>
                  {nfData.violations.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              </div>
            )}

            {!isSatisfied && nfData.decompositions && nfData.decompositions.length > 0 && (
              <div className="decompositions-box premium-decomp-box">
                <strong className="decomp-title">Transformation / Actions:</strong>
                {nfData.decompositions.map((decompStep, i) => (
                  <div
                    key={i}
                    className="decomp-step decomp-step-animated"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  >
                    <pre style={{ margin: 0, fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>{decompStep}</pre>
                  </div>
                ))}
              </div>
            )}
            
            {isSatisfied && (
               <div className="decompositions-box premium-decomp-box pass-decomp-box" style={{ padding: '0.75rem 1rem' }}>
                  <div className="text-success" style={{ fontWeight: 500 }}>
                    {nfData.decompositions && nfData.decompositions[0] 
                      ? nfData.decompositions[0] 
                      : `Relation perfectly satisfies ${nfLabel}.`}
                  </div>
               </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Find final relations from the normalization data
  const finalDecompArr = normalForms['BCNF']?.decompositions || [];
  const finalSchemaText = finalDecompArr.length > 0 
      ? finalDecompArr[finalDecompArr.length - 1] 
      : `Schema '${originalSchema || data.attributes?.join(', ')}' is already fully normalized to BCNF. ✓`;

  return (
    <div
      className={`normalize-result-page page-transition-wrapper ${visible ? 'page-enter-done' : 'page-enter'}`}
    >
      <div className="result-header-bar">
        <button className="btn btn-outline back-btn" onClick={() => navigate('/')}>
          ← Back to Editor
        </button>
        <div className="result-titles">
          <h1>Normalization Analysis</h1>
          <p>Step-by-step transformation of the given schema</p>
        </div>
      </div>

      <div 
        className={`result-grid-layout ${showFinal ? 'fade-out-left hidden-flow' : 'fade-in-right'}`}
        style={{ display: showFinal ? 'none' : 'grid' }}
      >
        <aside className="result-summary-sidebar">
          <div className="premium-sidebar-card sidebar-animate-in" style={{ animationDelay: '0s' }}>
            <h3>Schema Definition</h3>
            <div className="code-box schema-box">
              {originalSchema || '{ ' + data.attributes?.join(', ') + ' }'}
            </div>

            <h3 className="mt-4">Functional Dependencies</h3>
            <div className="fd-list-container">
              {fdLines.map((fd, i) => (
                <AnimatedFD key={i} fd={fd} animationDelay={i * 0.15} />
              ))}
            </div>
          </div>

          <div
            className="premium-sidebar-card highlight-card sidebar-animate-in"
            style={{ animationDelay: '0.2s' }}
          >
            <h3>Key Analysis</h3>
            <p className="sub-label">Candidate Keys:</p>
            <div className="keys-box">
              {candidateKeys?.map((ck, i) => (
                <span key={i} className="badge badge-primary ck-glow">
                  {'{ ' + ck.join(', ') + ' }'}
                </span>
              ))}
            </div>

            <p className="sub-label mt-3">Prime Attributes:</p>
            <div className="keys-box">
              {primeAttributes?.map((pa, i) => (
                <span key={i} className="badge badge-secondary">{pa}</span>
              ))}
            </div>
          </div>
        </aside>

        <main className="result-main-content">
          {/* STEP-BY-STEP FLOW */}
          <div className="nf-stages-container">
            {NF_ORDER.map((nf, idx) =>
              renderNormalFormSection(nf, normalForms[nf], idx)
            )}
            
            {revealIndex >= 8 && (
              <div className="action-row-end nf-step-enter" style={{ animationDelay: "0.2s" }}>
                <button 
                  className="btn btn-primary premium-action-btn"
                  onClick={() => {
                    setShowFinal(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  View Final Normalized Schema ➜
                </button>
              </div>
            )}
            {/* Invis observer div for auto-scrolling */}
            <div ref={bottomRef} style={{ height: '40px' }} />
          </div>
        </main>
      </div>

      {/* FINAL SCHEMA FOCUSED VIEW - Top Middle Overlay / Replacement */}
      {showFinal && (
        <div className="final-schema-focus-container fade-in-scale">
          <div className="final-schema-focus-card premium-card">
            <div className="focus-header">
              <div className="sparkle-icon">✨</div>
              <h2>Final Normalized Schema</h2>
              <p>The system has successfully isolated the attributes to satisfy BCNF.</p>
            </div>
            
            <div className="focus-body code-box premium-final-box">
                <pre>{finalSchemaText}</pre>
            </div>

            <div className="focus-footer">
              <button 
                className="btn btn-outline premium-action-btn" 
                onClick={() => {
                  setShowFinal(false);
                  setRevealIndex(8); // ensure all steps stay expanded
                }}
              >
                ⟵ View Normalization Steps Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NormalizeResult;
