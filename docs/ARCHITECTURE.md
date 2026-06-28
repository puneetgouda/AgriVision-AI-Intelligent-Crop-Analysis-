# AgriVision AI - System Design & Architecture

## 1. Overview

AgriVision AI is a single-page application (SPA) built with React, TypeScript, and Vite. It uses Supabase as the backend for data persistence (PostgreSQL database). The frontend communicates directly with Supabase via the JavaScript client using the anon key.

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND (React SPA)              │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │  App.tsx  │  │  Pages   │  │   Components      │  │
│  │ (Router + │→ │(Dashboard,│  │ (ui.tsx, charts   │  │
│  │  Layout)  │  │ Upload,   │  │  .tsx)            │  │
│  └──────────┘  │ Analytics,│  └───────────────────┘  │
│                │ Map, etc) │                          │
│                └─────┬─────┘                          │
│                      │                                │
│  ┌───────────────────┴────────────────────────────┐  │
│  │              lib/ (Data Layer)                  │  │
│  │  ┌──────────────┐  ┌────────────────────────┐  │  │
│  │  │ supabase.ts  │  │  analysisEngine.ts     │  │  │
│  │  │ (Client +    │  │  (Simulated AI model)   │  │  │
│  │  │  Types)      │  │                         │  │  │
│  │  └──────┬───────┘  └────────────────────────┘  │  │
│  └─────────┼─────────────────────────────────────┘  │
└────────────┼─────────────────────────────────────────┘
             │ HTTPS (REST API + Realtime)
             ▼
┌─────────────────────────────────────────────────────┐
│                  SUPABASE BACKEND                    │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │           PostgreSQL Database                 │   │
│  │                                               │   │
│  │  farms ──< fields                             │   │
│  │  farms ──< uploaded_images ──< predictions    │   │
│  │  predictions ──< disease_results               │   │
│  │  predictions ──< crop_health                   │   │
│  │  predictions ──< yield_predictions             │   │
│  │  predictions ──< recommendations               │   │
│  │  farms ──< reports                            │   │
│  │                                               │   │
│  │  RLS enabled on ALL tables                    │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  ┌──────────────┐  ┌──────────────────────────┐     │
│  │  Auth Service │  │  Storage (for images)    │     │
│  │  (not used in │  │  (available, optional)   │     │
│  │   demo mode)  │  │                          │     │
│  └──────────────┘  └──────────────────────────┘     │
└─────────────────────────────────────────────────────┘
```

## 3. Component Architecture

### 3.1 Frontend Layers

```
App.tsx (Root)
├── Sidebar Navigation
├── Top Bar (Search, Notifications, Profile)
└── Page Router (state-based)
    ├── Dashboard.tsx
    │   ├── StatCard (x4)
    │   ├── LineChart (health trend)
    │   ├── DonutChart (crop distribution)
    │   ├── Gauge (health index)
    │   └── Recommendations list
    ├── UploadAnalysis.tsx
    │   ├── Drag-drop upload zone
    │   ├── Farm selector
    │   ├── Image preview cards
    │   └── Analysis results (Gauge, diseases, recs)
    ├── Analytics.tsx
    │   ├── StatCard (x4)
    │   ├── LineChart, BarChart, DonutChart
    │   └── Predictions table
    ├── GISMap.tsx
    │   ├── Farm list sidebar
    │   ├── SVG map with markers
    │   └── Farm detail panel
    ├── Farms.tsx
    │   ├── Farm cards (CRUD)
    │   ├── Field list per farm
    │   └── Add Farm/Field modals
    └── Reports.tsx
        ├── Report stats
        ├── Reports table (CRUD)
        └── Generate report modal
```

### 3.2 Data Flow

```
User Action → Page Component → supabase client → Supabase REST API → PostgreSQL
     ↑                                                              │
     └─────────────── State Update (useState) ←────────────────────┘
```

## 4. Database Schema

### 4.1 Entity Relationship

```
farms (1) ──── (N) fields
  │                    │
  │                    │
  └── (N) uploaded_images (N) ──< predictions (1) ──< disease_results (N)
                                          │
                                          ├──< crop_health (1)
                                          ├──< yield_predictions (N)
                                          └──< recommendations (N)

farms (1) ──── (N) reports
fields (1) ─── (N) reports
fields (1) ─── (N) yield_predictions
```

### 4.2 Tables

| Table | Purpose | Key Columns |
|-------|---------|-------------|
| `farms` | Farm records | id, name, location, lat/lng, crop_type, area |
| `fields` | Individual fields | id, farm_id, name, area, crop, soil, geojson |
| `uploaded_images` | Image uploads | id, field_id, farm_id, filename, status, lat/lng |
| `predictions` | AI prediction results | id, image_id, crop_type, health_score, ndvi |
| `disease_results` | Disease detection | id, prediction_id, disease_name, severity |
| `crop_health` | Nutrient & water data | id, prediction_id, N/P/K levels, water_stress |
| `yield_predictions` | Yield estimates | id, field_id, predicted_yield_kg_ha |
| `recommendations` | AI recommendations | id, prediction_id, category, priority, title |
| `reports` | Generated reports | id, farm_id, report_type, summary |

### 4.3 Security (RLS)

- RLS enabled on ALL tables
- Single-tenant demo mode: `TO anon, authenticated` with `USING (true)` (intentionally public)
- For production with auth: switch to `TO authenticated` with `auth.uid()` ownership checks

## 5. AI Analysis Engine

The `analysisEngine.ts` module simulates an AI model:

```
Input: image file (filename)
  ↓
analyzeImage()
  ↓
Output: AnalysisResult {
  crop_type, growth_stage, confidence_score,
  overall_health_score, ndvi_estimate, green_coverage_pct,
  weed_detected, diseases[], health{}, yield{}, recommendations[]
}
  ↓
Persist to: predictions, disease_results, crop_health, recommendations tables
```

**Production integration:** Replace `analyzeImage()` with a fetch call to a Supabase Edge Function that runs a real ML model (e.g., TensorFlow.js, ONNX Runtime).

## 6. Design System

- **Colors:** Brand (green), Earth (brown), Sky (blue) + neutral grays
- **Typography:** Inter (body), Poppins (display headings)
- **Spacing:** 8px base unit
- **Components:** Cards with hover lift, rounded-xl corners, subtle shadows
- **Animations:** Fade-in, slide-up, pulse for status indicators
- **Responsive:** Mobile sidebar drawer, grid breakpoints at md/lg

## 7. Scalability Considerations

- **Database:** Supabase auto-scales PostgreSQL; add indexes for high-volume queries
- **Frontend:** Component-based architecture allows lazy loading pages
- **AI:** Move to Edge Functions for server-side model inference
- **Real-time:** Supabase Realtime subscriptions can replace polling for live updates
- **Storage:** Use Supabase Storage for actual image file hosting (currently simulated)
