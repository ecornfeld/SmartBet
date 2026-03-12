import React, { useState } from 'react';
import axios from 'axios';
import { Upload as UploadIcon, Check, AlertCircle } from 'lucide-react';

export default function Upload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        setError('Please select a CSV file');
        return;
      }
      setFile(selectedFile);
      setError('');
      setSuccess(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/bets/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      setSuccess(true);
      setFile(null);
      setTimeout(() => onUploadSuccess(), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-900/50 backdrop-blur border border-slate-700/50 rounded-2xl p-8 animate-fade-in">
        <h2 className="text-2xl font-display font-bold text-white mb-2">Upload Betting History</h2>
        <p className="text-slate-400 mb-6">
          Download your betting history from FanDuel or DraftKings and upload it here.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-emerald-500/50 transition-colors cursor-pointer" onClick={() => document.getElementById('file-input')?.click()}>
            <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-white font-medium mb-1">Drag and drop your CSV file here</p>
            <p className="text-slate-400 text-sm mb-4">or click to browse</p>
            <input
              id="file-input"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              disabled={loading}
            />
            {file && (
              <p className="text-emerald-400 text-sm font-medium">
                Selected: {file.name}
              </p>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <p className="text-sm text-emerald-400">Upload successful! Redirecting to dashboard...</p>
            </div>
          )}

          <button
            type="submit"
            disabled={!file || loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold py-3 rounded-lg hover:shadow-lg hover:shadow-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Uploading...' : 'Upload CSV'}
          </button>
        </form>

        <div className="mt-8 bg-slate-800/30 border border-slate-700/50 rounded-lg p-6">
          <h3 className="text-white font-medium mb-4">How to export your history</h3>
          <div className="space-y-4 text-sm text-slate-300">
            <div>
              <p className="font-medium text-white mb-1">FanDuel:</p>
              <p className="text-slate-400">Log in → History tab → Click download (top right) → Save as CSV</p>
            </div>
            <div>
              <p className="font-medium text-white mb-1">DraftKings:</p>
              <p className="text-slate-400">Use <span className="font-mono bg-slate-700/50 px-2 py-1 rounded">Bet Downloader</span> Chrome extension</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
