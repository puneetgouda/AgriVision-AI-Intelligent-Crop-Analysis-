import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  BarChart3,
  Map,
  FileText,
  Sprout,
  Menu,
  X,
  Leaf,
  Bell,
  Search,
  AlertTriangle,
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import UploadAnalysis from './pages/UploadAnalysis';
import Analytics from './pages/Analytics';
import GISMap from './pages/GISMap';
import Reports from './pages/Reports';
import Farms from './pages/Farms';
import AuthPage from './pages/AuthPage';
import ProfileMenu from './components/ProfileMenu';
import { AuthProvider, useAuth } from './lib/auth';

type Page = 'dashboard' | 'upload' | 'analytics' | 'map' | 'reports' | 'farms';

const NAV_ITEMS: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload & Analyze', icon: UploadCloud },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'map', label: 'GIS Map', icon: Map },
  { id: 'farms', label: 'Farms & Fields', icon: Sprout },
  { id: 'reports', label: 'Reports', icon: FileText },
];

const PAGE_GRADIENTS: Record<Page, string> = {
  dashboard: 'from-brand-500/10 via-sky-500/5 to-transparent',
  upload: 'from-sky-500/10 via-brand-500/5 to-transparent',
  analytics: 'from-amber-500/10 via-brand-500/5 to-transparent',
  map: 'from-teal-500/10 via-sky-500/5 to-transparent',
  farms: 'from-earth-400/10 via-brand-500/5 to-transparent',
  reports: 'from-rose-500/10 via-brand-500/5 to-transparent',
};

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [page]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-brand-50 to-sky-50">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <Leaf className="w-9 h-9 text-white" />
          </div>
          <div className="w-8 h-8 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === page);
  const userInitials = (user.user_metadata?.full_name || user.email || 'U')
    .split(/[@\s]/)[0]
    .charAt(0)
    .toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-premium">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 bg-gradient-to-br from-brand-50/50 via-sky-50/40 to-transparent">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-sky-500 flex items-center justify-center shadow-md animate-pulse">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-gray-900 leading-tight">
              <span className="text-gradient-brand">AgriVision</span>
            </h1>
            <p className="text-xs text-brand-600 font-medium">AI Crop Intelligence</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`nav-item w-full ${active ? 'nav-item-active' : ''}`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-gray-100 space-y-3">
          {localStorage.getItem('agrivision_demo_mode') === 'true' && (
            <div className="card p-4 bg-amber-50 border-amber-200 text-amber-900 rounded-xl animate-pulse">
              <div className="flex items-center gap-2 mb-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span className="text-xs font-bold text-amber-800">Demo Mode (Offline)</span>
              </div>
              <p className="text-[10px] text-amber-700 leading-normal">
                Using local browser storage. Log out to return to real server.
              </p>
            </div>
          )}
          
          <div className="card p-4 bg-gradient-to-br from-brand-50 to-sky-50 border-brand-100">
            <div className="flex items-center gap-2 mb-2">
              <Sprout className="w-4 h-4 text-brand-600" />
              <span className="text-xs font-semibold text-brand-700">System Status</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              <span className="text-xs text-gray-600">All systems operational</span>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div>
              <h2 className="font-display font-semibold text-lg text-gray-900">
                {currentNav?.label}
              </h2>
              <p className="text-xs text-gray-500 hidden sm:block">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-gray-50 to-brand-50/50 rounded-xl border border-gray-100 w-64">
              <Search className="w-4 h-4 text-brand-400" />
              <input
                type="text"
                placeholder="Search farms, fields..."
                className="bg-transparent outline-none text-sm flex-1 placeholder-gray-400"
              />
            </div>
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2.5 rounded-xl hover:bg-brand-50 transition-colors relative"
              >
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 card p-4 shadow-lg z-50 animate-fade-in">
                  <h3 className="font-semibold text-sm mb-3">Notifications</h3>
                  <div className="space-y-3">
                    <div className="flex gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 animate-pulse" />
                      <div>
                        <p className="text-gray-700">Irrigation needed in Field B</p>
                        <p className="text-xs text-gray-400">2 hours ago</p>
                      </div>
                    </div>
                    <div className="flex gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-red-400 mt-1.5" />
                      <div>
                        <p className="text-gray-700">Disease detected in Field C</p>
                        <p className="text-xs text-gray-400">5 hours ago</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                {userInitials}
              </button>
              <ProfileMenu open={profileOpen} onClose={() => setProfileOpen(false)} />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className={`fixed inset-0 pointer-events-none bg-gradient-to-br ${PAGE_GRADIENTS[page]}`} />
          <div key={page} className="animate-fade-in max-w-7xl mx-auto relative">
            {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
            {page === 'upload' && <UploadAnalysis />}
            {page === 'analytics' && <Analytics />}
            {page === 'map' && <GISMap />}
            {page === 'farms' && <Farms />}
            {page === 'reports' && <Reports />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
