// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Database } from 'lucide-react';
import Home from './pages/Home';
import Workspace from './pages/Workspace';
import './styles/main.scss';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Toaster position="top-right" />
        
        <header className="header">
          <Database size={24} color="#2563eb" />
          <Link to="/" className="header__title">
            CipherSQLStudio
          </Link>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/workspace/:id" element={<Workspace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;