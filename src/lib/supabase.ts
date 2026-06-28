import { createClient } from '@supabase/supabase-js';
import { MockBuilder } from './mockDatabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const rawSupabase = createClient(supabaseUrl, supabaseAnonKey);

export const supabase = new Proxy(rawSupabase, {
  get(target, prop, receiver) {
    if (typeof window !== 'undefined' && localStorage.getItem('agrivision_demo_mode') === 'true') {
      if (prop === 'from') {
        return (table: string) => new MockBuilder(table);
      }
      if (prop === 'channel') {
        return () => ({
          on: function() { return this; },
          subscribe: function() { return this; },
          unsubscribe: function() {}
        });
      }
    }
    return Reflect.get(target, prop, receiver);
  }
}) as typeof rawSupabase;

export type Farm = {
  id: string;
  name: string;
  location: string | null;
  total_area_ha: number | null;
  latitude: number | null;
  longitude: number | null;
  crop_type: string | null;
  owner_name: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Field = {
  id: string;
  farm_id: string | null;
  name: string;
  area_ha: number | null;
  crop_type: string | null;
  growth_stage: string | null;
  soil_type: string | null;
  latitude: number | null;
  longitude: number | null;
  geojson: unknown;
  created_at: string;
  updated_at: string;
};

export type UploadedImage = {
  id: string;
  field_id: string | null;
  farm_id: string | null;
  filename: string;
  original_name: string | null;
  file_size_kb: number | null;
  image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  captured_at: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
};

export type Prediction = {
  id: string;
  image_id: string;
  crop_type: string | null;
  growth_stage: string | null;
  confidence_score: number | null;
  overall_health_score: number | null;
  ndvi_estimate: number | null;
  green_coverage_pct: number | null;
  weed_detected: boolean;
  weed_coverage_pct: number | null;
  processing_time_ms: number | null;
  model_version: string;
  created_at: string;
};

export type DiseaseResult = {
  id: string;
  prediction_id: string;
  disease_name: string | null;
  severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
  confidence: number | null;
  affected_area_pct: number | null;
  bounding_boxes: unknown;
  created_at: string;
};

export type CropHealth = {
  id: string;
  prediction_id: string;
  health_score: number | null;
  nitrogen_level: string | null;
  potassium_level: string | null;
  phosphorus_level: string | null;
  water_stress_level: string | null;
  irrigation_needed: boolean;
  chlorophyll_index: number | null;
  created_at: string;
};

export type YieldPrediction = {
  id: string;
  field_id: string | null;
  prediction_id: string | null;
  predicted_yield_kg_ha: number | null;
  yield_confidence: number | null;
  estimated_harvest_date: string | null;
  baseline_yield_kg_ha: number | null;
  yield_variance_pct: number | null;
  created_at: string;
};

export type Recommendation = {
  id: string;
  prediction_id: string | null;
  field_id: string | null;
  category: 'irrigation' | 'fertilization' | 'pest_control' | 'harvest' | 'general';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  description: string | null;
  action_required: boolean;
  resolved: boolean;
  created_at: string;
};

export type Report = {
  id: string;
  farm_id: string | null;
  field_id: string | null;
  report_type: 'pdf' | 'csv';
  report_name: string;
  summary: unknown;
  file_url: string | null;
  generated_at: string;
};
