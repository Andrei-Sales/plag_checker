import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const Header: React.FC = () => {
  const location = useLocation();

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <h1>📝 Plagiarism Checker</h1>
          <div className="header-right">
            <nav className="nav">
              <Link
                to="/"
                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
              >
                Dashboard
              </Link>
              <Link
                to="/upload"
                className={`nav-link ${location.pathname === '/upload' ? 'active' : ''}`}
              >
                Upload
              </Link>
              <Link
                to="/batch-upload"
                className={`nav-link ${location.pathname === '/batch-upload' ? 'active' : ''}`}
              >
                Batch Upload
              </Link>
              <Link
                to="/documents"
                className={`nav-link ${location.pathname === '/documents' ? 'active' : ''}`}
              >
                Documents
              </Link>
              <Link
                to="/settings"
                className={`nav-link ${location.pathname === '/settings' ? 'active' : ''}`}
              >
                Settings
              </Link>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
