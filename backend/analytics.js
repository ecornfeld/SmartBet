// Calculate ROI
export const calculateROI = (bets) => {
  if (bets.length === 0) return 0;
  const totalWagered = bets.reduce((sum, bet) => sum + Math.abs(parseFloat(bet.wager) || 0), 0);
  const totalProfit = bets.reduce((sum, bet) => sum + (parseFloat(bet.winnings) || 0), 0);
  return totalWagered > 0 ? ((totalProfit / totalWagered) * 100).toFixed(2) : 0;
};

// Calculate win rate
export const calculateWinRate = (bets) => {
  if (bets.length === 0) return 0;
  const wins = bets.filter(bet => bet.result === 'WIN').length;
  return ((wins / bets.length) * 100).toFixed(2);
};

// Group bets by sport
export const getBetsByBport = (bets) => {
  return bets.reduce((acc, bet) => {
    if (!acc[bet.sport]) {
      acc[bet.sport] = [];
    }
    acc[bet.sport].push(bet);
    return acc;
  }, {});
};

// Group bets by bet type
export const getBetsByType = (bets) => {
  return bets.reduce((acc, bet) => {
    if (!acc[bet.bet_type]) {
      acc[bet.bet_type] = [];
    }
    acc[bet.bet_type].push(bet);
    return acc;
  }, {});
};

// Calculate time-of-day patterns
export const getTimeOfDayPatterns = (bets) => {
  const patterns = {};
  bets.forEach((bet) => {
    if (!bet.bet_time) return;
    const hour = parseInt(bet.bet_time.split(':')[0]);
    const period = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : hour < 21 ? 'Evening' : 'Night';
    
    if (!patterns[period]) {
      patterns[period] = { bets: [], totalWagered: 0, totalWinnings: 0 };
    }
    patterns[period].bets.push(bet);
    patterns[period].totalWagered += Math.abs(parseFloat(bet.wager) || 0);
    patterns[period].totalWinnings += parseFloat(bet.winnings) || 0;
  });

  return Object.entries(patterns).map(([period, data]) => ({
    period,
    count: data.bets.length,
    totalWagered: data.totalWagered.toFixed(2),
    totalWinnings: data.totalWinnings.toFixed(2),
    roi: data.totalWagered > 0 ? ((data.totalWinnings / data.totalWagered) * 100).toFixed(2) : '0.00',
    winRate: data.bets.length > 0 ? ((data.bets.filter(b => b.result === 'WIN').length / data.bets.length) * 100).toFixed(2) : '0.00',
  }));
};

// Get day-of-week patterns
export const getDayOfWeekPatterns = (bets) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const patterns = {};
  
  bets.forEach((bet) => {
    const date = new Date(bet.bet_date);
    const dayName = days[date.getUTCDay()];
    
    if (!patterns[dayName]) {
      patterns[dayName] = { bets: [], totalWagered: 0, totalWinnings: 0 };
    }
    patterns[dayName].bets.push(bet);
    patterns[dayName].totalWagered += Math.abs(parseFloat(bet.wager) || 0);
    patterns[dayName].totalWinnings += parseFloat(bet.winnings) || 0;
  });

  return Object.entries(patterns).map(([day, data]) => ({
    day,
    count: data.bets.length,
    totalWagered: data.totalWagered.toFixed(2),
    totalWinnings: data.totalWinnings.toFixed(2),
    roi: data.totalWagered > 0 ? ((data.totalWinnings / data.totalWagered) * 100).toFixed(2) : '0.00',
    winRate: data.bets.length > 0 ? ((data.bets.filter(b => b.result === 'WIN').length / data.bets.length) * 100).toFixed(2) : '0.00',
  }));
};

// Identify streaks
export const analyzeStreaks = (bets) => {
  const sortedBets = [...bets].sort((a, b) => new Date(a.bet_date) - new Date(b.bet_date));
  
  let currentStreak = { type: null, length: 0, bets: [] };
  const streaks = [];

  sortedBets.forEach((bet) => {
    const betResult = bet.result === 'WIN' ? 'WIN' : 'LOSS';
    
    if (currentStreak.type === betResult) {
      currentStreak.length++;
      currentStreak.bets.push(bet);
    } else {
      if (currentStreak.type !== null) {
        streaks.push({ ...currentStreak });
      }
      currentStreak = { type: betResult, length: 1, bets: [bet] };
    }
  });

  if (currentStreak.type !== null) {
    streaks.push({ ...currentStreak });
  }

  return streaks
    .filter(s => s.length >= 3)
    .sort((a, b) => b.length - a.length)
    .slice(0, 5);
};

// Risk profile summary
export const getRiskProfile = (bets) => {
  if (bets.length === 0) return { riskLevel: 'None', summary: 'No bets recorded.' };

  const avgWager = bets.reduce((sum, bet) => sum + Math.abs(parseFloat(bet.wager) || 0), 0) / bets.length;
  const losses = bets.map(b => parseFloat(b.winnings) || 0).filter(w => w < 0);
  const maxLoss = losses.length > 0 ? Math.min(...losses) : 0;
  const totalLoss = bets.filter(b => b.result === 'LOSS').reduce((sum, b) => sum + Math.abs(parseFloat(b.winnings) || 0), 0);
  const winRate = parseFloat(calculateWinRate(bets));

  let riskLevel = 'Low';
  let summary = 'Controlled betting patterns.';

  if (avgWager > 100 || totalLoss > 1000 || winRate < 30) {
    riskLevel = 'High';
    summary = 'Significant losses detected. Consider reducing bet sizes.';
  } else if (avgWager > 50 || totalLoss > 500 || winRate < 45) {
    riskLevel = 'Moderate';
    summary = 'Mixed results. Watch for losing streaks.';
  }

  return {
    riskLevel,
    summary,
    avgWager: avgWager.toFixed(2),
    maxLoss: maxLoss.toFixed(2),
    totalLoss: totalLoss.toFixed(2),
  };
};