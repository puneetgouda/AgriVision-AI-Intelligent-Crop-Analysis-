import { useEffect, useState } from 'react';
import { Plus, Sprout, MapPin, Trash2, Edit3, X, Layers, Ruler } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Farm, Field } from '../lib/supabase';
import { Badge } from '../components/ui';

export default function Farms() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [expandedFarm, setExpandedFarm] = useState<string | null>(null);

  const [farmForm, setFarmForm] = useState({
    name: '',
    location: '',
    total_area_ha: '',
    latitude: '',
    longitude: '',
    crop_type: '',
    owner_name: '',
  });
  const [fieldForm, setFieldForm] = useState({
    farm_id: '',
    name: '',
    area_ha: '',
    crop_type: '',
    growth_stage: '',
    soil_type: '',
    latitude: '',
    longitude: '',
  });

  const load = async () => {
    const [f, fi] = await Promise.all([
      supabase.from('farms').select('*').order('created_at', { ascending: false }),
      supabase.from('fields').select('*').order('created_at', { ascending: false }),
    ]);
    setFarms(f.data || []);
    setFields(fi.data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const addFarm = async () => {
    if (!farmForm.name) return;
    await supabase.from('farms').insert({
      name: farmForm.name,
      location: farmForm.location || null,
      total_area_ha: farmForm.total_area_ha ? parseFloat(farmForm.total_area_ha) : null,
      latitude: farmForm.latitude ? parseFloat(farmForm.latitude) : null,
      longitude: farmForm.longitude ? parseFloat(farmForm.longitude) : null,
      crop_type: farmForm.crop_type || null,
      owner_name: farmForm.owner_name || null,
    });
    setShowFarmModal(false);
    setFarmForm({ name: '', location: '', total_area_ha: '', latitude: '', longitude: '', crop_type: '', owner_name: '' });
    load();
  };

  const addField = async () => {
    if (!fieldForm.name || !fieldForm.farm_id) return;
    await supabase.from('fields').insert({
      farm_id: fieldForm.farm_id,
      name: fieldForm.name,
      area_ha: fieldForm.area_ha ? parseFloat(fieldForm.area_ha) : null,
      crop_type: fieldForm.crop_type || null,
      growth_stage: fieldForm.growth_stage || null,
      soil_type: fieldForm.soil_type || null,
      latitude: fieldForm.latitude ? parseFloat(fieldForm.latitude) : null,
      longitude: fieldForm.longitude ? parseFloat(fieldForm.longitude) : null,
    });
    setShowFieldModal(false);
    setFieldForm({ farm_id: '', name: '', area_ha: '', crop_type: '', growth_stage: '', soil_type: '', latitude: '', longitude: '' });
    load();
  };

  const deleteFarm = async (id: string) => {
    await supabase.from('farms').delete().eq('id', id);
    load();
  };

  const deleteField = async (id: string) => {
    await supabase.from('fields').delete().eq('id', id);
    load();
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
        <p className="text-sm text-gray-500">Manage your farms and individual fields</p>
        <div className="flex gap-2">
          <button onClick={() => setShowFieldModal(true)} className="btn-secondary text-sm">
            <Layers className="w-4 h-4" /> Add Field
          </button>
          <button onClick={() => setShowFarmModal(true)} className="btn-primary text-sm">
            <Plus className="w-4 h-4" /> Add Farm
          </button>
        </div>
      </div>

      {/* Farm cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {farms.map((farm) => {
          const farmFields = fields.filter((f) => f.farm_id === farm.id);
          const isExpanded = expandedFarm === farm.id;
          return (
            <div key={farm.id} className="card overflow-hidden">
              <div className="p-5 bg-gradient-to-br from-brand-50 to-sky-50 border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-sm">
                      <Sprout className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-gray-900">{farm.name}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {farm.location || 'No location set'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setExpandedFarm(isExpanded ? null : farm.id)}
                      className="p-1.5 rounded-lg hover:bg-white/60 transition-colors"
                    >
                      <Edit3 className="w-4 h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={() => deleteFarm(farm.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-2.5 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Crop</p>
                    <p className="text-sm font-semibold text-gray-900">{farm.crop_type || 'N/A'}</p>
                  </div>
                  <div className="text-center p-2.5 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Area</p>
                    <p className="text-sm font-semibold text-gray-900">{farm.total_area_ha || 0} ha</p>
                  </div>
                  <div className="text-center p-2.5 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Fields</p>
                    <p className="text-sm font-semibold text-gray-900">{farmFields.length}</p>
                  </div>
                </div>

                <button
                  onClick={() => setExpandedFarm(isExpanded ? null : farm.id)}
                  className="w-full text-sm text-brand-600 font-medium hover:text-brand-700 transition-colors flex items-center justify-center gap-1"
                >
                  {isExpanded ? 'Hide fields' : `View ${farmFields.length} fields`}
                </button>

                {isExpanded && (
                  <div className="mt-4 space-y-2 animate-fade-in">
                    {farmFields.map((field) => (
                      <div key={field.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <Ruler className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{field.name}</p>
                          <p className="text-xs text-gray-500">
                            {field.area_ha}ha - {field.crop_type} - {field.growth_stage}
                          </p>
                        </div>
                        <Badge variant="info">{field.soil_type || 'N/A'}</Badge>
                        <button
                          onClick={() => deleteField(field.id)}
                          className="p-1 rounded hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        </button>
                      </div>
                    ))}
                    {farmFields.length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-2">No fields in this farm yet.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {farms.length === 0 && (
        <div className="card p-12 text-center">
          <Sprout className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">No farms registered yet.</p>
          <button onClick={() => setShowFarmModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Your First Farm
          </button>
        </div>
      )}

      {/* Farm modal */}
      {showFarmModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowFarmModal(false)}>
          <div className="card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Add New Farm</h3>
              <button onClick={() => setShowFarmModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Farm Name *</label>
                <input value={farmForm.name} onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })} className="input-field" placeholder="Green Valley Farm" />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Location</label>
                <input value={farmForm.location} onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })} className="input-field" placeholder="Pune, Maharashtra" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Total Area (ha)</label>
                <input type="number" value={farmForm.total_area_ha} onChange={(e) => setFarmForm({ ...farmForm, total_area_ha: e.target.value })} className="input-field" placeholder="45.5" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Crop Type</label>
                <input value={farmForm.crop_type} onChange={(e) => setFarmForm({ ...farmForm, crop_type: e.target.value })} className="input-field" placeholder="Wheat" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Latitude</label>
                <input type="number" step="0.0001" value={farmForm.latitude} onChange={(e) => setFarmForm({ ...farmForm, latitude: e.target.value })} className="input-field" placeholder="18.5204" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Longitude</label>
                <input type="number" step="0.0001" value={farmForm.longitude} onChange={(e) => setFarmForm({ ...farmForm, longitude: e.target.value })} className="input-field" placeholder="73.8567" />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Owner Name</label>
                <input value={farmForm.owner_name} onChange={(e) => setFarmForm({ ...farmForm, owner_name: e.target.value })} className="input-field" placeholder="Rajesh Kumar" />
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <button onClick={() => setShowFarmModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={addFarm} className="btn-primary flex-1 justify-center">Add Farm</button>
            </div>
          </div>
        </div>
      )}

      {/* Field modal */}
      {showFieldModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowFieldModal(false)}>
          <div className="card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Add New Field</h3>
              <button onClick={() => setShowFieldModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Farm *</label>
                <select value={fieldForm.farm_id} onChange={(e) => setFieldForm({ ...fieldForm, farm_id: e.target.value })} className="input-field">
                  <option value="">Select a farm</option>
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Field Name *</label>
                <input value={fieldForm.name} onChange={(e) => setFieldForm({ ...fieldForm, name: e.target.value })} className="input-field" placeholder="Field A - North" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Area (ha)</label>
                <input type="number" value={fieldForm.area_ha} onChange={(e) => setFieldForm({ ...fieldForm, area_ha: e.target.value })} className="input-field" placeholder="12.5" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Crop Type</label>
                <input value={fieldForm.crop_type} onChange={(e) => setFieldForm({ ...fieldForm, crop_type: e.target.value })} className="input-field" placeholder="Wheat" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Growth Stage</label>
                <input value={fieldForm.growth_stage} onChange={(e) => setFieldForm({ ...fieldForm, growth_stage: e.target.value })} className="input-field" placeholder="Tillering" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Soil Type</label>
                <input value={fieldForm.soil_type} onChange={(e) => setFieldForm({ ...fieldForm, soil_type: e.target.value })} className="input-field" placeholder="Loam" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Latitude</label>
                <input type="number" step="0.0001" value={fieldForm.latitude} onChange={(e) => setFieldForm({ ...fieldForm, latitude: e.target.value })} className="input-field" placeholder="18.5210" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Longitude</label>
                <input type="number" step="0.0001" value={fieldForm.longitude} onChange={(e) => setFieldForm({ ...fieldForm, longitude: e.target.value })} className="input-field" placeholder="73.8570" />
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <button onClick={() => setShowFieldModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={addField} className="btn-primary flex-1 justify-center">Add Field</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
