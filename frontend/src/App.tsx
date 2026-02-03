import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Header from './components/Header';
import UploadPage from './pages/UploadPage';
import BatchUploadPage from './pages/BatchUploadPage';
import DocumentsPage from './pages/DocumentsPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <Router>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Header />
          <main style={{ flex: 1, paddingBottom: '40px' }}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/batch-upload" element={<BatchUploadPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
          <footer
            style={{
              textAlign: 'center',
              padding: '24px',
              color: 'var(--text-tertiary)',
              fontSize: '14px',
              borderTop: '1px solid var(--border-color)',
              backgroundColor: 'var(--card-bg)',
            }}
          >
            <p>© 2026 Plagiarism Checker. All rights reserved.</p>
          </footer>
        </div>
      </Router>
    </ThemeProvider>
  );
};

export default App;
