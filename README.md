# Patterns - Betting Analytics & Harm Reduction

A full-stack web application for analyzing betting history and understanding gambling patterns through data-driven insights.

## Features

- **CSV Import** – Upload FanDuel or DraftKings betting history
- **Pattern Analysis** – Identify time-of-day trends, win rates by sport, day-of-week patterns
- **Risk Assessment** – Personalized risk profile based on betting behavior
- **Streak Detection** – Identify winning and losing streaks
- **Interactive Dashboard** – Beautiful charts and metrics

## Purpose

Patterns is built for self-awareness and harm reduction. Rather than optimizing for profit, it helps users understand when, where, and how they're most vulnerable to losses—enabling informed decisions about gambling behavior.

## Tech Stack

- **Frontend:** React 18, Tailwind CSS, Recharts
- **Backend:** Node.js, Express, PostgreSQL
- **Authentication:** JWT-based user auth with bcryptjs
- **Deployment:** Vercel (frontend), Railway (backend)

## Getting Started

### Prerequisites
- Node.js 16+
- PostgreSQL 12+

### Local Development
```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with DATABASE_URL
npm run dev

# Frontend (in new terminal)
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000
Backend: http://localhost:5000

### Sample Data

Test data included in `/sample_betting_data.csv`

## How It Works

1. **Upload** – Export your betting history as CSV from FanDuel/DraftKings
2. **Analyze** – System processes data and calculates patterns
3. **Understand** – Dashboard shows time-of-day trends, win rates, ROI, streaks
4. **Decide** – Make informed decisions about your betting habits

## Insights Provided

- Win rate and ROI by sport and bet type
- Performance by time of day (morning, afternoon, evening, night)
- Day-of-week trends and profitability
- Winning/losing streaks and patterns
- Risk assessment (Low/Moderate/High)
- Average wager and loss tracking

## Responsible Gambling Resources

- National Council on Problem Gambling: 1-800-522-4700
- Gamblers Anonymous: www.gamblersanonymous.org
- NCPG: www.ncpg.org

## License

MIT

## Author

Built by Elliot, Senior Data & Analytics Engineer

---

**This is a harm-reduction tool, not an optimization tool. Use responsibly.**