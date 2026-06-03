# Farm Log App

> Mobile app for small farm management — track crops, expenses, harvests and profitability.

## Features

- **Crop Management** — Create and track crops with planting/harvest dates and area
- **Expense Tracking** — Log costs per crop (seeds, fertilizer, labor, equipment)
- **Harvest Recording** — Record harvest quantity, unit price and actual revenue
- **Profit Reports** — View profit/loss per crop with seasonal breakdowns
- **Offline First** — All data stored locally with SQLite, no internet required

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native + Expo SDK 53 |
| Language | TypeScript |
| Database | expo-sqlite (local SQLite) |
| State | Zustand |
| Navigation | React Navigation 6 (Bottom Tabs) |
| UI | React Native Paper |

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (macOS) or Android Emulator

### Installation

```bash
cd farm-log-app
npm install
```

### Running

```bash
npm start          # Start Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
```

## Project Structure

```
farm-log-app/
├── screens/        # App screens (Home, Crops, Records, Reports, Settings)
├── components/     # Reusable UI components
├── lib/
│   ├── db.ts           # SQLite initialization
│   ├── services/       # Business logic (crop, task, expense, harvest)
│   ├── store/          # Zustand state management
│   └── types/          # TypeScript type definitions
├── docs/
│   ├── PRD.md          # Product requirements
│   └── ROADMAP.md      # Technical architecture
└── App.tsx         # Entry point + navigation
```

## License

MIT
