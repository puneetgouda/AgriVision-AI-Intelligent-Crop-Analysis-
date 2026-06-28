import { useEffect, useState } from 'react';
import { FileText, Download, FileSpreadsheet, FileBarChart, Calendar, Filter, Trash2, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Report, Farm } from '../lib/supabase';
import { Badge, SectionTitle } from '../components/ui';

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGenModal, setShowGenModal] = useState(false);
  const [genName, setGenName] = useState('');
  const [genFarm, setGenFarm] = useState('');
  const [genType, setGenType] = useState<'pdf' | 'csv'>('pdf');

  useEffect(() => {
    (async () => {
      const [r, f] = await Promise.all([
        supabase.from('reports').select('*').order('generated_at', { ascending: false }),
        supabase.from('farms').select('*'),
      ]);
      setReports(r.data || []);
      setFarms(f.data || []);
      setLoading(false);
    })();
  }, []);

  const generateReport = async () => {
    if (!genName) return;
    const { data: preds } = await supabase
      .from('predictions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    const summary = {
      total_predictions: preds?.length || 0,
      avg_health: preds?.length
        ? Math.round(preds.reduce((s, p) => s + (p.overall_health_score || 0), 0) / preds.length)
        : 0,
      generated_at: new Date().toISOString(),
    };

    const { data } = await supabase
      .from('reports')
      .insert({
        report_name: genName,
        farm_id: genFarm || null,
        report_type: genType,
        summary,
      })
      .select()
      .single();

    if (data) {
      setReports((prev) => [data, ...prev]);
      setShowGenModal(false);
      setGenName('');
    }
  };

  const deleteReport = async (id: string) => {
    await supabase.from('reports').delete().eq('id', id);
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">Generate and download farm analysis reports</p>
        <button onClick={() => setShowGenModal(true)} className="btn-primary text-sm">
          <FileText className="w-4 h-4" /> Generate Report
        </button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
            <FileBarChart className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold">{reports.filter((r) => r.report_type === 'pdf').length}</p>
            <p className="text-sm text-gray-500">PDF Reports</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
            <FileSpreadsheet className="w-6 h-6 text-brand-500" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold">{reports.filter((r) => r.report_type === 'csv').length}</p>
            <p className="text-sm text-gray-500">CSV Reports</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-sky-500" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold">{reports.length}</p>
            <p className="text-sm text-gray-500">Total Reports</p>
          </div>
        </div>
      </div>

      {/* Reports table */}
      <div className="card p-6">
        <SectionTitle
          title="All Reports"
          subtitle={`${reports.length} generated`}
          action={
            <button className="btn-ghost text-sm">
              <Filter className="w-4 h-4" /> Filter
            </button>
          }
        />
        {reports.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No reports generated yet.</p>
            <button onClick={() => setShowGenModal(true)} className="btn-primary">
              <FileText className="w-4 h-4" /> Generate Your First Report
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase border-b border-gray-100">
                  <th className="pb-3 font-medium">Report Name</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Farm</th>
                  <th className="pb-3 font-medium">Generated</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {reports.map((r) => {
                  const farm = farms.find((f) => f.id === r.farm_id);
                  return (
                    <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 font-medium text-gray-900">{r.report_name}</td>
                      <td className="py-3">
                        <Badge variant={r.report_type === 'pdf' ? 'danger' : 'success'}>
                          {r.report_type.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3 text-gray-600">{farm?.name || 'All Farms'}</td>
                      <td className="py-3 text-gray-500 text-xs">
                        {new Date(r.generated_at).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" title="View">
                            <Eye className="w-4 h-4 text-gray-500" />
                          </button>
                          <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" title="Download">
                            <Download className="w-4 h-4 text-gray-500" />
                          </button>
                          <button
                            onClick={() => deleteReport(r.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Generate modal */}
      {showGenModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowGenModal(false)}>
          <div className="card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-semibold text-lg mb-4">Generate New Report</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Report Name</label>
                <input
                  type="text"
                  value={genName}
                  onChange={(e) => setGenName(e.target.value)}
                  placeholder="e.g. Weekly Health Summary"
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Farm</label>
                <select value={genFarm} onChange={(e) => setGenFarm(e.target.value)} className="input-field">
                  <option value="">All Farms</option>
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Format</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setGenType('pdf')}
                    className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                      genType === 'pdf' ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
                    }`}
                  >
                    <FileBarChart className="w-5 h-5 mx-auto mb-1 text-red-500" />
                    <span className="text-sm font-medium">PDF</span>
                  </button>
                  <button
                    onClick={() => setGenType('csv')}
                    className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                      genType === 'csv' ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
                    }`}
                  >
                    <FileSpreadsheet className="w-5 h-5 mx-auto mb-1 text-brand-500" />
                    <span className="text-sm font-medium">CSV</span>
                  </button>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowGenModal(false)} className="btn-secondary flex-1 justify-center">
                  Cancel
                </button>
                <button onClick={generateReport} className="btn-primary flex-1 justify-center">
                  Generate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
