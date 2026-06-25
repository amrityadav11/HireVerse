import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Save, Building, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AgencyProfile() {
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Edit fields
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getAgencyProfile();
      if (data.success && data.data) {
        const a = data.data;
        setAgency(a);
        setName(a.name || '');
        setWebsite(a.website || '');
        setDescription(a.description || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const body = { name, website, description };
      const data = await api.updateAgencyProfile(body);
      if (data.success) {
        setAgency(data.data);
        alert('Agency profile updated successfully!');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading agency profile specifications...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Agency Settings</h1>
        <p className="text-sm text-slate-400">Configure your recruitment firm parameters visible on representing pipelines.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Verification banner status */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-400 font-semibold">Verification Status:</span>
          {agency?.isVerified ? (
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
              <CheckCircle2 size={12} /> Verified Agency Partner
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-amber-400 font-bold bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20">
              <ShieldAlert size={12} /> Pending Verification Review
            </span>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 pb-2 border-b border-slate-800">
            <Building size={16} /> Basic Specifications
          </h3>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Agency Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Website URL</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://globalplacements.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Description</label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your firm's domain specialties, placement models, and track record..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold bg-primary-600 hover:bg-primary-500 text-white transition-all shadow-lg shadow-primary-600/10"
        >
          <Save size={16} />
          {saving ? 'Saving changes...' : 'Save Agency Profile'}
        </button>
      </form>
    </div>
  );
}
