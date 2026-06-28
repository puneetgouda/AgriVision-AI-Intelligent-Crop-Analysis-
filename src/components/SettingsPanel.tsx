import { useState, useEffect } from 'react';
import {
  X,
  User,
  Bell,
  Palette,
  Database,
  LogOut,
  Sun,
  Moon,
  Globe,
  Save,
  Download,
  Trash2,
  Check,
  Shield,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

type SettingsPanelProps = {
  open: boolean;
  onClose: () => void;
};

const STORAGE_KEY = 'agrivision-settings';

type Settings = {
  theme: 'light' | 'dark';
  accentColor: string;
  notifications: {
    email: boolean;
    push: boolean;
    disease: boolean;
    irrigation: boolean;
    harvest: boolean;
  };
  units: 'metric' | 'imperial';
  language: string;
};

const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  accentColor: 'brand',
  notifications: {
    email: true,
    push: true,
    disease: true,
    irrigation: true,
    harvest: false,
  },
  units: 'metric',
  language: 'en',
};

const ACCENT_COLORS = [
  { id: 'brand', name: 'Forest Green', color: '#16a34a' },
  { id: 'sky', name: 'Sky Blue', color: '#0ea5e9' },
  { id: 'amber', name: 'Harvest Gold', color: '#f59e0b' },
  { id: 'rose', name: 'Sunset Rose', color: '#e11d48' },
  { id: 'teal', name: 'Ocean Teal', color: '#0d9488' },
];

