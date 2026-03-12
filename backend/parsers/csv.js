import csv from 'csv-parser';
import { Readable } from 'stream';

// Parse FanDuel CSV format
export const parseFanDuelCSV = (buffer) => {
  return new Promise((resolve, reject) => {
    const results = [];
    Readable.from([buffer.toString()])
      .pipe(csv())
      .on('data', (row) => {
        try {
          const betDate = new Date(row['SETTLED DATE'] || row['Settled Date']);
          const wager = parseFloat(row['WAGER'] || row['Wager'] || 0);
          const winnings = parseFloat(row['WINNINGS'] || row['Winnings'] || 0);
          const odds = parseFloat(row['ODDS'] || row['Odds'] || 0);

          results.push({
            bet_date: betDate.toISOString().split('T')[0],
            bet_time: row['TIME'] || row['Time'] || null,
            sport: row['SPORT'] || row['Sport'] || 'Unknown',
            bet_type: row['BET TYPE'] || row['Bet Type'] || 'Unknown',
            wager,
            odds,
            winnings,
            result: winnings > 0 ? 'WIN' : winnings < 0 ? 'LOSS' : 'PUSH',
            sportsbook: 'FanDuel',
            notes: row['NOTES'] || row['Notes'] || '',
          });
        } catch (err) {
          console.error('Error parsing row:', row, err);
        }
      })
      .on('end', () => resolve(results))
      .on('error', reject);
  });
};

// Parse DraftKings CSV format
export const parseDraftKingsCSV = (buffer) => {
  return new Promise((resolve, reject) => {
    const results = [];
    Readable.from([buffer.toString()])
      .pipe(csv())
      .on('data', (row) => {
        try {
          const betDate = new Date(row['Date'] || row['Bet Date']);
          const wager = parseFloat(row['Bet Amount'] || row['Wager'] || 0);
          const winnings = parseFloat(row['Winnings'] || row['Profit Loss'] || 0);
          const odds = parseFloat(row['Odds'] || 0);

          results.push({
            bet_date: betDate.toISOString().split('T')[0],
            bet_time: row['Time'] || null,
            sport: row['Sport'] || 'Unknown',
            bet_type: row['Bet Type'] || 'Unknown',
            wager,
            odds,
            winnings,
            result: winnings > 0 ? 'WIN' : winnings < 0 ? 'LOSS' : 'PUSH',
            sportsbook: 'DraftKings',
            notes: '',
          });
        } catch (err) {
          console.error('Error parsing row:', row, err);
        }
      })
      .on('end', () => resolve(results))
      .on('error', reject);
  });
};

// Auto-detect and parse
export const parseCSV = async (buffer, filename) => {
  if (filename.includes('FanDuel')) {
    return parseFanDuelCSV(buffer);
  } else if (filename.includes('DraftKings')) {
    return parseDraftKingsCSV(buffer);
  } else {
    // Try FanDuel first, fallback to DraftKings
    try {
      return await parseFanDuelCSV(buffer);
    } catch {
      return await parseDraftKingsCSV(buffer);
    }
  }
};
