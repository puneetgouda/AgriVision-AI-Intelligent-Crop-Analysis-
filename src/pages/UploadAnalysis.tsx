import { useState, useRef, useCallback, useEffect } from 'react';
import {
  UploadCloud,
  Image as ImageIcon,
  FileImage,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sprout,
  Droplets,
  Bug,
  TrendingUp,
  Activity,
  Leaf,
  Zap,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Farm } from '../lib/supabase';
import { analyzeImage } from '../lib/analysisEngine';
import { Badge, ProgressBar } from '../components/ui';
import { Gauge } from '../components/charts';

type UploadItem = {
  file: File;
  preview: string;
  status: 'pending' | 'analyzing' | 'done' | 'error';
  result?: ReturnType<typeof analyzeImage>;
  error?: string;
};

export default function UploadAnalysis() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<string>('');
  const [items, setItems] = useState<UploadItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Load farms on component mount
  useEffect(() => {
    supabase.from('farms').select('*').then(({ data }) => {
      setFarms(data || []);
      if (data && data.length > 0) setSelectedFarm(data[0].id);
    });
  }, []);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    const newItems: UploadItem[] = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        status: 'pending' as const,
      }));
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const analyzeOne = async (index: number) => {
    try {
      setItems((prev) =>
        prev.map((it, i) => (i === index ? { ...it, status: 'analyzing' } : it))
      );

      // Get the current item (using callback to avoid closure issues)
      const currentItem = items[index];
      if (!currentItem) throw new Error('Item not found');

      // Simulate processing time
      await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1500));

      // Run ML analysis with seeded random (same filename = same result)
      console.log(`[Analysis] Analyzing image: ${currentItem.file.name}`);
      const result = analyzeImage(currentItem.file.name);
      console.log(`[Analysis] Got result:`, {
        crop: result.crop_type,
        health: result.overall_health_score,
        diseases: result.diseases.length,
      });

      // Save uploaded image
      const farm = farms.find((f) => f.id === selectedFarm);
      console.log(`[Analysis] Saving image to DB...`);
      const { data: imgData, error: imgError } = await supabase
        .from('uploaded_images')
        .insert({
          filename: currentItem.file.name,
          original_name: currentItem.file.name,
          file_size_kb: Math.round(currentItem.file.size / 1024),
          farm_id: selectedFarm || null,
          latitude: farm?.latitude || null,
          longitude: farm?.longitude || null,
          captured_at: new Date().toISOString(),
          status: 'completed',
        })
        .select()
        .single();

      if (imgError) {
        console.error('[Analysis] Error saving image:', imgError);
        throw imgError;
      }

      if (!imgData) throw new Error('No image data returned');
      console.log(`[Analysis] Image saved with ID: ${imgData.id}`);

      // Save predictions
      console.log(`[Analysis] Saving predictions...`);
      const { data: predData, error: predError } = await supabase
        .from('predictions')
        .insert({
          image_id: imgData.id,
          crop_type: result.crop_type,
          growth_stage: result.growth_stage,
          confidence_score: result.confidence_score,
          overall_health_score: result.overall_health_score,
          ndvi_estimate: result.ndvi_estimate,
          green_coverage_pct: result.green_coverage_pct,
          weed_detected: result.weed_detected,
          weed_coverage_pct: result.weed_coverage_pct,
          processing_time_ms: result.processing_time_ms,
        })
        .select()
        .single();

      if (predError) {
        console.error('[Analysis] Error saving predictions:', predError);
        throw predError;
      }

      if (!predData) throw new Error('No prediction data returned');
      console.log(`[Analysis] Prediction saved with ID: ${predData.id}`);

      // Save disease results
      if (result.diseases.length > 0) {
        console.log(`[Analysis] Saving ${result.diseases.length} diseases...`);
        for (const d of result.diseases) {
          const { error: diseaseError } = await supabase.from('disease_results').insert({
            prediction_id: predData.id,
            disease_name: d.disease_name,
            severity: d.severity,
            confidence: d.confidence,
            affected_area_pct: d.affected_area_pct,
          });
          if (diseaseError) console.error('[Analysis] Disease save error:', diseaseError);
        }
      }

      // Save crop health
      console.log(`[Analysis] Saving crop health...`);
      const { error: healthError } = await supabase.from('crop_health').insert({
        prediction_id: predData.id,
        health_score: result.health.health_score,
        nitrogen_level: result.health.nitrogen_level,
        potassium_level: result.health.potassium_level,
        phosphorus_level: result.health.phosphorus_level,
        water_stress_level: result.health.water_stress_level,
        irrigation_needed: result.health.irrigation_needed,
        chlorophyll_index: result.health.chlorophyll_index,
      });
      if (healthError) console.error('[Analysis] Health save error:', healthError);

      // Save recommendations
      if (result.recommendations.length > 0) {
        console.log(`[Analysis] Saving ${result.recommendations.length} recommendations...`);
        for (const rec of result.recommendations) {
          const { error: recError } = await supabase.from('recommendations').insert({
            prediction_id: predData.id,
            farm_id: selectedFarm || null,
            category: rec.category,
            priority: rec.priority,
            title: rec.title,
            description: rec.description,
            action_required: rec.priority === 'urgent' || rec.priority === 'high',
          });
          if (recError) console.error('[Analysis] Recommendation save error:', recError);
        }
      }

      console.log(`[Analysis] Complete! All data saved for: ${currentItem.file.name}`);

      setItems((prev) =>
        prev.map((it, i) => (i === index ? { ...it, status: 'done', result } : it))
      );
    } catch (error) {
      console.error(`[Analysis] Error analyzing item ${index}:`, error);
      setItems((prev) =>
        prev.map((it, i) => (i === index ? { ...it, status: 'error', error: String(error) } : it))
      );
    }
  };

  const analyzeAll = async () => {
    console.log(`[Upload] Starting analysis of ${items.length} items...`);
    for (let i = 0; i < items.length; i++) {
      if (items[i].status === 'pending') {
        console.log(`[Upload] Analyzing item ${i + 1}/${items.length}`);
        await analyzeOne(i);
      }
    }
    console.log(`[Upload] All analyses complete!`);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Upload zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`card p-8 border-2 border-dashed transition-all duration-300 ${
          dragging ? 'border-brand-500 bg-brand-50 scale-[1.01]' : 'border-gray-200'
        }`}
      >
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <UploadCloud className="w-8 h-8 text-white" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-1">Upload Crop Images</h3>
          <p className="text-sm text-gray-500 mb-4">
            Drag and drop or click to browse. JPG, PNG up to 10MB each.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button onClick={() => fileRef.current?.click()} className="btn-primary">
            <FileImage className="w-4 h-4" /> Select Images
          </button>
        </div>
      </div>

      {/* Farm selector */}
      {farms.length > 0 && (
        <div className="card p-4 flex items-center gap-4">
          <Sprout className="w-5 h-5 text-brand-600" />
          <label className="text-sm font-medium text-gray-700">Assign to Farm:</label>
          <select
            value={selectedFarm}
            onChange={(e) => setSelectedFarm(e.target.value)}
            className="input-field max-w-xs"
          >
            {farms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} - {f.crop_type}
              </option>
            ))}
          </select>
          {items.some((i) => i.status === 'pending') && (
            <button onClick={analyzeAll} className="btn-primary ml-auto">
              <Zap className="w-4 h-4" /> Analyze All ({items.filter((i) => i.status === 'pending').length})
            </button>
          )}
        </div>
      )}

      {/* Upload items grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="relative h-48 bg-gray-100">
                <img src={item.preview} alt={item.file.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => removeItem(i)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2 left-2">
                  {item.status === 'pending' && <Badge variant="neutral">Pending</Badge>}
                  {item.status === 'analyzing' && (
                    <Badge variant="info">
                      <Loader2 className="w-3 h-3 animate-spin" /> Analyzing...
                    </Badge>
                  )}
                  {item.status === 'done' && (
                    <Badge variant="success">
                      <CheckCircle2 className="w-3 h-3" /> Completed
                    </Badge>
                  )}
                  {item.status === 'error' && (
                    <Badge variant="danger">
                      <AlertCircle className="w-3 h-3" /> Error
                    </Badge>
                  )}
                </div>
              </div>

              <div className="p-4">
                <p className="text-sm font-medium text-gray-900 truncate mb-1">{item.file.name}</p>
                <p className="text-xs text-gray-400 mb-3">
                  {(item.file.size / 1024).toFixed(0)} KB
                </p>

                {item.status === 'pending' && (
                  <button onClick={() => analyzeOne(i)} className="btn-primary w-full justify-center">
                    <Zap className="w-4 h-4" /> Run Analysis
                  </button>
                )}

                {item.status === 'analyzing' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                      Running AI model...
                    </div>
                    <ProgressBar value={65} color="bg-brand-500" />
                  </div>
                )}

                {item.status === 'done' && item.result && (
                  <div className="space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-brand-600" />
                        <span className="text-sm font-semibold">{item.result.crop_type}</span>
                      </div>
                      <Badge variant="success">{item.result.confidence_score}% confident</Badge>
                    </div>
                    <p className="text-xs text-gray-500">Stage: {item.result.growth_stage}</p>

                    <div className="flex justify-center py-2">
                      <Gauge
                        value={item.result.overall_health_score}
                        label="Health Score"
                        color={
                          item.result.overall_health_score > 70
                            ? '#16a34a'
                            : item.result.overall_health_score > 50
                            ? '#f59e0b'
                            : '#ef4444'
                        }
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-500">NDVI</span>
                        <p className="font-semibold">{item.result.ndvi_estimate.toFixed(2)}</p>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-500">Green Cover</span>
                        <p className="font-semibold">{item.result.green_coverage_pct}%</p>
                      </div>
                    </div>

                    {item.result.diseases.filter((d) => d.severity !== 'none').length > 0 && (
                      <div className="p-2 bg-red-50 rounded-lg">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Bug className="w-3.5 h-3.5 text-red-500" />
                          <span className="text-xs font-semibold text-red-700">Diseases Detected</span>
                        </div>
                        {item.result.diseases
                          .filter((d) => d.severity !== 'none')
                          .map((d, j) => (
                            <p key={j} className="text-xs text-red-600">
                              {d.disease_name} ({d.severity})
                            </p>
                          ))}
                      </div>
                    )}

                    {item.result.recommendations.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-gray-700">Recommendations:</p>
                        {item.result.recommendations.slice(0, 3).map((r, j) => {
                          const icons: Record<string, typeof Droplets> = {
                            irrigation: Droplets,
                            fertilization: Sprout,
                            pest_control: Bug,
                            harvest: TrendingUp,
                            general: Activity,
                          };
                          const Icon = icons[r.category] || Activity;
                          return (
                            <div key={j} className="flex items-start gap-2 text-xs">
                              <Icon className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-600">{r.title}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 && (
        <div className="card p-12 text-center">
          <ImageIcon className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">No images uploaded yet. Start by selecting images above.</p>
        </div>
      )}
    </div>
  );
}
