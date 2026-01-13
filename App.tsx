
import React, { useState } from 'react';
import HomePage from './components/HomePage';
import ResultsPage from './components/ResultsPage';
import LoginPage from './components/LoginPage';
import { HighlightScript } from './types';

type Page = 'home' | 'results';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [page, setPage] = useState<Page>('home');
  const [results, setResults] = useState<HighlightScript | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLoginSuccess = (email: string) => {
    setIsAuthenticated(true);
    setUserEmail(email);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserEmail(null);
    setResults(null);
    setUserImage(null);
    setError(null);
    setPage('home');
  };

  const handleGenerationComplete = (script: HighlightScript, image: string) => {
    setResults(script);
    setUserImage(image);
    setPage('results');
    setError(null);
  };

  const handleGenerationError = (errorMessage: string) => {
    setError(errorMessage);
    setPage('home'); // Stay on home page to show the error
  };

  const handleBack = () => {
    setResults(null);
    setUserImage(null);
    setError(null);
    setPage('home');
  };

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-black text-neutral-200 font-sans">
      <header className="p-4 border-b border-neutral-800">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-2.5 5.5l5 3-5 3v-6z" />
            </svg>
            <h1 className="text-xl font-bold text-neutral-100">AI Gameplay Highlights</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-neutral-400 hidden sm:inline">{userEmail}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-neutral-400 hover:text-purple-500 transition-colors font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        {page === 'home' && (
          <HomePage
            onGenerationComplete={handleGenerationComplete}
            onGenerationError={handleGenerationError}
            initialError={error}
          />
        )}
        {page === 'results' && results && userImage && (
          <ResultsPage script={results} userImage={userImage} onBack={handleBack} />
        )}
      </main>
      <footer className="text-center p-4 text-neutral-500 text-sm border-t border-neutral-800 mt-8">
        <p>Inspired by Eklipse.gg. Built with React & Gemini API.</p>
      </footer>
    </div>
  );
};

export default App;
