# AgriVision AI - Crop Intelligence Platform


An AI-powered crop intelligence platform that helps farmers and agricultural professionals monitor crop health, detect diseases, predict yields, and receive actionable recommendations through image analysis.

## Features

- **Dashboard** - Real-time overview of farm health, stats, trends, and AI recommendations
- **Upload & Analyze** - Upload crop images for instant AI analysis (crop type, health score, NDVI, disease detection, nutrient levels, yield prediction)
- **Analytics** - Deep-dive charts and tables for health trends, crop distribution, disease severity, and nutrient optimization
- **GIS Map** - Geographic visualization of farms and fields with interactive markers
- **Farms & Fields** - Full CRUD management for farms and individual fields
- **Reports** - Generate and manage PDF/CSV reports with farm summaries

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS 3 |
| Icons | Lucide React |
| Backend / Database | Supabase (PostgreSQL) |
| Charts | Custom SVG components (no extra deps) |
| AI Analysis | Simulated analysis engine (ready for ML model integration) |

## Project Structure

```
agrivision-ai/
├── src/
│   ├── components/
│   │   ├── ui.tsx          # Reusable UI components (StatCard, Badge, ProgressBar)
│   │   └── charts.tsx     # SVG-based charts (Line, Bar, Donut, Gauge)
│   ├── lib/
│   │   ├── supabase.ts     # Supabase client + TypeScript types
│   │   └── analysisEngine.ts  # Simulated AI analysis engine
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── UploadAnalysis.tsx
│   │   ├── Analytics.tsx
│   │   ├── GISMap.tsx
│   │   ├── Farms.tsx
│   │   └── Reports.tsx
│   ├── App.tsx             # Main app with sidebar navigation
│   ├── main.tsx
│   └── index.css
├── docs/
│   ├── ARCHITECTURE.md     # System design & architecture
│   ├── PROJECT_FLOW.md     # User flow & data flow
│   └── HOW_TO_RUN.md       # Step-by-step run instructions
├── INSTALLATION.txt        # Dependencies & setup guide
├── README.md
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

## Quick Start

1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev`
3. Open the browser at the displayed URL

See `docs/HOW_TO_RUN.md` for detailed instructions and `INSTALLATION.txt` for dependency information.

## Database

The platform uses Supabase (PostgreSQL) with 9 tables:
- `farms`, `fields`, `uploaded_images`, `predictions`, `disease_results`, `crop_health`, `yield_predictions`, `recommendations`, `reports`

Row Level Security (RLS) is enabled on all tables with public read/write policies (single-tenant demo mode). See `docs/ARCHITECTURE.md` for the full schema diagram.

## AI Analysis

The `analysisEngine.ts` module simulates AI predictions. In production, replace the `analyzeImage()` function with a call to a real ML model or Supabase Edge Function. The output schema is designed to match common crop analysis model outputs.

## License

MIT - Free to use and modify.
