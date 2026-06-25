import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Building, Plus, Save, Globe, Briefcase } from 'lucide-react';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Form inputs
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');

  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await api.getClients();
      if (res.success) {
        setClients(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleAddClient = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const res = await api.addClient({ name, website, industry });
      if (res.success) {
        setName('');
        setWebsite('');
        setIndustry('');
        setAdding(false);
        fetchClients();
        alert('Client company added successfully!');
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading clients registry...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Client Companies</h1>
          <p className="text-sm text-slate-400">Manage client organizations you submit job positions for.</p>
        </div>

        <button
          onClick={() => setAdding(!adding)}
          className="flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300 transition-colors"
        >
          <Plus size={16} /> Add Partner Client
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAddClient} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 max-w-xl">
          <h3 className="text-sm font-bold text-slate-200">Register Partner Company</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Company Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Website URL</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://clientcorp.com"
                className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Industry</label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Fintech, E-Commerce"
              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="px-3 py-1.5 bg-slate-900 border border-slate-850 text-xs font-semibold rounded-lg text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-primary-600 hover:bg-primary-500 text-xs font-semibold rounded-lg text-white"
            >
              Save Client
            </button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.length === 0 ? (
          <p className="text-sm text-slate-500 col-span-full">No partner companies added yet.</p>
        ) : (
          clients.map((client) => (
            <div key={client._id} className="glass-panel p-5 rounded-2xl border border-slate-805 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-100">{client.name}</h3>
                  <p className="text-[10px] text-slate-400 capitalize mt-0.5">{client.industry || 'General Industry'}</p>
                </div>
                <div className="p-2 bg-slate-950 rounded-xl border border-slate-850 text-slate-500">
                  <Building size={16} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-900 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Globe size={12} />
                  {client.website ? (
                    <a href={client.website} target="_blank" rel="noreferrer" className="hover:text-primary-400">{client.website.replace('https://', '')}</a>
                  ) : (
                    'No Web domain'
                  )}
                </span>
                
                <span className="flex items-center gap-0.5">
                  Verification: <strong className={client.isVerified ? 'text-emerald-400' : 'text-slate-500'}>{client.isVerified ? 'Verified' : 'Pending'}</strong>
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
