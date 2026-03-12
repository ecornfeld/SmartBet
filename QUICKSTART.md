# Quick Start Guide

## 5-Minute Setup

### Step 1: Prerequisites
```bash
# Check you have Node.js and npm
node --version  # Should be 16+
npm --version   # Should be 8+

# Create PostgreSQL database
createdb betting_analytics
```

### Step 2: Backend (Terminal 1)
```bash
cd backend
npm install
cp .env.example .env

# Edit .env and set:
# DATABASE_URL=postgresql://user:password@localhost:5432/betting_analytics
# JWT_SECRET=any-random-string

npm run dev
# Should show: "Server running on port 5000"
```

### Step 3: Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
# Should show: "Local: http://localhost:3000"
```

### Step 4: Test the App
- Open http://localhost:3000
- Create an account
- Download FanDuel/DraftKings CSV
- Upload it
- See your analytics!

## File Structure

```
betting-analytics/
├── backend/
│   ├── server.js (Main Express server)
│   ├── db.js (Database connection)
│   ├── init-db.js (Database initialization)
│   ├── analytics.js (Analytics calculations)
│   ├── parsers/
│   │   └── csv.js (CSV parsing logic)
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx (Main app component)
│   │   ├── index.css (Tailwind styles)
│   │   ├── main.jsx (React entry)
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Register.jsx
│   │       ├── Dashboard.jsx
│   │       └── Upload.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

## Troubleshooting

### "Cannot connect to database"
- Make sure PostgreSQL is running: `brew services start postgresql` (Mac)
- Check DATABASE_URL in .env matches your setup
- Verify database exists: `psql -l | grep betting_analytics`

### "CORS error" in frontend
- Make sure backend is running on port 5000
- Check FRONTEND_URL in backend .env

### Port already in use
```bash
# Find process on port 5000
lsof -i :5000
# Kill it
kill -9 <PID>
```

### "Module not found" errors
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. **Test with sample data**: Use the FanDuel/DraftKings export
2. **Customize analytics**: Edit `analytics.js` to add more insights
3. **Style tweaks**: Modify `index.css` and `Dashboard.jsx` for your preferences
4. **Deploy**: Follow deployment section in README.md

## Development Tips

- **Backend changes**: Restart `npm run dev` (auto-reloads with nodemon)
- **Frontend changes**: Auto-reloads in browser
- **Database changes**: Drop tables and restart backend to reinitialize
- **Debug mode**: Add `console.log()` and check Terminal 1 (backend)

## Questions?

Check the main README.md for more details on features, API endpoints, and deployment.
