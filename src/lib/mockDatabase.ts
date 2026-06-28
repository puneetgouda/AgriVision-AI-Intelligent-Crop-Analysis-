// Mock Database and Query Builder for AgriVision Demo Mode

const SEED_FARMS = [
  {
    id: 'farm-1',
    name: 'Golden Valley Organics',
    location: 'Salinas Valley, CA',
    total_area_ha: 120,
    latitude: 36.6777,
    longitude: -121.6555,
    crop_type: 'Lettuce',
    owner_name: 'Guest Farmer',
    user_id: 'demo-user-id',
    created_at: '2026-06-20T08:00:00.000Z',
    updated_at: '2026-06-20T08:00:00.000Z'
  },
  {
    id: 'farm-2',
    name: 'Sunny Hills Vineyards',
    location: 'Napa Valley, CA',
    total_area_ha: 85,
    latitude: 38.2975,
    longitude: -122.2869,
    crop_type: 'Grapes',
    owner_name: 'Guest Farmer',
    user_id: 'demo-user-id',
    created_at: '2026-06-21T09:30:00.000Z',
    updated_at: '2026-06-21T09:30:00.000Z'
  }
];

const SEED_FIELDS = [
  {
    id: 'field-1',
    farm_id: 'farm-1',
    name: 'Lettuce Block A',
    area_ha: 45,
    crop_type: 'Lettuce',
    growth_stage: 'Vegetative',
    soil_type: 'Clay Loam',
    latitude: 36.6785,
    longitude: -121.6565,
    geojson: null,
    created_at: '2026-06-20T08:15:00.000Z',
    updated_at: '2026-06-20T08:15:00.000Z'
  },
  {
    id: 'field-2',
    farm_id: 'farm-1',
    name: 'Spinach Block B',
    area_ha: 35,
    crop_type: 'Spinach',
    growth_stage: 'Emergence',
    soil_type: 'Sandy Loam',
    latitude: 36.6765,
    longitude: -121.6545,
    geojson: null,
    created_at: '2026-06-20T08:20:00.000Z',
    updated_at: '2026-06-20T08:20:00.000Z'
  },
  {
    id: 'field-3',
    farm_id: 'farm-2',
    name: 'Cabernet Sauvignon Vines',
    area_ha: 60,
    crop_type: 'Grapes',
    growth_stage: 'Flowering',
    soil_type: 'Gravelly Loam',
    latitude: 38.2980,
    longitude: -122.2875,
    geojson: null,
    created_at: '2026-06-21T09:45:00.000Z',
    updated_at: '2026-06-21T09:45:00.000Z'
  }
];

const SEED_IMAGES = [
  {
    id: 'img-1',
    field_id: 'field-1',
    farm_id: 'farm-1',
    filename: 'lettuce_healthy.jpg',
    original_name: 'lettuce_healthy.jpg',
    file_size_kb: 1204,
    image_url: 'https://images.unsplash.com/photo-1550147760-44c9966d6bc7?auto=format&fit=crop&q=80&w=800',
    latitude: 36.6785,
    longitude: -121.6565,
    captured_at: '2026-06-27T10:00:00.000Z',
    status: 'completed',
    created_at: '2026-06-27T10:00:00.000Z'
  },
  {
    id: 'img-2',
    field_id: 'field-2',
    farm_id: 'farm-1',
    filename: 'spinach_nitrogen_def.jpg',
    original_name: 'spinach_nitrogen_def.jpg',
    file_size_kb: 985,
    image_url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=800',
    latitude: 36.6765,
    longitude: -121.6545,
    captured_at: '2026-06-27T11:30:00.000Z',
    status: 'completed',
    created_at: '2026-06-27T11:30:00.000Z'
  }
];

