# AgriVision AI - Project Flow

## 1. User Journey Overview

```
┌─────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Landing│────→│ Dashboard│────→│  Upload  │────→│ Analysis │
│  /Login │     │ Overview │     │  Images  │     │ Results  │
└─────────┘     └────┬─────┘     └──────────┘     └────┬─────┘
                     │                                  │
                     ↓                                  ↓
               ┌──────────┐                       ┌──────────┐
               │ Analytics │                       │Recommend-│
               │  & Maps  │←──────────────────────│ ations   │
               └────┬─────┘                       └────┬─────┘
                    │                                  │
                    ↓                                  ↓
               ┌──────────┐                       ┌──────────┐
               │  Reports │                       │  Farms   │
               │ Export  │                       │ Manage   │
               └──────────┘                       └──────────┘
```

## 2. Detailed Flow

### Flow 1: Dashboard View
```
1. User opens app → lands on Dashboard
2. App fetches: farms, predictions, recommendations, images from Supabase
3. Dashboard displays:
   - Welcome banner with pending recommendation count
   - 4 stat cards (farms, images analyzed, avg health, alerts)
   - Health trend line chart (7-day)
   - Crop distribution donut chart
   - Health gauge + water/pest/yield indicators
   - Recent recommendations list
   - Recent analyses table
4. User can navigate to any section via sidebar
```

### Flow 2: Image Upload & Analysis
```
1. User navigates to "Upload & Analyze"
2. User selects a farm from dropdown (optional)
3. User drags/drops or browses for crop images
4. Image previews appear in a grid
5. User clicks "Run Analysis" (single) or "Analyze All"
6. For each image:
   a. Status changes to "Analyzing" (spinner)
   b. analysisEngine.analyzeImage() runs (simulated 1.5-3s delay)
   c. Results saved to Supabase:
      - uploaded_images record (status: completed)
      - predictions record
      - disease_results records (if diseases found)
      - crop_health record
      - recommendations records
   d. Status changes to "Completed"
7. Results displayed inline:
   - Crop type + confidence badge
   - Health gauge
   - NDVI + green coverage stats
   - Disease detection panel (if any)
   - Recommendations list
```

### Flow 3: Analytics Deep Dive
```
1. User navigates to "Analytics"
2. App fetches last 50 predictions, crop_health, disease_results
3. Displays:
   - 4 summary stat cards
   - Health score trend line chart
   - Crop type distribution donut
   - Disease severity bar chart
   - Nutrient optimization bar chart
   - Full predictions table with health bars, NDVI, weed status
4. User can filter/export (UI ready, export generates report)
```

### Flow 4: GIS Map View
```
1. User navigates to "GIS Map"
2. App fetches all farms and fields with coordinates
3. SVG-based map renders:
   - Farm markers (green circles) positioned by lat/lng
   - Field markers (blue squares) within farms
   - Grid overlay for spatial reference
4. User clicks a farm in sidebar or on map
5. Farm details panel expands:
   - Crop type, coordinates, area, owner
   - List of fields with area, crop, growth stage
```

### Flow 5: Farm & Field Management
```
1. User navigates to "Farms & Fields"
2. App fetches all farms and fields
3. Farm cards display: name, location, crop, area, field count
4. User can:
   a. Add Farm → modal form → saves to Supabase → card appears
   b. Add Field → modal form (selects parent farm) → saves → appears
   c. Expand farm → view all fields in that farm
   d. Delete farm/field → removes from Supabase → card disappears
```

### Flow 6: Report Generation
```
1. User navigates to "Reports"
2. App fetches existing reports and farms
3. Stats show: PDF count, CSV count, total reports
4. Reports table lists all with view/download/delete actions
5. User clicks "Generate Report":
   a. Modal opens with name, farm selector, format (PDF/CSV)
   b. App fetches latest predictions for summary
   c. Creates report record with summary JSON
   d. Report appears in table
```

## 3. Data Flow Diagram

```
                    ┌──────────────┐
                    │   User/Browser│
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  React State  │
                    │  (useState)   │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼─────┐ ┌───▼────┐ ┌────▼─────┐
       │ supabase   │ │analysis│ │ UI render│
       │ .from()    │ │Engine  │ │ (charts) │
       │ .select()  │ │        │ │          │
       │ .insert()  │ │        │ │          │
       │ .delete()  │ │        │ │          │
       └──────┬─────┘ └───┬────┘ └──────────┘
              │           │
              │     ┌─────▼──────┐
              │     │ Saves result│
              │     │ to Supabase│
              │     └─────┬──────┘
              │           │
       ┌──────▼───────────▼──────┐
       │    Supabase PostgreSQL   │
       │                          │
       │  farms, fields, images,  │
       │  predictions, diseases,  │
       │  health, yield, recs,    │
       │  reports                 │
       └──────────────────────────┘
```

## 4. State Management

The app uses React's built-in `useState` for all state. No external state library (Redux, Zustand) is needed because:

- Each page manages its own data fetching
- Data is fetched on mount via `useEffect`
- No cross-page shared state (each page re-fetches fresh data)
- Navigation state lives in `App.tsx` and is passed via props

## 5. Error Handling

- Loading states: Spinner shown while data fetches
- Empty states: Friendly messages with CTAs when no data exists
- Database errors: Supabase client returns `{ data: null, error }` - errors are silently handled (data stays empty)
- Analysis errors: Status badge shows "Error" state on image cards
