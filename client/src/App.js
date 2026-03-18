import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';
import Header from './components/Header';
import InputForm from './components/InputForm';
import ExampleCard from './components/ExampleCard';
import ResultSection from './components/ResultSection';
import ErrorAlert from './components/ErrorAlert';
import LoadingOverlay from './components/LoadingOverlay';
import WelcomeIntro from './components/WelcomeIntro';
import NormalizeResult from './pages/NormalizeResult';
import ParticleBackground from './components/ParticleBackground';
import { parseInput, findCandidateKeys, normalizeSchema } from './services/api';

function MainApp() {
  const [schema, setSchema] = useState('');
  const [fds, setFds] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isNormalizing, setIsNormalizing] = useState(false);
  const [visible, setVisible] = useState(false);

  const navigate = useNavigate();

  // Trigger fade-slide page entry on mount
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  const handleParse = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseInput(schema, fds);
      setResults({ type: 'parse', data });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeys = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await findCandidateKeys(schema, fds);
      setResults({ type: 'keys', data });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNormalize = async () => {
    setIsNormalizing(true);
    setError(null);
    try {
      const data = await normalizeSchema(schema, fds);
      setTimeout(() => {
        setIsNormalizing(false);
        navigate('/normalize-result', { state: { data, originalSchema: schema, originalFds: fds } });
      }, 2500);
    } catch (err) {
      setError(err.message);
      setIsNormalizing(false);
    }
  };

  const handleReset = () => {
    setSchema('');
    setFds('');
    setResults(null);
    setError(null);
  };

  const setExample = (exampleSchema, exampleFds) => {
    setSchema(exampleSchema);
    setFds(exampleFds);
    setError(null);
  };

  return (
    <>
      {isNormalizing && <LoadingOverlay />}

      <div className={`page-transition-wrapper ${visible ? 'page-enter-done' : 'page-enter'}`}>
        <div className="container">
          <Header />

          {error && <ErrorAlert message={error} />}

          <main className="main-layout">
            <section className="form-section">
              <InputForm
                schema={schema}
                setSchema={setSchema}
                fds={fds}
                setFds={setFds}
                onParse={handleParse}
                onKeys={handleKeys}
                onNormalize={handleNormalize}
                onReset={handleReset}
                loading={loading}
              />
            </section>

            <aside className="sidebar-section">
              <ExampleCard onSelectExample={setExample} />
            </aside>
          </main>

          {results && <ResultSection results={results} />}

          <footer>
            <p>Database Management Systems academic project layout.</p>
          </footer>
        </div>
      </div>
    </>
  );
}

function App() {
  // Show intro only once per browser session
  const [showIntro, setShowIntro] = useState(
    () => !sessionStorage.getItem('intro_shown')
  );

  const handleIntroComplete = () => {
    sessionStorage.setItem('intro_shown', 'true');
    setShowIntro(false);
  };

  return (
    <BrowserRouter>
      <div className="App">
        <ParticleBackground />
        <div className="background-decor-left"></div>
        <div className="background-decor-right"></div>

        {showIntro && <WelcomeIntro onComplete={handleIntroComplete} />}

        <Routes>
          <Route path="/" element={<MainApp />} />
          <Route path="/normalize-result" element={<NormalizeResult />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