export default function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { user, signOut } = useAuth();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'notifications' | 'data'>('profile');
  const [saved, setSaved] = useState(false);
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
      } catch {
        // keep defaults
      }
    }
    if (user) {
      const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
      setProfileName(name);
    }
  }, [user]);

  const saveSettings = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const exportData = async () => {
    const [farms, predictions, recommendations] = await Promise.all([
      supabase.from('farms').select('*'),
      supabase.from('predictions').select('*'),
      supabase.from('recommendations').select('*'),
    ]);
    const exportObj = {
      exported_at: new Date().toISOString(),
      farms: farms.data,
      predictions: predictions.data,
      recommendations: recommendations.data,
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agrivision-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearAllData = async () => {
    if (!confirm('This will delete ALL predictions, recommendations, and reports. This cannot be undone. Continue?')) return;
    await Promise.all([
      supabase.from('recommendations').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('disease_results').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('crop_health').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('predictions').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('reports').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
    ]);
    alert('All analysis data has been cleared.');
  };

  if (!open) return null;

  const tabs = [
    { id: 'profile' as const, label: 'Profile', icon: User },
    { id: 'appearance' as const, label: 'Appearance', icon: Palette },
    { id: 'notifications' as const, label: 'Notifications', icon: Bell },
    { id: 'data' as const, label: 'Data', icon: Database },
  ];

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div
        className="card w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-brand-50 to-sky-50">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-gray-900">Settings</h3>
              <p className="text-xs text-gray-500">Manage your preferences and account</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/60 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Tabs sidebar */}
          <div className="w-44 border-r border-gray-100 p-3 space-y-1 flex-shrink-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'profile' && (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
                    {profileName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-display font-semibold text-gray-900">{profileName}</p>
                    <p className="text-sm text-gray-500">{user?.email || 'Not signed in'}</p>
                    <span className="inline-flex items-center gap-1 mt-1 text-xs text-brand-600 font-medium">
                      <Check className="w-3 h-3" /> Authenticated
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Display Name</label>
                  <input
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="input-field"
                    placeholder="Your name"
                  />
                </div>

                <div className="p-4 bg-sky-50 rounded-xl border border-sky-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Shield className="w-4 h-4 text-sky-600" />
                    <span className="text-sm font-semibold text-sky-700">Server-Side Authentication</span>
                  </div>
                  <p className="text-xs text-sky-600">
                    Your session is managed by Supabase Auth with JWT tokens validated on both client and server.
                  </p>
                </div>

                <button
                  onClick={async () => {
                    await signOut();
                    onClose();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 font-medium rounded-xl hover:bg-red-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Theme</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setSettings({ ...settings, theme: 'light' })}
                      className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                        settings.theme === 'light' ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
                      }`}
                    >
                      <Sun className="w-6 h-6 text-amber-500" />
                      <span className="text-sm font-medium">Light</span>
                    </button>
                    <button
                      onClick={() => setSettings({ ...settings, theme: 'dark' })}
                      className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                        settings.theme === 'dark' ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
                      }`}
                    >
                      <Moon className="w-6 h-6 text-gray-600" />
                      <span className="text-sm font-medium">Dark</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Accent Color</label>
                  <div className="flex flex-wrap gap-3">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setSettings({ ...settings, accentColor: c.id })}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all ${
                          settings.accentColor === c.id ? 'border-gray-300 bg-gray-50' : 'border-gray-100'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full" style={{ backgroundColor: c.color }} />
                        <span className="text-sm font-medium text-gray-700">{c.name}</span>
                        {settings.accentColor === c.id && <Check className="w-4 h-4 text-brand-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Units</label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSettings({ ...settings, units: 'metric' })}
                      className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                        settings.units === 'metric' ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
                      }`}
                    >
                      <span className="text-sm font-medium">Metric (ha, kg)</span>
                    </button>
                    <button
                      onClick={() => setSettings({ ...settings, units: 'imperial' })}
                      className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                        settings.units === 'imperial' ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
                      }`}
                    >
                      <span className="text-sm font-medium">Imperial (ac, lb)</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Language</label>
                  <select
                    value={settings.language}
                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                    className="input-field"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="mr">Marathi</option>
                    <option value="ta">Tamil</option>
                    <option value="te">Telugu</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">Choose which alerts you want to receive.</p>
                {[
                  { key: 'email' as const, label: 'Email Notifications', desc: 'Receive summaries via email', icon: Globe },
                  { key: 'push' as const, label: 'Push Notifications', desc: 'Browser push alerts', icon: Bell },
                  { key: 'disease' as const, label: 'Disease Alerts', desc: 'When a disease is detected', icon: Shield },
                  { key: 'irrigation' as const, label: 'Irrigation Reminders', desc: 'When water stress is detected', icon: Database },
                  { key: 'harvest' as const, label: 'Harvest Timing', desc: 'Optimal harvest window alerts', icon: Check },
                ].map((item) => {
                  const Icon = item.icon;
                  const enabled = settings.notifications[item.key];
                  return (
                    <div key={item.key} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center">
                          <Icon className="w-4 h-4 text-gray-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{item.label}</p>
                          <p className="text-xs text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, [item.key]: !enabled },
                          })
                        }
                        className={`relative w-11 h-6 rounded-full transition-colors ${
                          enabled ? 'bg-brand-500' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                            enabled ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-4">
                <div className="p-4 bg-brand-50 rounded-xl border border-brand-100">
                  <p className="text-sm font-medium text-brand-700 mb-1">Export Your Data</p>
                  <p className="text-xs text-brand-600 mb-3">Download all your farm data, predictions, and recommendations as JSON.</p>
                  <button onClick={exportData} className="btn-primary text-sm">
                    <Download className="w-4 h-4" /> Export Data
                  </button>
                </div>

                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-sm font-medium text-amber-700 mb-1">Storage Usage</p>
                  <div className="space-y-2 mt-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-amber-600">Predictions stored</span>
                      <span className="font-semibold text-amber-700">Local DB</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-amber-600">Image uploads</span>
                      <span className="font-semibold text-amber-700">Supabase Storage</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                  <p className="text-sm font-medium text-red-700 mb-1">Danger Zone</p>
                  <p className="text-xs text-red-600 mb-3">Permanently delete all analysis data. This cannot be undone.</p>
                  <button onClick={clearAllData} className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-xl hover:bg-red-700 transition-colors">
                    <Trash2 className="w-4 h-4" /> Clear All Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50">
          <p className="text-xs text-gray-400">Changes are saved locally</p>
          <button onClick={saveSettings} className="btn-primary text-sm">
            {saved ? (
              <>
                <Check className="w-4 h-4" /> Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
