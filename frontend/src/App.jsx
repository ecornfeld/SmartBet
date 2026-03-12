import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import './index.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setUser(JSON.parse(localStorage.getItem('user')));
      setPage('dashboard');
    }
    setLoading(false);
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setPage('login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-yellow-400 text-2xl font-bold" style={{fontFamily: 'Starjedi, serif', textShadow: '0 0 10px #FFD700'}}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
        A long time ago in a galaxy far, far away...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-yellow-300" style={{backgroundImage: 'radial-gradient(circle, rgba(255,215,0,0.1) 1px, transparent 1px)', backgroundSize: '50px 50px'}}>
      {user && (
        <nav className="border-b-4 border-yellow-400 bg-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div className="text-4xl font-black text-yellow-400" style={{fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 20px #FFD700, 0 0 40px #FF6B00'}}>
              PATTERNS
            </div>
            <div className="flex gap-4 items-center">
              <button
                onClick={() => setPage('dashboard')}
                className={`px-6 py-3 border-2 transition-all font-bold text-lg uppercase ${
                  page === 'dashboard'
                    ? 'bg-yellow-400 text-black border-yellow-400 shadow-lg'
                    : 'text-yellow-400 border-yellow-400 hover:bg-yellow-400 hover:text-black'
                }`}
                style={{fontFamily: 'Orbitron, sans-serif'}}
              >
                ⚔️ THE FORCE WITHIN
              </button>
              <button
                onClick={() => setPage('upload')}
                className={`px-6 py-3 border-2 transition-all font-bold text-lg uppercase ${
                  page === 'upload'
                    ? 'bg-yellow-400 text-black border-yellow-400 shadow-lg'
                    : 'text-yellow-400 border-yellow-400 hover:bg-yellow-400 hover:text-black'
                }`}
                style={{fontFamily: 'Orbitron, sans-serif'}}
              >
                📂 HOLODECK
              </button>
              <button
                onClick={handleLogout}
                className="px-6 py-3 border-2 border-red-600 bg-red-600 text-yellow-400 hover:bg-yellow-400 hover:text-red-600 font-bold text-lg uppercase transition-all"
                style={{fontFamily: 'Orbitron, sans-serif'}}
              >
                🔴 DARK SIDE
              </button>
            </div>
          </div>
        </nav>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {page === 'login' && <Login onLogin={handleLogin} onSwitchPage={() => setPage('register')} />}
        {page === 'register' && <Register onRegister={handleLogin} onSwitchPage={() => setPage('login')} />}
        {page === 'dashboard' && user && (
          <>
            <div className="text-center mb-8">
              <p className="text-yellow-400 font-bold text-3xl" style={{fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 20px #FFD700'}}>
                MAY THE ODDS BE WITH YOU
              </p>
              <p className="text-yellow-300 font-semibold text-sm mt-2">~ The path to wisdom lies in understanding your patterns ~</p>
              <div className="mt-4 text-6xl">🌟⚡🌟</div>
            </div>
            <Dashboard user={user} />
          </>
        )}
        {page === 'upload' && user && (
          <>
            <div className="text-center mb-8">
              <p className="text-yellow-400 font-bold text-3xl" style={{fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 20px #FFD700'}}>
                TRANSMIT YOUR BATTLE RECORDS
              </p>
              <p className="text-yellow-300 font-semibold text-sm mt-2">Upload your betting scrolls to analyze your destiny</p>
              <div className="mt-4 text-6xl">📡🛸📡</div>
            </div>
            <Upload onUploadSuccess={() => setPage('dashboard')} />
          </>
        )}
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        
        body {
          background-color: #000;
          color: #FFD700;
        }

        input, textarea, select {
          background-color: #1a1a1a !important;
          border: 2px solid #FFD700 !important;
          color: #FFD700 !important;
        }

        input:focus, textarea:focus, select:focus {
          box-shadow: 0 0 15px #FFD700 !important;
        }

        button {
          font-family: 'Orbitron', sans-serif;
        }

        .text-yellow-400 {
          color: #FFD700;
        }

        .border-yellow-400 {
          border-color: #FFD700;
        }

        .hover\\:bg-yellow-400:hover {
          background-color: #FFD700;
        }

        .bg-yellow-400 {
          background-color: #FFD700;
        }

        .text-black {
          color: #000;
        }
      `}</style>
    </div>
  );
}