const SEED_PREDICTIONS = [
  {
    id: 'pred-1',
    image_id: 'img-1',
    crop_type: 'Lettuce',
    growth_stage: 'Vegetative',
    confidence_score: 96.5,
    overall_health_score: 88,
    ndvi_estimate: 0.76,
    green_coverage_pct: 92.4,
    weed_detected: false,
    weed_coverage_pct: 0,
    processing_time_ms: 1420,
    model_version: 'AgriVision-v2.1-ResNet',
    created_at: '2026-06-27T10:00:05.000Z'
  },
  {
    id: 'pred-2',
    image_id: 'img-2',
    crop_type: 'Spinach',
    growth_stage: 'Emergence',
    confidence_score: 92.1,
    overall_health_score: 64,
    ndvi_estimate: 0.45,
    green_coverage_pct: 68.2,
    weed_detected: true,
    weed_coverage_pct: 12.5,
    processing_time_ms: 1650,
    model_version: 'AgriVision-v2.1-ResNet',
    created_at: '2026-06-27T11:30:06.000Z'
  }
];

const SEED_HEALTH = [
  {
    id: 'health-1',
    prediction_id: 'pred-1',
    health_score: 88,
    nitrogen_level: 'Optimal',
    potassium_level: 'Optimal',
    phosphorus_level: 'Optimal',
    water_stress_level: 'Low',
    irrigation_needed: false,
    chlorophyll_index: 42.1,
    created_at: '2026-06-27T10:00:06.000Z'
  },
  {
    id: 'health-2',
    prediction_id: 'pred-2',
    health_score: 64,
    nitrogen_level: 'Low',
    potassium_level: 'Optimal',
    phosphorus_level: 'Low',
    water_stress_level: 'Medium',
    irrigation_needed: true,
    chlorophyll_index: 28.4,
    created_at: '2026-06-27T11:30:07.000Z'
  }
];

const SEED_DISEASES = [
  {
    id: 'disease-1',
    prediction_id: 'pred-1',
    disease_name: 'None',
    severity: 'none',
    confidence: 99.8,
    affected_area_pct: 0,
    bounding_boxes: null,
    created_at: '2026-06-27T10:00:06.000Z'
  },
  {
    id: 'disease-2',
    prediction_id: 'pred-2',
    disease_name: 'Downy Mildew',
    severity: 'medium',
    confidence: 85.4,
    affected_area_pct: 8.5,
    bounding_boxes: null,
    created_at: '2026-06-27T11:30:07.000Z'
  }
];

const SEED_RECOMMENDATIONS = [
  {
    id: 'rec-1',
    prediction_id: 'pred-2',
    field_id: 'field-2',
    category: 'fertilization',
    priority: 'high',
    title: 'Apply Nitrogen-Rich Fertilizer',
    description: 'Leaf analysis indicates low nitrogen levels. Apply 150 lbs/acre of UAN-32 or equivalent organic fertilizer to support vegetative growth.',
    action_required: true,
    resolved: false,
    created_at: '2026-06-27T11:30:08.000Z'
  },
  {
    id: 'rec-2',
    prediction_id: 'pred-2',
    field_id: 'field-2',
    category: 'pest_control',
    priority: 'urgent',
    title: 'Fungicide Spray for Downy Mildew',
    description: 'Downy mildew detected in Spinach Block B. Apply copper-based fungicide immediately to prevent spore dispersal.',
    action_required: true,
    resolved: false,
    created_at: '2026-06-27T11:31:00.000Z'
  },
  {
    id: 'rec-3',
    prediction_id: 'pred-1',
    field_id: 'field-1',
    category: 'general',
    priority: 'low',
    title: 'Growth Stage Verified',
    description: 'Lettuce Block A verified in vegetative stage. Growth rate is on schedule for mid-July harvest.',
    action_required: false,
    resolved: true,
    created_at: '2026-06-27T10:01:00.000Z'
  }
];

const SEED_REPORTS = [
  {
    id: 'rep-1',
    farm_id: 'farm-1',
    field_id: 'field-1',
    report_type: 'pdf',
    report_name: 'Golden Valley Organics - June 2026 Report',
    summary: { overview: 'Excellent overall crop health with minor weeds detected.' },
    file_url: '#',
    generated_at: '2026-06-25T17:00:00.000Z'
  }
];

