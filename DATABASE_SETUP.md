# 🚀 AgriVision Database Setup Guide

## Problem
The Supabase database tables haven't been created yet. You're getting this error:
```
Could not find the table 'public.uploaded_images' in the schema cache
```

## Solution: Apply Migrations to Supabase

### Option 1: Manual Setup via Supabase Dashboard (EASIEST)

1. **Go to Supabase Dashboard**
   - Open: https://app.supabase.com/
   - Select your project: `aszzmtuqqqkngtopkovy`

2. **Open SQL Editor**
   - Left sidebar → Click "SQL Editor"
   - Click "New Query"

3. **Copy and Paste the Setup SQL**
   - Copy the entire contents of `supabase/migrations/20260627064040_agrivision_schema.sql`
   - Paste into the SQL editor
   - Click "Run" button (or Ctrl+Enter)
   - **Wait for completion** (this creates all tables with 5000+ lines of SQL)

4. **Run Second Migration**
   - Copy contents of `supabase/migrations/20260627070213_add_user_ownership.sql`
   - Paste into a NEW query
   - Click "Run"

5. **Verify Success**
   - You should see no errors
   - In SQL Editor, run this query to verify:
   ```sql
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public'
   ORDER BY table_name;
   ```
   - You should see these tables:
     - crop_health
     - disease_results
     - farms
     - fields
     - predictions
     - recommendations
     - reports
     - uploaded_images
     - yield_predictions

6. **Done!** Return to AgriVision and reload the page

---

### Option 2: Using Supabase CLI

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref aszzmtuqqqkngtopkovy

# Apply migrations
supabase migration up

# Verify
supabase migration list
```

---

### Option 3: Manual SQL Commands (If CLI doesn't work)

Execute these SQL files in your Supabase SQL editor in order:

1. First: `supabase/migrations/20260627064040_agrivision_schema.sql`
2. Then: `supabase/migrations/20260627070213_add_user_ownership.sql`

---

## After Setup

Once tables are created:

1. **Reload the application**
   ```
   http://localhost:5174/
   ```

2. **Test Image Analysis**
   - Go to "Upload & Analyze"
   - Select an image
   - Click analyze
   - Results should now save to database

3. **View in Dashboard**
   - Results auto-appear within 8 seconds
   - Or manually refresh to see them immediately

---

## Troubleshooting

### Still getting "Could not find table" error?
- Check that migrations ran without errors in Supabase SQL Editor
- Look for red error messages in the SQL editor output
- Verify table names are correct (use the SELECT query above)

### Migrations failed to run?
- Check for SQL syntax errors in the migration files
- Try running just the CREATE TABLE statements first, then policies
- Contact Supabase support if issues persist

### Tables exist but still getting errors?
- Clear browser cache (Ctrl+Shift+Delete)
- Reload the application
- Check browser console for different errors
- Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env

---

## What Gets Created

The migrations create a complete agricultural analysis system with:

- **farms**: Farm location and metadata
- **fields**: Individual field data within farms
- **uploaded_images**: Image metadata from uploads
- **predictions**: AI crop analysis results
- **disease_results**: Disease detection details
- **crop_health**: Nutrient/water/health scores
- **recommendations**: AI-generated action items
- **reports**: Generated analysis reports
- **yield_predictions**: Yield forecast data

All tables have Row-Level Security (RLS) enabled with public read/write access for demo mode.

---

## Next Steps After Setup

1. ✅ Database tables created
2. ✅ Reload the web app
3. ✅ Upload an image for analysis
4. ✅ Check dashboard for results (within 8 seconds auto-refresh)
5. ✅ Upload same image again - verify identical predictions (seeded random ML)
