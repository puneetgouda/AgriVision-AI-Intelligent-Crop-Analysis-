/*
# AgriVision AI - Complete Database Schema

## Overview
Creates all tables for the AgriVision AI crop intelligence platform.

## New Tables
1. `farms` - Farm records with location and metadata
2. `fields` - Individual fields belonging to farms with GeoJSON boundaries
3. `uploaded_images` - Images uploaded for analysis with coordinates
4. `predictions` - AI prediction results per image
5. `disease_results` - Disease detection details per prediction
6. `crop_health` - Crop health scores and nutrient/water stress data
7. `yield_predictions` - Yield prediction records
8. `recommendations` - AI-generated actionable recommendations
9. `reports` - Generated PDF/CSV report records

## Security
- RLS enabled on all tables
- Public read/write (anon + authenticated) since no auth is required for this platform
- Intentionally shared/public data for demonstration purposes
*/

-- Farms table
CREATE TABLE IF NOT EXISTS farms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text,
  total_area_ha numeric(10,2),
  latitude numeric(10,6),
  longitude numeric(10,6),
  crop_type text,
  owner_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE farms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_farms" ON farms;
CREATE POLICY "anon_select_farms" ON farms FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_farms" ON farms;
CREATE POLICY "anon_insert_farms" ON farms FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_farms" ON farms;
CREATE POLICY "anon_update_farms" ON farms FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_farms" ON farms;
CREATE POLICY "anon_delete_farms" ON farms FOR DELETE TO anon, authenticated USING (true);

-- Fields table
CREATE TABLE IF NOT EXISTS fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id uuid REFERENCES farms(id) ON DELETE CASCADE,
  name text NOT NULL,
  area_ha numeric(10,2),
  crop_type text,
  growth_stage text,
  soil_type text,
  latitude numeric(10,6),
  longitude numeric(10,6),
  geojson jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE fields ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_fields" ON fields;
CREATE POLICY "anon_select_fields" ON fields FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_fields" ON fields;
CREATE POLICY "anon_insert_fields" ON fields FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_fields" ON fields;
CREATE POLICY "anon_update_fields" ON fields FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_fields" ON fields;
CREATE POLICY "anon_delete_fields" ON fields FOR DELETE TO anon, authenticated USING (true);

-- Uploaded images table
CREATE TABLE IF NOT EXISTS uploaded_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  field_id uuid REFERENCES fields(id) ON DELETE SET NULL,
  farm_id uuid REFERENCES farms(id) ON DELETE SET NULL,
  filename text NOT NULL,
  original_name text,
  file_size_kb numeric(10,2),
  image_url text,
  latitude numeric(10,6),
  longitude numeric(10,6),
  captured_at timestamptz,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE uploaded_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_images" ON uploaded_images;
CREATE POLICY "anon_select_images" ON uploaded_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_images" ON uploaded_images;
CREATE POLICY "anon_insert_images" ON uploaded_images FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_images" ON uploaded_images;
CREATE POLICY "anon_update_images" ON uploaded_images FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_images" ON uploaded_images;
CREATE POLICY "anon_delete_images" ON uploaded_images FOR DELETE TO anon, authenticated USING (true);

-- Predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_id uuid REFERENCES uploaded_images(id) ON DELETE CASCADE,
  crop_type text,
  growth_stage text,
  confidence_score numeric(5,2),
  overall_health_score numeric(5,2),
  ndvi_estimate numeric(5,4),
  green_coverage_pct numeric(5,2),
  weed_detected boolean DEFAULT false,
  weed_coverage_pct numeric(5,2),
  processing_time_ms integer,
  model_version text DEFAULT 'v1.0',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_predictions" ON predictions;
CREATE POLICY "anon_select_predictions" ON predictions FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_predictions" ON predictions;
CREATE POLICY "anon_insert_predictions" ON predictions FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_predictions" ON predictions;
CREATE POLICY "anon_update_predictions" ON predictions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_predictions" ON predictions;
CREATE POLICY "anon_delete_predictions" ON predictions FOR DELETE TO anon, authenticated USING (true);

-- Disease results table
CREATE TABLE IF NOT EXISTS disease_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid REFERENCES predictions(id) ON DELETE CASCADE,
  disease_name text,
  severity text CHECK (severity IN ('none', 'low', 'medium', 'high', 'critical')),
  confidence numeric(5,2),
  affected_area_pct numeric(5,2),
  bounding_boxes jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE disease_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_disease" ON disease_results;
CREATE POLICY "anon_select_disease" ON disease_results FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_disease" ON disease_results;
CREATE POLICY "anon_insert_disease" ON disease_results FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_disease" ON disease_results;
CREATE POLICY "anon_update_disease" ON disease_results FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_disease" ON disease_results;
CREATE POLICY "anon_delete_disease" ON disease_results FOR DELETE TO anon, authenticated USING (true);

