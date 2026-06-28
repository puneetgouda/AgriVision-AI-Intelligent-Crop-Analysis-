import { useEffect, useState, useRef, useMemo } from 'react';
import { 
  MapPin, 
  Sprout, 
  Layers, 
  Plus, 
  Minus, 
  Crosshair, 
  Satellite, 
  Mountain, 
  Navigation, 
  Loader2, 
  FlaskConical, 
  Droplets, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Activity as HeartIcon
} from 'lucide-react';
import L from 'leaflet';
import { supabase } from '../lib/supabase';
import type { Farm, Field, UploadedImage, Prediction, CropHealth, DiseaseResult, Recommendation } from '../lib/supabase';
import { Badge, SectionTitle, ProgressBar } from '../components/ui';

// Fix Leaflet default marker icons
const farmIcon = L.divIcon({
  html: `<div style="background: linear-gradient(135deg, #16a34a, #15803d); width: 28px; height: 28px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
  className: 'farm-marker',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

const fieldIcon = L.divIcon({
  html: `<div style="background: linear-gradient(135deg, #0ea5e9, #0284c7); width: 20px; height: 20px; border-radius: 4px; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
  className: 'field-marker',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const selectedFarmIcon = L.divIcon({
  html: `<div style="background: linear-gradient(135deg, #f59e0b, #d97706); width: 36px; height: 36px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 4px solid white; box-shadow: 0 4px 12px rgba(245,158,11,0.5);"></div>`,
  className: 'farm-marker-selected',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});

const getMockFieldPolygon = (lat: number, lng: number) => {
  const size = 0.00065;
  return [
    [lat - size * 0.7, lng - size],
    [lat + size * 0.9, lng - size * 0.6],
    [lat + size, lng + size * 0.8],
    [lat - size * 0.5, lng + size],
    [lat - size * 0.9, lng - size * 0.2],
  ] as [number, number][];
};

type LayerType = 'satellite' | 'street' | 'terrain';
type MapMode = 'satellite' | 'ndvi' | 'alerts';

export default function GISMap() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [cropHealth, setCropHealth] = useState<CropHealth[]>([]);
  const [diseases, setDiseases] = useState<DiseaseResult[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [layerType, setLayerType] = useState<LayerType>('satellite');
  const [mapMode, setMapMode] = useState<MapMode>('satellite');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const [map, setMap] = useState<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<any[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load all telemetry tables from Supabase/mock database
  useEffect(() => {
    (async () => {
      try {
        const [f, fi, img, pred, health, dis, rec] = await Promise.all([
          supabase.from('farms').select('*'),
          supabase.from('fields').select('*'),
          supabase.from('uploaded_images').select('*'),
          supabase.from('predictions').select('*'),
          supabase.from('crop_health').select('*'),
          supabase.from('disease_results').select('*'),
          supabase.from('recommendations').select('*'),
        ]);

        setFarms(f.data || []);
        setFields(fi.data || []);
        setImages(img.data || []);
        setPredictions(pred.data || []);
        setCropHealth(health.data || []);
        setDiseases(dis.data || []);
        setRecommendations(rec.data || []);
      } catch (err) {
        console.error('Error fetching data from database:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Initialize map once loading is complete and container ref exists
  useEffect(() => {
    if (loading || !containerRef.current || map) return;

    const leafletMap = L.map(containerRef.current, {
      center: [37.5, -121.9], // Set center of default CA mock farms
      zoom: 9,
      zoomControl: false,
      attributionControl: true,
    });

    setMap(leafletMap);

    // Esri World Imagery (live satellite tiles)
    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
        maxNativeZoom: 18,
        maxZoom: 21,
      }
    );
    satelliteLayer.addTo(leafletMap);
    tileLayerRef.current = satelliteLayer;

    // Fix collapsed container size bug in React 18
    setTimeout(() => {
      leafletMap.invalidateSize();
    }, 150);

    return () => {
      leafletMap.remove();
      setMap(null);
    };
  }, [loading]);

  // Switch tile layers
  useEffect(() => {
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    let url = '';
    let attribution = '';
    let maxNativeZoom = 18;

    if (layerType === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics';
      maxNativeZoom = 18;
    } else if (layerType === 'street') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '&copy; OpenStreetMap contributors';
      maxNativeZoom = 19;
    } else {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ';
      maxNativeZoom = 17;
    }

    const newLayer = L.tileLayer(url, { attribution, maxNativeZoom, maxZoom: 21 });
    newLayer.addTo(map);
    tileLayerRef.current = newLayer;
  }, [map, layerType]);

  // Precompute field analysis linking
  const getFieldAnalysis = (fieldId: string) => {
    const field = fields.find(f => f.id === fieldId);
    if (!field) return null;

    const fieldImages = images
      .filter((img) => img.field_id === fieldId && img.status === 'completed')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    const latestImage = fieldImages[0] || null;
    const pred = latestImage ? predictions.find(p => p.image_id === latestImage.id) || null : null;
    const health = pred ? cropHealth.find(h => h.prediction_id === pred.id) || null : null;
    const dis = pred ? diseases.find(d => d.prediction_id === pred.id) || null : null;
    const activeRecs = recommendations.filter(r => r.field_id === fieldId && !r.resolved);

    return {
      field,
      latestImage,
      prediction: pred,
      health,
      disease: dis,
      recs: activeRecs
    };
  };

  // Update markers and polygons when properties or overlay modes change
  useEffect(() => {
    if (!map) return;

    // Clear existing markers and polygons
    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current = [];

    // Add farm markers
    farms
      .filter((f) => f.latitude && f.longitude)
      .forEach((farm) => {
        const isSelected = selectedFarm?.id === farm.id;
        const marker = L.marker([farm.latitude!, farm.longitude!], {
          icon: isSelected ? selectedFarmIcon : farmIcon,
        });

        marker.bindPopup(`
          <div style="padding: 4px; min-width: 180px; font-family: system-ui, sans-serif;">
            <div style="font-weight: 700; font-size: 14px; color: #111827; margin-bottom: 4px;">${farm.name}</div>
            <div style="font-size: 12px; color: #6b7280; margin-bottom: 6px;">${farm.location || 'No location'}</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <span style="background: #dcfce7; color: #15803d; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 500;">${farm.crop_type || 'N/A'}</span>
              <span style="background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 500;">${farm.total_area_ha || 0} ha</span>
            </div>
          </div>
        `);

        marker.on('click', () => {
          setSelectedFarm(farm);
          setSelectedField(null);
        });
        marker.addTo(map);
        markersRef.current.push(marker);
      });

    // Add field boundary polygons
    fields
      .filter((f) => f.latitude && f.longitude)
      .forEach((field) => {
        const analysis = getFieldAnalysis(field.id);
        const isSelectedField = selectedField?.id === field.id;

        // Default layout styles
        let borderColor = '#0ea5e9'; // sky border
        let fillColor = '#38bdf8'; // sky fill
        let fillOpacity = 0.2;
        let borderWeight = 2;
        let dashArray = '';

        if (analysis) {
          const { prediction, health, disease } = analysis;

          if (mapMode === 'ndvi') {
            const ndvi = prediction?.ndvi_estimate ?? null;
            if (ndvi !== null) {
              if (ndvi >= 0.7) {
                fillColor = '#16a34a'; // green
                borderColor = '#15803d';
                fillOpacity = 0.45;
              } else if (ndvi >= 0.5) {
                fillColor = '#f59e0b'; // amber
                borderColor = '#d97706';
                fillOpacity = 0.45;
              } else {
                fillColor = '#ef4444'; // red
                borderColor = '#b91c1c';
                fillOpacity = 0.45;
              }
            } else {
              fillColor = '#9ca3af'; // gray
              borderColor = '#4b5563';
              fillOpacity = 0.15;
            }
          } else if (mapMode === 'alerts') {
            const hasWarning = 
              (disease && disease.disease_name !== 'None') || 
              (health && health.water_stress_level === 'High') || 
              (prediction && prediction.weed_detected);

            if (hasWarning) {
              fillColor = '#ef4444'; // red
              borderColor = '#b91c1c';
              fillOpacity = 0.35;
              borderWeight = 3;
              dashArray = '5, 5';
            } else {
              fillColor = '#10b981'; // quiet green
              borderColor = '#047857';
              fillOpacity = 0.1;
            }
          }
        }

        const latlngs = getMockFieldPolygon(field.latitude!, field.longitude!);
        const polygon = L.polygon(latlngs, {
          color: isSelectedField ? '#f59e0b' : borderColor,
          fillColor: fillColor,
          fillOpacity: fillOpacity,
          weight: isSelectedField ? 4 : borderWeight,
          dashArray: dashArray,
        });

        // Setup Popup template
        const ndviVal = analysis?.prediction?.ndvi_estimate ? analysis.prediction.ndvi_estimate.toFixed(2) : 'N/A';
        const healthVal = analysis?.prediction?.overall_health_score ? `${analysis.prediction.overall_health_score}%` : 'N/A';
        const diseaseVal = analysis?.disease && analysis.disease.disease_name !== 'None'
          ? `<span style="color:#ef4444; font-weight:700;">${analysis.disease.disease_name}</span>`
          : 'None';

        polygon.bindPopup(`
          <div style="font-family: system-ui, sans-serif; min-width: 190px; padding: 4px;">
            <div style="font-weight: 700; font-size: 13px; color: #111827; margin-bottom: 6px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px;">${field.name}</div>
            <div style="font-size: 11px; color: #4b5563; line-height: 1.4; margin-bottom: 8px;">
              <div>Crop Type: <strong style="color:#111827;">${field.crop_type}</strong></div>
              <div>NDVI Value: <strong style="color:#0ea5e9;">${ndviVal}</strong></div>
              <div>Crop Health: <strong style="color:#10b981;">${healthVal}</strong></div>
              <div>Disease Status: <strong>${diseaseVal}</strong></div>
            </div>
            <button id="btn-diag-pop-${field.id}" style="width: 100%; border: none; padding: 6px; background: #0284c7; hover: bg-sky-700; color: white; font-weight: 600; border-radius: 6px; font-size: 10px; cursor: pointer; transition: background 0.2s;">
              View Diagnostics Dashboard
            </button>
          </div>
        `);

        // Handle popup click bindings
        polygon.on('popupopen', () => {
          const btn = document.getElementById(`btn-diag-pop-${field.id}`);
          if (btn) {
            btn.addEventListener('click', () => {
              setSelectedField(field);
              const parentFarm = farms.find(farm => farm.id === field.farm_id);
              if (parentFarm) setSelectedFarm(parentFarm);
              map.closePopup();
            });
          }
        });

        polygon.on('click', () => {
          setSelectedField(field);
          const parentFarm = farms.find(farm => farm.id === field.farm_id);
          if (parentFarm) setSelectedFarm(parentFarm);
        });

        polygon.addTo(map);
        markersRef.current.push(polygon);

        // Add warning indicator pings
        if (mapMode === 'alerts' && analysis) {
          const hasWarning = 
            (analysis.disease && analysis.disease.disease_name !== 'None') || 
            (analysis.health && analysis.health.water_stress_level === 'High') || 
            (analysis.prediction && analysis.prediction.weed_detected);

          if (hasWarning) {
            const warningMarker = L.marker([field.latitude!, field.longitude!], {
              icon: L.divIcon({
                className: 'ping-alert',
                html: `
                  <div class="relative flex h-5 w-5 items-center justify-center">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-4 w-4 bg-red-600 border border-white shadow-md flex items-center justify-center text-[10px] font-extrabold text-white">!</span>
                  </div>
                `,
                iconSize: [20, 20],
                iconAnchor: [10, 10],
              })
            });

            warningMarker.bindPopup(`<div style="font-weight:600; font-size:11px; color:#ef4444;">${field.name}: Urgent Diagnostics Required</div>`);
            warningMarker.addTo(map);
            markersRef.current.push(warningMarker);
          }
        }
      });

    // Add image capture snapshot pins
    if (mapMode === 'satellite' || mapMode === 'ndvi') {
      images
        .filter((img) => img.latitude && img.longitude && img.status === 'completed')
        .forEach((img) => {
          const pred = predictions.find(p => p.image_id === img.id);
          const snapIcon = L.divIcon({
            className: 'image-snapshot-icon',
            html: `
              <div style="background: white; border: 2.5px solid #16a34a; width: 28px; height: 28px; border-radius: 6px; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 8px rgba(0,0,0,0.35); overflow: hidden; transition: transform 0.2s;" class="hover:scale-110">
                <img src="${img.image_url}" style="width: 100%; height: 100%; object-fit: cover;" />
              </div>
            `,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });

          const snapMarker = L.marker([img.latitude!, img.longitude!], { icon: snapIcon });
          snapMarker.bindPopup(`
            <div style="font-family: system-ui, sans-serif; width: 170px; padding: 2px;">
              <div style="font-weight:700; font-size:11px; margin-bottom: 4px; color:#1f2937;">Field Capture Telemetry</div>
              <img src="${img.image_url}" style="width: 100%; height: 90px; object-fit: cover; border-radius: 4px; margin-bottom: 6px; border: 1px solid #e5e7eb;" />
              <div style="font-size:10px; color:#4b5563;">
                <div>Health Score: <strong style="color:#111827;">${pred?.overall_health_score ?? 'N/A'}%</strong></div>
                <div>NDVI Level: <strong style="color:#0ea5e9;">${pred?.ndvi_estimate?.toFixed(2) ?? 'N/A'}</strong></div>
                <div>Captured: <strong style="color:#111827;">${img.captured_at ? new Date(img.captured_at).toLocaleDateString() : 'N/A'}</strong></div>
              </div>
            </div>
          `);

          snapMarker.addTo(map);
          markersRef.current.push(snapMarker);
        });
    }

  }, [map, farms, fields, images, predictions, cropHealth, diseases, recommendations, mapMode, selectedFarm, selectedField]);

  // Center/Fly to selected entity
  useEffect(() => {
    if (!map) return;
    if (selectedField?.latitude && selectedField?.longitude) {
      map.flyTo([selectedField.latitude, selectedField.longitude], 14, { duration: 1.2 });
    } else if (selectedFarm?.latitude && selectedFarm?.longitude) {
      map.flyTo([selectedFarm.latitude, selectedFarm.longitude], 11, { duration: 1.2 });
    }
  }, [map, selectedFarm, selectedField]);

  // Find user geolocation
  const locateUser = () => {
    if (!navigator.geolocation || !map) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });

        if (userMarkerRef.current) {
          map.removeLayer(userMarkerRef.current);
        }

        const userIcon = L.divIcon({
          html: `<div style="background: #3b82f6; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 0 4px rgba(59,130,246,0.3); animation: pulse 2s infinite;"></div>`,
          className: 'user-marker',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });

        const marker = L.marker([latitude, longitude], { icon: userIcon })
          .bindPopup('<div style="font-weight:600; font-size:13px; font-family:sans-serif;">Your Current Location</div>');
        marker.addTo(map);
        userMarkerRef.current = marker;

        map.flyTo([latitude, longitude], 12, { duration: 1.5 });
        setLocating(false);
      },
      () => {
        setLocating(false);
        alert('Unable to retrieve your location. Please check browser permissions.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Resolve recommendation handler
  const handleResolveRec = async (recId: string) => {
    // Update local state
    setRecommendations(prev => prev.map(r => r.id === recId ? { ...r, resolved: true } : r));
    // Persist in mock/real database
    await supabase.from('recommendations').update({ resolved: true }).eq('id', recId);
  };

  const zoomIn = () => map?.zoomIn();
  const zoomOut = () => map?.zoomOut();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      </div>
    );
  }

  const layerOptions: { id: LayerType; label: string; icon: typeof Satellite }[] = [
    { id: 'satellite', label: 'Satellite', icon: Satellite },
    { id: 'street', label: 'Street', icon: MapPin },
    { id: 'terrain', label: 'Terrain', icon: Mountain },
  ];

  const activeFieldAnalysis = selectedField ? getFieldAnalysis(selectedField.id) : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Farm list sidebar */}
        <div className="card p-5 lg:col-span-1">
          <SectionTitle title="Farms" subtitle={`${farms.length} registered`} />
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {farms.map((farm) => (
              <button
                key={farm.id}
                onClick={() => {
                  setSelectedFarm(farm);
                  setSelectedField(null);
                }}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 ${
                  selectedFarm?.id === farm.id
                    ? 'bg-gradient-to-r from-brand-50 to-sky-50 border border-brand-200 shadow-sm'
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Sprout className="w-4 h-4 text-brand-600" />
                  <span className="font-medium text-sm text-gray-900 truncate">{farm.name}</span>
                </div>
                <p className="text-xs text-gray-500">{farm.location}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="info">{farm.crop_type || 'N/A'}</Badge>
                  <span className="text-xs text-gray-400">{farm.total_area_ha} ha</span>
                </div>
              </button>
            ))}
            {farms.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-8">No farms registered</p>
            )}
          </div>

          {/* Layer switcher */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Map Layer style
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {layerOptions.map((opt) => {
                const Icon = opt.icon;
                const active = layerType === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setLayerType(opt.id)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg text-xs font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live satellite map */}
        <div className="card p-5 lg:col-span-3">
          <SectionTitle
            title="Live Satellite GIS Map"
            subtitle="Real-time satellite imagery with farm & field tracking"
            action={
              <div className="flex gap-2 items-center">
                {/* Map Mode selector (Visual overlays) */}
                <div className="flex bg-gray-100 p-0.5 rounded-xl gap-0.5 mr-2">
                  <button
                    onClick={() => setMapMode('satellite')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      mapMode === 'satellite'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    Satellite
                  </button>
                  <button
                    onClick={() => setMapMode('ndvi')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      mapMode === 'ndvi'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    NDVI Index
                  </button>
                  <button
                    onClick={() => setMapMode('alerts')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      mapMode === 'alerts'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    Health Alerts
                  </button>
                </div>

                <div className="flex gap-1">
                  <button onClick={zoomIn} className="p-2 rounded-lg bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors" title="Zoom in">
                    <Plus className="w-4 h-4" />
                  </button>
                  <button onClick={zoomOut} className="p-2 rounded-lg bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors" title="Zoom out">
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={locateUser}
                    className={`p-2 rounded-lg transition-colors ${locating ? 'bg-sky-100 text-sky-600' : 'bg-gray-50 hover:bg-sky-50 hover:text-sky-600'}`}
                    title="Find my location"
                  >
                    {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crosshair className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            }
          />
          <div className="relative rounded-xl overflow-hidden border-2 border-gray-100" style={{ height: '500px' }}>
            <div ref={containerRef} className="w-full h-full" style={{ zIndex: 0 }} />

            {/* Live indicator */}
            <div className="absolute top-3 left-3 z-[1000] card px-3 py-1.5 bg-white/95 backdrop-blur flex items-center gap-2 shadow-md">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-semibold text-gray-700">LIVE</span>
              <span className="text-xs text-gray-400">|</span>
              <span className="text-xs text-gray-500 capitalize">{layerType} • {mapMode} view</span>
            </div>

            {/* Legend */}
            <div className="absolute bottom-3 left-3 z-[1000] card p-3 bg-white/95 backdrop-blur shadow-md">
              {mapMode === 'satellite' && (
                <div className="flex items-center gap-4 text-xs font-medium">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-gradient-to-br from-brand-500 to-brand-700" />
                    <span className="text-gray-600">Farm HQ</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 border-2 border-sky-400 bg-sky-400/25 rounded" />
                    <span className="text-gray-600">Field bounds</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 border border-brand-500 bg-green-50 rounded flex items-center justify-center font-bold text-[8px] text-brand-700">📷</span>
                    <span className="text-gray-600">Image capture</span>
                  </div>
                </div>
              )}

              {mapMode === 'ndvi' && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">NDVI Health Scale</p>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-green-600 rounded-full" />
                    <div className="flex justify-between text-[9px] text-gray-600 gap-4 font-semibold">
                      <span className="text-red-600">&lt; 0.5 (Low)</span>
                      <span className="text-amber-600">0.5 - 0.7</span>
                      <span className="text-green-600">&gt; 0.7 (Optimal)</span>
                    </div>
                  </div>
                </div>
              )}

              {mapMode === 'alerts' && (
                <div className="flex items-center gap-4 text-xs font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 border-2 border-red-500 bg-red-500/35 border-dashed rounded" />
                    <span className="text-gray-600">Field warning alert</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-3.5 w-3.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-600 border border-white flex items-center justify-center text-[7px] text-white">!</span>
                    </span>
                    <span className="text-gray-600">Action needed</span>
                  </div>
                </div>
              )}
            </div>

            {/* Coordinates display */}
            {selectedFarm && (
              <div className="absolute top-3 right-3 z-[1000] card px-3 py-2 bg-white/95 backdrop-blur shadow-md">
                <div className="flex items-center gap-2 text-xs">
                  <Navigation className="w-3.5 h-3.5 text-brand-600" />
                  <span className="text-gray-600">
                    {selectedField?.latitude?.toFixed(4) || selectedFarm.latitude?.toFixed(4)}, {selectedField?.longitude?.toFixed(4) || selectedFarm.longitude?.toFixed(4)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Selected farm/field details */}
      {selectedField && activeFieldAnalysis ? (
        <div className="card p-6 border-l-4 border-brand-500 animate-fade-in">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant={
                  (activeFieldAnalysis.prediction?.overall_health_score ?? 100) >= 80 ? 'success' :
                  (activeFieldAnalysis.prediction?.overall_health_score ?? 100) >= 60 ? 'warning' : 'danger'
                }>
                  {(activeFieldAnalysis.prediction?.overall_health_score ?? 100) >= 80 ? 'Optimal Health' :
                   (activeFieldAnalysis.prediction?.overall_health_score ?? 100) >= 60 ? 'Moderate Stress' : 'Urgent Alert'}
                </Badge>
                <span className="text-xs text-gray-400 font-medium">Field Diagnostics Dashboard</span>
              </div>
              <h4 className="font-display font-bold text-xl text-gray-900 mt-1">{selectedField.name}</h4>
              <p className="text-xs text-gray-500 mt-0.5">Part of {selectedFarm?.name || 'Farm Details'}</p>
            </div>
            <button
              onClick={() => setSelectedField(null)}
              className="btn-secondary px-3 py-1.5 text-xs font-semibold shadow-sm"
            >
              Back to Farm Overview
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Col 1: Health index & NDVI parameters */}
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Crop Details</span>
                <p className="font-semibold text-gray-900 text-sm mt-1">{selectedField.crop_type} ({selectedField.growth_stage || 'N/A'})</p>
                <p className="text-xs text-gray-500 mt-0.5">Area size: {selectedField.area_ha} ha • Soil: {selectedField.soil_type || 'N/A'}</p>
              </div>

              {/* Overall Health indicator */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-500">Telemetry Health Score</span>
                  <span className="text-brand-700 font-bold">
                    {activeFieldAnalysis.prediction?.overall_health_score ?? '100'}%
                  </span>
                </div>
                <ProgressBar
                  value={activeFieldAnalysis.prediction?.overall_health_score ?? 100}
                  color={
                    (activeFieldAnalysis.prediction?.overall_health_score ?? 100) >= 80 ? 'bg-brand-500' :
                    (activeFieldAnalysis.prediction?.overall_health_score ?? 100) >= 60 ? 'bg-amber-500' : 'bg-red-500'
                  }
                />
              </div>

              {/* NDVI scale bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-gray-500">NDVI (Vegetation Index)</span>
                  <span className="text-sky-600 font-extrabold">
                    {activeFieldAnalysis.prediction?.ndvi_estimate?.toFixed(2) ?? 'N/A'}
                  </span>
                </div>
                <div className="relative h-2.5 bg-gradient-to-r from-red-500 via-yellow-500 to-green-600 rounded-full border border-gray-100">
                  {activeFieldAnalysis.prediction?.ndvi_estimate !== undefined && (
                    <div 
                      className="absolute w-3.5 h-3.5 bg-white border border-gray-600 rounded-full -top-0.5 shadow-md transform -translate-x-1/2 cursor-pointer transition-all duration-300"
                      style={{ left: `${(Math.max(-0.1, Math.min(1.0, activeFieldAnalysis.prediction?.ndvi_estimate ?? 0.5)) + 0.1) / 1.1 * 100}%` }}
                    />
                  )}
                </div>
                <div className="flex justify-between text-[9px] text-gray-400 mt-1">
                  <span>Stressed (0.1)</span>
                  <span>Sparse (0.5)</span>
                  <span>Optimal (0.9)</span>
                </div>
              </div>
            </div>

            {/* Col 2: Soil Nutrients & Water Status */}
            <div className="space-y-4 border-t md:border-t-0 md:border-x border-gray-100 pt-4 md:pt-0 md:px-6">
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Soil & Nutrient Diagnostics</h5>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-brand-50 text-brand-600 rounded-lg">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400">Nitrogen (N)</p>
                    <p className="text-xs font-bold text-gray-900">
                      {activeFieldAnalysis.health?.nitrogen_level ?? 'Optimal'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="p-2 bg-brand-50 text-brand-600 rounded-lg">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400">Potassium (K)</p>
                    <p className="text-xs font-bold text-gray-900">
                      {activeFieldAnalysis.health?.potassium_level ?? 'Optimal'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="p-2 bg-brand-50 text-brand-600 rounded-lg">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400">Phosphorus (P)</p>
                    <p className="text-xs font-bold text-gray-900">
                      {activeFieldAnalysis.health?.phosphorus_level ?? 'Optimal'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
                    <Droplets className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400">Moisture Status</p>
                    <p className="text-xs font-bold text-gray-900">
                      {activeFieldAnalysis.health?.water_stress_level === 'Low' ? 'Good' : activeFieldAnalysis.health?.water_stress_level ?? 'Optimal'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t pt-3 mt-3">
                <Activity className="w-4 h-4 text-brand-600" />
                <span className="text-xs text-gray-600 font-semibold">
                  Chlorophyll SPAD Index: <strong className="text-gray-900">{activeFieldAnalysis.health?.chlorophyll_index ?? '42.1'}</strong>
                </span>
              </div>
            </div>

            {/* Col 3: Snapshot image & active warnings recommendations */}
            <div className="space-y-4 pt-4 md:pt-0">
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Analysis Image & Action Items</h5>
              
              {activeFieldAnalysis.latestImage ? (
                <div className="flex gap-3 bg-gray-50 p-2.5 rounded-xl border border-gray-100 shadow-inner">
                  <img 
                    src={activeFieldAnalysis.latestImage.image_url || ''} 
                    className="w-16 h-16 object-cover rounded-lg border border-gray-200" 
                    alt="Analyzed Crop snapshot"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">
                      {activeFieldAnalysis.latestImage.original_name || 'capture.jpg'}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      Captured: {new Date(activeFieldAnalysis.latestImage.created_at).toLocaleDateString()}
                    </p>
                    <div className="flex gap-2 mt-1">
                      {activeFieldAnalysis.prediction?.weed_detected && (
                        <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">Weeds</span>
                      )}
                      {activeFieldAnalysis.disease?.disease_name !== 'None' && (
                        <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold">
                          {activeFieldAnalysis.disease?.disease_name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No image snapshots uploaded for this field.</p>
              )}

              {/* Recommendations */}
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {activeFieldAnalysis.recs.map((rec) => (
                  <div 
                    key={rec.id} 
                    className={`p-3 rounded-xl border text-xs flex flex-col justify-between gap-2 shadow-sm ${
                      rec.priority === 'urgent' ? 'bg-red-50/70 border-red-200 text-red-900' :
                      rec.priority === 'high' ? 'bg-amber-50/70 border-amber-200 text-amber-950 shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-900'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 font-bold" />
                        {rec.title}
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">{rec.description}</p>
                    </div>
                    <button
                      onClick={() => handleResolveRec(rec.id)}
                      className={`self-end px-3 py-1 rounded text-[10px] font-bold text-white shadow-md transition-all active:scale-95 ${
                        rec.priority === 'urgent' ? 'bg-red-600 hover:bg-red-700' :
                        rec.priority === 'high' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-brand-600 hover:bg-brand-700'
                      }`}
                    >
                      Resolve Issue
                    </button>
                  </div>
                ))}
                {activeFieldAnalysis.recs.length === 0 && (
                  <div className="flex items-center gap-2 text-xs text-brand-700 bg-brand-50/50 p-3 border border-brand-100 rounded-xl">
                    <CheckCircle2 className="w-4.5 h-4.5 text-brand-600 flex-shrink-0" />
                    <span className="font-medium">All systems healthy. No actions required.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        selectedFarm && (
          <div className="card p-6 animate-fade-in">
            <SectionTitle title={selectedFarm.name} subtitle={selectedFarm.location || ''} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-gradient-to-br from-brand-50 to-brand-100 rounded-xl">
                <Sprout className="w-5 h-5 text-brand-600 mb-2" />
                <p className="text-xs text-gray-500">Crop Type</p>
                <p className="font-semibold text-gray-900">{selectedFarm.crop_type || 'N/A'}</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-sky-50 to-sky-100 rounded-xl">
                <MapPin className="w-5 h-5 text-sky-600 mb-2" />
                <p className="text-xs text-gray-500">Coordinates</p>
                <p className="font-semibold text-gray-900 text-sm">
                  {selectedFarm.latitude?.toFixed(4)}, {selectedFarm.longitude?.toFixed(4)}
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl">
                <Layers className="w-5 h-5 text-amber-600 mb-2" />
                <p className="text-xs text-gray-500">Total Area</p>
                <p className="font-semibold text-gray-900">{selectedFarm.total_area_ha} ha</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-earth-50 to-earth-100 rounded-xl">
                <HeartIcon className="w-5 h-5 text-earth-600 mb-2" />
                <p className="text-xs text-gray-500">Owner</p>
                <p className="font-semibold text-gray-900">{selectedFarm.owner_name || 'N/A'}</p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">Fields in this farm (Click to open diagnostics):</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {fields
                  .filter((f) => f.farm_id === selectedFarm.id)
                  .map((field) => {
                    const fieldAnalysis = getFieldAnalysis(field.id);
                    const ndvi = fieldAnalysis?.prediction?.ndvi_estimate;
                    const hasWarning = fieldAnalysis?.recs && fieldAnalysis.recs.length > 0;
                    
                    return (
                      <div 
                        key={field.id} 
                        onClick={() => setSelectedField(field)}
                        className={`p-3 border rounded-xl hover:bg-gradient-to-r hover:from-brand-50 hover:to-sky-50 transition-all cursor-pointer flex justify-between items-center ${
                          selectedField?.id === field.id ? 'border-brand-500 bg-brand-50/20' : 'border-gray-100'
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-sm text-gray-900">{field.name}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {field.area_ha} ha - {field.crop_type}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {ndvi !== undefined && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              ndvi >= 0.7 ? 'bg-green-100 text-green-800' :
                              ndvi >= 0.5 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                            }`}>
                              NDVI: {ndvi.toFixed(2)}
                            </span>
                          )}
                          {hasWarning && (
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" title="Active Alerts" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                {fields.filter((f) => f.farm_id === selectedFarm.id).length === 0 && (
                  <p className="text-sm text-gray-400 col-span-3 italic">No fields registered for this farm.</p>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
