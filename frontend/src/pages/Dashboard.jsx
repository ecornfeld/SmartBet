import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertCircle, TrendingDown, TrendingUp, DollarSign } from 'lucide-react';

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/analytics/dashboard`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setData(response.data);
    } catch (err) {
      setError('Failed to load analytics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center text-white">Loading analytics...</div>;
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg max-w-2xl mx-auto">
        <AlertCircle className="w-5 h-5 text-red-400" />
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!data || data.totalBets === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-slate-900/50 backdrop-blur border border-slate-700/50 rounded-2xl p-12 text-center animate-fade-in">
          <h2 className="text-2xl font-display font-bold text-white mb-2">No Data Yet</h2>
          <p className="text-slate-400 mb-6">Upload your betting history to see analytics and patterns.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Bets"
          value={data.totalBets}
          icon={<DollarSign className="w-6 h-6" />}
          description="Total number of bets placed"
        />
        <MetricCard
          label="Win Rate"
          value={`${data.winRate}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="emerald"
          description="Percentage of bets that won"
        />
        <MetricCard
          label="ROI"
          value={`${data.roi}%`}
          icon={data.roi >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
          color={data.roi >= 0 ? 'emerald' : 'red'}
          description="Return on investment"
        />
        <MetricCard
          label="Total Wagered"
          value={`$${data.totalWagered}`}
          icon={<DollarSign className="w-6 h-6" />}
          description="Total money wagered"
        />
      </div>

      {/* Risk Profile Alert */}
      <div className={`border rounded-lg p-6 backdrop-blur ${
        data.riskProfile.riskLevel === 'High'
          ? 'bg-red-500/10 border-red-500/30'
          : data.riskProfile.riskLevel === 'Moderate'
          ? 'bg-yellow-500/10 border-yellow-500/30'
          : 'bg-emerald-500/10 border-emerald-500/30'
      }`}>
        <h3 className="font-semibold text-white mb-2">🎯 Risk Assessment: {data.riskProfile.riskLevel}</h3>
        <p className={`text-sm mb-4 ${
          data.riskProfile.riskLevel === 'High'
            ? 'text-red-300'
            : data.riskProfile.riskLevel === 'Moderate'
            ? 'text-yellow-300'
            : 'text-emerald-300'
        }`}>
          {data.riskProfile.summary}
        </p>
        <div className="mt-4 text-sm text-slate-300 grid grid-cols-3 gap-4">
          <div className="bg-slate-800/30 p-3 rounded">
            <p className="text-slate-400 text-xs mb-1">Average Wager</p>
            <p className="font-medium text-white text-lg">${data.riskProfile.avgWager}</p>
          </div>
          <div className="bg-slate-800/30 p-3 rounded">
            <p className="text-slate-400 text-xs mb-1">Largest Loss</p>
            <p className="font-medium text-red-400 text-lg">-${Math.abs(parseFloat(data.riskProfile.maxLoss))}</p>
          </div>
          <div className="bg-slate-800/30 p-3 rounded">
            <p className="text-slate-400 text-xs mb-1">Total Losses</p>
            <p className="font-medium text-red-400 text-lg">-${data.riskProfile.totalLoss}</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance by Bet Type */}
        <ChartCard 
          title="📊 Performance by Bet Type" 
          description="Compare wins and losses across different bet types (moneyline, parlay, props, etc.). Identify which types are more successful for you."
        >
          {Object.keys(data.byType).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.entries(data.byType).map(([name, bets]) => ({
                name,
                wins: bets.filter(b => b.result === 'WIN').length,
                losses: bets.filter(b => b.result === 'LOSS').length,
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" label={{ value: 'Number of Bets', angle: -90, position: 'insideLeft' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Legend />
                <Bar dataKey="wins" fill="#10b981" name="Wins" />
                <Bar dataKey="losses" fill="#ef4444" name="Losses" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-center py-12">No data available</p>
          )}
        </ChartCard>

        {/* Time of Day Analysis */}
        <ChartCard 
          title="🕐 Performance by Time of Day" 
          description="Your win rate changes throughout the day. Lower rates may indicate worse decision-making at certain times (e.g., after work stress, late at night)."
        >
          {data.byTimeOfDay.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.byTimeOfDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="period" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" label={{ value: 'Win Rate %', angle: -90, position: 'insideLeft' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                  formatter={(value) => `${value}%`}
                />
                <Bar dataKey="winRate" fill="#06b6d4" name="Win Rate %" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-center py-12">No data available</p>
          )}
        </ChartCard>

        {/* Day of Week Analysis */}
        {/* Day of Week Analysis - LIGHTSABERS */}
<ChartCard 
  title="⚔️ LIGHTSABER POWER BY DAY" 
  description="Your ROI energy as glowing lightsabers. Green = winning, Red = losing. The higher the blade, the stronger your force that day."
>
  {data.byDayOfWeek.length > 0 ? (
    <div className="w-full h-80 flex items-end justify-around gap-4 px-4 py-8 bg-black/50 rounded-lg border-2 border-yellow-400">
      {data.byDayOfWeek.map((day, idx) => {
        const roi = parseFloat(day.roi);
        const isPositive = roi >= 0;
        const height = Math.min(Math.abs(roi) * 2, 100); // Scale height
        const color = isPositive ? '#00FF41' : '#CC0000';
        const glow = isPositive ? '0 0 20px #00FF41, 0 0 40px #00FF41' : '0 0 20px #CC0000, 0 0 40px #CC0000';
        
        return (
          <div key={idx} className="flex flex-col items-center gap-2">
            {/* Lightsaber */}
            <div
              style={{
                height: `${Math.max(height, 20)}%`,
                width: '40px',
                background: isPositive 
                  ? 'linear-gradient(to top, #00FF41, #00AA00, #00FF41)' 
                  : 'linear-gradient(to top, #CC0000, #660000, #CC0000)',
                boxShadow: glow,
                borderRadius: '4px',
                animation: 'lightsaber 1.5s ease-in-out infinite',
                border: '2px solid ' + color,
              }}
            />
            {/* Handle */}
            <div style={{width: '40px', height: '20px', background: '#FFD700', borderRadius: '2px', boxShadow: '0 0 5px #FFD700'}} />
            {/* Label */}
            <p className="text-yellow-400 font-bold text-sm" style={{fontFamily: 'Orbitron, sans-serif'}}>
              {day.day.slice(0, 3).toUpperCase()}
            </p>
            {/* ROI Value */}
            <p className={`text-sm font-bold ${isPositive ? 'text-green-400' : 'text-red-400'}`} style={{fontFamily: 'Orbitron, sans-serif'}}>
              {isPositive ? '+' : ''}{day.roi}%
            </p>
          </div>
        );
      })}
    </div>
  ) : (
    <p className="text-yellow-400 text-center py-12">No data available</p>
  )}
</ChartCard>

        {/* Streaks */}
        <ChartCard 
          title="🔥 Recent Streaks" 
          description="Winning and losing streaks (3+ consecutive bets). Losing streaks often trigger emotional betting and bigger bets—watch for this pattern."
        >
          {data.streaks && data.streaks.length > 0 ? (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {data.streaks.map((streak, idx) => (
                <div key={idx} className={`p-4 rounded-lg border ${
                  streak.type === 'WIN' 
                    ? 'bg-emerald-500/10 border-emerald-500/30' 
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium text-lg ${streak.type === 'WIN' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {streak.type === 'WIN' ? '✅' : '❌'} {streak.length}-bet {streak.type} streak
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    {streak.type === 'LOSS' && 'Be careful: losing streaks often trigger chase betting. Consider taking a break.'}
                    {streak.type === 'WIN' && 'Great! But stay disciplined—winning streaks can make you overconfident.'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-center py-8">No significant streaks detected yet</p>
          )}
        </ChartCard>
      </div>

      {/* Insights Section */}
      <div className="bg-slate-900/50 backdrop-blur border border-slate-700/50 rounded-lg p-6">
        <h3 className="text-lg font-display font-semibold text-white mb-4">💡 Key Insights</h3>
        <div className="space-y-3 text-sm text-slate-300">
          {data.byTimeOfDay.length > 0 && (
            <div className="flex gap-3">
              <span className="text-cyan-400">→</span>
              <p>
                Your worst time of day is <strong>{data.byTimeOfDay.reduce((min, curr) => parseFloat(curr.roi) < parseFloat(min.roi) ? curr : min).period}</strong> 
                {' '}with a {data.byTimeOfDay.reduce((min, curr) => parseFloat(curr.roi) < parseFloat(min.roi) ? curr : min).roi}% ROI. Consider limiting bets during this time.
              </p>
            </div>
          )}
          {data.byDayOfWeek.length > 0 && (
            <div className="flex gap-3">
              <span className="text-cyan-400">→</span>
              <p>
                Your best day is <strong>{data.byDayOfWeek.reduce((max, curr) => parseFloat(curr.roi) > parseFloat(max.roi) ? curr : max).day}</strong>
                {' '}({data.byDayOfWeek.reduce((max, curr) => parseFloat(curr.roi) > parseFloat(max.roi) ? curr : max).roi}% ROI).
              </p>
            </div>
          )}
          <div className="flex gap-3">
            <span className="text-cyan-400">→</span>
            <p>
              You have <strong>{data.streaks ? data.streaks.length : 0}</strong> significant streaks in your history. 
              {data.streaks && data.streaks.some(s => s.type === 'LOSS') && ' Losing streaks are warning signs to take a break.'}
            </p>
          </div>
        </div>
      </div>

      {/* Refresh button */}
      <div className="text-center">
        <button
          onClick={fetchAnalytics}
          className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors font-medium"
        >
          Refresh Analytics
        </button>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color = 'slate', description }) {
  const colorClasses = {
    slate: 'bg-slate-800/50 border-slate-700/50',
    emerald: 'bg-emerald-500/10 border-emerald-500/30',
    red: 'bg-red-500/10 border-red-500/30',
  };

  const textClasses = {
    slate: 'text-slate-400',
    emerald: 'text-emerald-400',
    red: 'text-red-400',
  };

  return (
    <div className={`border rounded-lg p-6 backdrop-blur ${colorClasses[color]} hover:border-slate-600 transition-colors`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-400 text-sm font-medium">{label}</span>
        <div className={textClasses[color]}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-white mb-2">{value}</p>
      <p className="text-xs text-slate-500">{description}</p>
    </div>
  );
}

function ChartCard({ title, description, children }) {
  return (
    <div className="bg-slate-900/50 backdrop-blur border border-slate-700/50 rounded-lg p-6 hover:border-slate-600 transition-colors">
      <h3 className="text-lg font-display font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 mb-4">{description}</p>
      {children}
    </div>
  );
}