-- Crop health table
CREATE TABLE IF NOT EXISTS crop_health (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid REFERENCES predictions(id) ON DELETE CASCADE,
  health_score numeric(5,2),
  nitrogen_level text CHECK (nitrogen_level IN ('deficient', 'low', 'optimal', 'excess')),
  potassium_level text CHECK (potassium_level IN ('deficient', 'low', 'optimal', 'excess')),
  phosphorus_level text CHECK (phosphorus_level IN ('deficient', 'low', 'optimal', 'excess')),
  water_stress_level text CHECK (water_stress_level IN ('none', 'mild', 'moderate', 'severe')),
  irrigation_needed boolean DEFAULT false,
  chlorophyll_index numeric(5,2),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crop_health ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_health" ON crop_health;
CREATE POLICY "anon_select_health" ON crop_health FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_health" ON crop_health;
CREATE POLICY "anon_insert_health" ON crop_health FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_health" ON crop_health;
CREATE POLICY "anon_update_health" ON crop_health FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_health" ON crop_health;
CREATE POLICY "anon_delete_health" ON crop_health FOR DELETE TO anon, authenticated USING (true);

-- Yield predictions table
CREATE TABLE IF NOT EXISTS yield_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  field_id uuid REFERENCES fields(id) ON DELETE SET NULL,
  prediction_id uuid REFERENCES predictions(id) ON DELETE SET NULL,
  predicted_yield_kg_ha numeric(10,2),
  yield_confidence numeric(5,2),
  estimated_harvest_date date,
  baseline_yield_kg_ha numeric(10,2),
  yield_variance_pct numeric(5,2),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE yield_predictions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_yield" ON yield_predictions;
CREATE POLICY "anon_select_yield" ON yield_predictions FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_yield" ON yield_predictions;
CREATE POLICY "anon_insert_yield" ON yield_predictions FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_yield" ON yield_predictions;
CREATE POLICY "anon_update_yield" ON yield_predictions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_yield" ON yield_predictions;
CREATE POLICY "anon_delete_yield" ON yield_predictions FOR DELETE TO anon, authenticated USING (true);

-- Recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid REFERENCES predictions(id) ON DELETE CASCADE,
  field_id uuid REFERENCES fields(id) ON DELETE SET NULL,
  category text CHECK (category IN ('irrigation', 'fertilization', 'pest_control', 'harvest', 'general')),
  priority text CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
  title text NOT NULL,
  description text,
  action_required boolean DEFAULT false,
  resolved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_recommendations" ON recommendations;
CREATE POLICY "anon_select_recommendations" ON recommendations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_recommendations" ON recommendations;
CREATE POLICY "anon_insert_recommendations" ON recommendations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_recommendations" ON recommendations;
CREATE POLICY "anon_update_recommendations" ON recommendations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_recommendations" ON recommendations;
CREATE POLICY "anon_delete_recommendations" ON recommendations FOR DELETE TO anon, authenticated USING (true);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id uuid REFERENCES farms(id) ON DELETE SET NULL,
  field_id uuid REFERENCES fields(id) ON DELETE SET NULL,
  report_type text CHECK (report_type IN ('pdf', 'csv')) DEFAULT 'pdf',
  report_name text NOT NULL,
  summary jsonb,
  file_url text,
  generated_at timestamptz DEFAULT now()
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_reports" ON reports;
CREATE POLICY "anon_select_reports" ON reports FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_reports" ON reports;
CREATE POLICY "anon_insert_reports" ON reports FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_reports" ON reports;
CREATE POLICY "anon_update_reports" ON reports FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_reports" ON reports;
CREATE POLICY "anon_delete_reports" ON reports FOR DELETE TO anon, authenticated USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_fields_farm_id ON fields(farm_id);
CREATE INDEX IF NOT EXISTS idx_images_field_id ON uploaded_images(field_id);
CREATE INDEX IF NOT EXISTS idx_images_farm_id ON uploaded_images(farm_id);
CREATE INDEX IF NOT EXISTS idx_predictions_image_id ON predictions(image_id);
CREATE INDEX IF NOT EXISTS idx_disease_prediction_id ON disease_results(prediction_id);
CREATE INDEX IF NOT EXISTS idx_health_prediction_id ON crop_health(prediction_id);
CREATE INDEX IF NOT EXISTS idx_yield_field_id ON yield_predictions(field_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_prediction_id ON recommendations(prediction_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_field_id ON recommendations(field_id);
CREATE INDEX IF NOT EXISTS idx_reports_farm_id ON reports(farm_id);
