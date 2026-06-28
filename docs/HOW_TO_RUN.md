# AgriVision AI - How to Run the Project

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (version 18.0 or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version` (should show v18.x or higher)

2. **npm** (comes with Node.js)
   - Verify: `npm --version`

## Step 1: Install Dependencies

Open a terminal in the project root folder and run:

```bash
npm install
```

This installs all required packages:
- react, react-dom (UI framework)
- @supabase/supabase-js (database client)
- lucide-react (icons)
- vite, typescript, tailwindcss (dev tools)

## Step 2: Environment Setup

The Supabase credentials are pre-configured in the `.env` file. You do NOT need to set up a database manually.

If you want to use your own Supabase project, update `.env` with:

```
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Step 3: Run the Development Server

```bash
npm run dev
```

The server starts at `http://localhost:5173` (or the next available port).

Open this URL in your browser to see the application.

## Step 4: Build for Production

To create an optimized production build:

```bash
npm run build
```

The build output goes to the `dist/` folder.

To preview the production build:

```bash
npm run preview
```

## Step 5: Type Checking

To verify TypeScript types are correct:

```bash
npm run typecheck
```

## Available npm Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev server | `npm run dev` | Start Vite dev server with hot reload |
| Build | `npm run build` | Create production build in dist/ |
| Preview | `npm run preview` | Preview the production build locally |
| Type check | `npm run typecheck` | Run TypeScript compiler in check mode |
| Lint | `npm run lint` | Run ESLint on the codebase |

## Using the Application

### 1. Dashboard
- The landing page shows an overview of all your farms
- View stats, health trends, and recent recommendations
- Click "Analyze New Image" to jump to the upload page

### 2. Upload & Analyze
- Drag and drop crop images (JPG/PNG)
- Select a farm from the dropdown
- Click "Run Analysis" on each image (or "Analyze All")
- View AI results: crop type, health score, diseases, recommendations

### 3. Analytics
- View detailed charts: health trends, crop distribution, disease severity
- Browse the full predictions table

### 4. GIS Map
- See all farms plotted on a geographic map
- Click a farm to view its fields and details

### 5. Farms & Fields
- Add new farms with the "Add Farm" button
- Add fields to farms with the "Add Field" button
- Expand a farm to see its fields
- Delete farms or fields with the trash icon

### 6. Reports
- Click "Generate Report" to create a PDF or CSV report
- View, download, or delete reports from the table

## Troubleshooting

### "Cannot find module" errors
Run `npm install` again to ensure all dependencies are installed.

### Blank page / Supabase connection error
- Check that `.env` file exists and has valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Restart the dev server after changing `.env`

### Port already in use
Vite will automatically use the next available port. Check the terminal output for the correct URL.

### Build fails with TypeScript errors
Run `npm run typecheck` to see the specific errors, then fix them.

## Database Reset

If you want to reset the database to its initial state, the schema and seed data are applied via Supabase migrations. Contact your database administrator or re-run the migration scripts.