const DEFAULT_SEEDS: Record<string, any[]> = {
  farms: SEED_FARMS,
  fields: SEED_FIELDS,
  uploaded_images: SEED_IMAGES,
  predictions: SEED_PREDICTIONS,
  crop_health: SEED_HEALTH,
  disease_results: SEED_DISEASES,
  recommendations: SEED_RECOMMENDATIONS,
  reports: SEED_REPORTS,
  yield_predictions: []
};

// Helper function to read from LocalStorage or seed if not present
function getMockData(table: string): any[] {
  const key = `agrivision_mock_${table}`;
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // Fallback
    }
  }
  
  const seed = DEFAULT_SEEDS[table] || [];
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

// Helper to write mock data back to local storage
function saveMockData(table: string, data: any[]) {
  const key = `agrivision_mock_${table}`;
  localStorage.setItem(key, JSON.stringify(data));
}

// Generate unique ID
function generateId(): string {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export class MockBuilder {
  private table: string;
  private filters: Array<(item: any) => boolean> = [];
  private limitNum: number | null = null;
  private sortField: string | null = null;
  private sortAscending: boolean = true;
  private action: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private actionData: any = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns: string = '*') {
    this.action = 'select';
    return this;
  }

  insert(data: any | any[]) {
    this.action = 'insert';
    this.actionData = data;
    return this;
  }

  update(data: any) {
    this.action = 'update';
    this.actionData = data;
    return this;
  }

  delete() {
    this.action = 'delete';
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push(item => item[column] === value);
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push(item => item[column] !== value);
    return this;
  }

  order(column: string, { ascending = true } = {}) {
    this.sortField = column;
    this.sortAscending = ascending;
    return this;
  }

  limit(num: number) {
    this.limitNum = num;
    return this;
  }

  async execute() {
    let items = getMockData(this.table);

    if (this.action === 'select') {
      // Filter items
      for (const filter of this.filters) {
        items = items.filter(filter);
      }
      
      // Sort items
      if (this.sortField) {
        items = [...items].sort((a, b) => {
          const valA = a[this.sortField!];
          const valB = b[this.sortField!];
          if (valA === valB) return 0;
          if (valA === null || valA === undefined) return 1;
          if (valB === null || valB === undefined) return -1;
          
          let comparison = 0;
          if (typeof valA === 'string' && typeof valB === 'string') {
            comparison = valA.localeCompare(valB);
          } else {
            comparison = valA < valB ? -1 : 1;
          }
          return this.sortAscending ? comparison : -comparison;
        });
      }

      // Limit items
      if (this.limitNum !== null) {
        items = items.slice(0, this.limitNum);
      }

      return { data: items, error: null };
    }

    if (this.action === 'insert') {
      const rowsToInsert = Array.isArray(this.actionData) ? this.actionData : [this.actionData];
      const insertedRows = rowsToInsert.map(row => ({
        id: generateId(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...row
      }));

      const newItems = [...items, ...insertedRows];
      saveMockData(this.table, newItems);
      
      // Return single object if input was single object, otherwise array
      return { 
        data: Array.isArray(this.actionData) ? insertedRows : insertedRows[0], 
        error: null 
      };
    }

    if (this.action === 'update') {
      let updatedRows: any[] = [];
      const newItems = items.map(item => {
        const matches = this.filters.every(filter => filter(item));
        if (matches) {
          const updated = {
            ...item,
            ...this.actionData,
            updated_at: new Date().toISOString()
          };
          updatedRows.push(updated);
          return updated;
        }
        return item;
      });

      saveMockData(this.table, newItems);
      return { data: updatedRows, error: null };
    }

    if (this.action === 'delete') {
      // Items that match filters are deleted, others are kept
      const itemsToKeep = items.filter(item => !this.filters.every(filter => filter(item)));
      const itemsDeleted = items.filter(item => this.filters.every(filter => filter(item)));

      saveMockData(this.table, itemsToKeep);
      return { data: itemsDeleted, error: null };
    }

    return { data: null, error: { message: 'Unsupported mock database action' } };
  }

  // Thenable interface so await/Promise chaining works
  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    return this.execute().then(onfulfilled, onrejected);
  }
}
