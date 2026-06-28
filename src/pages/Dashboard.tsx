import { useEffect, useState } from 'react';
import {
  Sprout,
  Image as ImageIcon,
  AlertTriangle,
  TrendingUp,
  Droplets,
  Bug,
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Farm, Prediction, Recommendation, UploadedImage } from '../lib/supabase';
import { StatCard, ProgressBar, Badge, SectionTitle } from '../components/ui';
import { LineChart, DonutChart, Gauge } from '../components/charts';

type Page = 'dashboard' | 'upload' | 'analytics' | 'map' | 'reports' | 'farms';

export default function Dashboard({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const { user } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Function to fetch all data with error handling and logging
  const fetchData = async () => {
    try {
      console.log('[Dashboard] Fetching data...');
      const [f, p, r, i] = await Promise.all([
        supabase.from('farms').select('*'),
        supabase.from('predictions').select('*').order('created_at', { ascending: false }).limit(20),
        supabase.from('recommendations').select('*').order('created_at', { ascending: false }).limit(10),
        supabase.from('uploaded_images').select('*').order('created_at', { ascending: false }).limit(20),
      ]);

      const farmsData = f.data || [];
      const predictionsData = p.data || [];
      const recommendationsData = r.data || [];
      const imagesData = i.data || [];

      setFarms(farmsData);
      setPredictions(predictionsData);
      setRecommendations(recommendationsData);
      setImages(imagesData);

      setLoading(false);

      console.log('[Dashboard] Data fetched successfully:', {
        farms: farmsData.length,
        predictions: predictionsData.length,
        recommendations: recommendationsData.length,
        images: imagesData.length,
      });
    } catch (error) {
      console.error('[Dashboard] Error fetching data:', error);
      setLoading(false);
    }
  };

  // Initial data load and setup realtime subscriptions
  useEffect(() => {
    // Load initial data immediately
    fetchData();

    // Setup realtime subscription - listen for changes and refresh data
    // Using multiple channels to catch all data changes
    const channel = supabase.channel('dashboard-changes', {
      config: {
        broadcast: { ack: true },
      },
    });

    // Listen to all table changes and refresh data when they occur
    channel
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'predictions' }, () => {
        console.log('Predictions updated, refreshing data');
        fetchData();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'uploaded_images' }, () => {
        console.log('Images updated, refreshing data');
        fetchData();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'recommendations' }, () => {
        console.log('Recommendations updated, refreshing data');
        fetchData();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'predictions' }, () => {
        console.log('Predictions updated, refreshing data');
        fetchData();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'uploaded_images' }, () => {
        console.log('Images updated, refreshing data');
        fetchData();
      })
      .subscribe();

    // Polling fallback: refresh data every 8 seconds for reliability
    // This ensures data is synced even if realtime subscriptions miss events
    const pollInterval = setInterval(() => {
      fetchData();
    }, 8000);

    // Cleanup subscriptions and interval on unmount
    return () => {
      channel.unsubscribe();
      clearInterval(pollInterval);
    };
  }, []);

  const avgHealth = predictions.length
    ? Math.round(predictions.reduce((s, p) => s + (p.overall_health_score || 0), 0) / predictions.length)
    : 78;

  const completedImages = images.filter((i) => i.status === 'completed').length;
  const pendingRecs = recommendations.filter((r) => !r.resolved).length;

  const healthTrend = Array.from({ length: 7 }, (_, i) => ({
    label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    value: Math.round(60 + Math.random() * 35),
  }));

  const cropDist = farms.reduce((acc, f) => {
    const crop = f.crop_type || 'Unknown';
    const existing = acc.find((a) => a.label === crop);
    if (existing) existing.value++;
    else acc.push({ label: crop, value: 1, color: '' });
    return acc;
  }, [] as { label: string; value: number; color: string }[]);

  const palette = ['#16a34a', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];
  cropDist.forEach((c, i) => (c.color = palette[i % palette.length]));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="card p-6 bg-gradient-to-br from-brand-600 via-emerald-600 to-teal-700 text-white border-0 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/20 rounded-full -translate-y-32 translate-x-32 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-sky-400/20 rounded-full translate-y-20 -translate-x-20 blur-2xl" />
        <div className="absolute top-1/2 right-1/4 w-24 h-24 bg-white/5 rounded-full" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl mb-1">
              Welcome back, {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}
            </h2>
            <p className="text-brand-100 text-sm">
              Your farms are performing well. {pendingRecs} recommendations need your attention.
            </p>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-brand-700 font-semibold rounded-xl hover:bg-brand-50 transition-all duration-200 active:scale-95 shadow-lg"
          >
            <ImageIcon className="w-4 h-4" />
            Analyze New Image
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Farms" value={farms.length} icon={Sprout} color="brand" trend={{ value: '12%', positive: true }} />
        <StatCard label="Images Analyzed" value={completedImages} icon={ImageIcon} color="sky" trend={{ value: '8%', positive: true }} />
        <StatCard label="Avg Crop Health" value={`${avgHealth}%`} icon={Activity} color="brand" trend={{ value: '5%', positive: true }} />
        <StatCard label="Active Alerts" value={pendingRecs} icon={AlertTriangle} color="amber" trend={{ value: '3', positive: false }} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <SectionTitle title="Crop Health Trend" subtitle="Last 7 days average health score" />
          <LineChart data={healthTrend} unit="%" />
        </div>
        <div className="card p-6">
          <SectionTitle title="Crop Distribution" subtitle="Across all farms" />
          {cropDist.length > 0 ? (
            <DonutChart data={cropDist} />
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No farm data yet</p>
          )}
        </div>
      </div>

      {/* Health gauge + recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <SectionTitle title="Overall Health Index" />
          <div className="flex justify-center py-4">
            <Gauge value={avgHealth} label="Health Score" color={avgHealth > 70 ? '#16a34a' : avgHealth > 50 ? '#f59e0b' : '#ef4444'} />
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="text-center p-3 bg-brand-50 rounded-xl">
              <Droplets className="w-5 h-5 text-sky-500 mx-auto mb-1" />
              <p className="text-xs text-gray-500">Water</p>
              <p className="text-sm font-semibold text-gray-900">Optimal</p>
            </div>
            <div className="text-center p-3 bg-amber-50 rounded-xl">
              <Bug className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <p className="text-xs text-gray-500">Pests</p>
              <p className="text-sm font-semibold text-gray-900">Low Risk</p>
            </div>
            <div className="text-center p-3 bg-brand-50 rounded-xl">
              <TrendingUp className="w-5 h-5 text-brand-500 mx-auto mb-1" />
              <p className="text-xs text-gray-500">Yield</p>
              <p className="text-sm font-semibold text-gray-900">+8%</p>
            </div>
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <SectionTitle
            title="Recent Recommendations"
            subtitle="AI-generated insights"
            action={
              <button onClick={() => onNavigate('reports')} className="btn-ghost text-sm">
                View All <ArrowRight className="w-4 h-4" />
              </button>
            }
          />
          <div className="space-y-3">
            {recommendations.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle2 className="w-10 h-10 text-brand-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No recommendations. All clear!</p>
              </div>
            )}
            {recommendations.slice(0, 5).map((rec) => {
              const priorityColors = {
                urgent: 'danger',
                high: 'danger',
                medium: 'warning',
                low: 'info',
              } as const;
              const catIcons: Record<string, typeof Droplets> = {
                irrigation: Droplets,
                fertilization: Sprout,
                pest_control: Bug,
                harvest: TrendingUp,
                general: Activity,
              };
              const Icon = catIcons[rec.category] || Activity;
              return (
                <div key={rec.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-gray-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-medium text-sm text-gray-900 truncate">{rec.title}</p>
                      <Badge variant={priorityColors[rec.priority]}>{rec.priority}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-1">{rec.description}</p>
                  </div>
                  {!rec.resolved && <Clock className="w-4 h-4 text-gray-300 flex-shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent analyses */}
      <div className="card p-6">
        <SectionTitle
          title="Recent Image Analyses"
          subtitle="Latest AI predictions"
          action={
            <button onClick={() => onNavigate('analytics')} className="btn-ghost text-sm">
              View Analytics <ArrowRight className="w-4 h-4" />
            </button>
          }
        />
        {predictions.length === 0 ? (
          <div className="text-center py-12">
            <ImageIcon className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No analyses yet. Upload an image to get started.</p>
            <button onClick={() => onNavigate('upload')} className="btn-primary">
              <ImageIcon className="w-4 h-4" /> Upload Image
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase border-b border-gray-100">
                  <th className="pb-3 font-medium">Crop</th>
                  <th className="pb-3 font-medium">Stage</th>
                  <th className="pb-3 font-medium">Health</th>
                  <th className="pb-3 font-medium">NDVI</th>
                  <th className="pb-3 font-medium">Confidence</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {predictions.slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 font-medium text-gray-900">{p.crop_type || '-'}</td>
                    <td className="py-3 text-gray-600">{p.growth_stage || '-'}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar
                          value={p.overall_health_score || 0}
                          color={(p.overall_health_score || 0) > 70 ? 'bg-brand-500' : 'bg-amber-500'}
                        />
                        <span className="text-xs font-semibold w-10">{p.overall_health_score}%</span>
                      </div>
                    </td>
                    <td className="py-3 text-gray-600">{p.ndvi_estimate?.toFixed(2) || '-'}</td>
                    <td className="py-3">
                      <Badge variant={p.confidence_score && p.confidence_score > 85 ? 'success' : 'info'}>
                        {p.confidence_score}%
                      </Badge>
                    </td>
                    <td className="py-3 text-gray-500 text-xs">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
