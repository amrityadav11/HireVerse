import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Building, ShieldCheck, Check, X } from 'lucide-react';

export default function Verifications() {
  const [companies, setCompanies] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const compRes = await api.getPendingCompanies();
      const agRes = await api.getPendingAgencies();
      if (compRes.success) setCompanies(compRes.data);
      if (agRes.success) setAgencies(agRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleVerifyCompany = async (id, isVerified) => {
    try {
      const res = await api.verifyCompany(id, isVerified);
      if (res.success) {
        alert('Company verification updated!');
        fetchVerifications();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleVerifyAgency = async (id, isVerified) => {
    try {
      const res = await api.verifyAgency(id, isVerified);
      if (res.success) {
        alert('Agency verification updated!');
        fetchVerifications();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading verifications queues...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <ShieldCheck className="text-primary-400" size={24} />
          Verification Audits Queue
        </h1>
        <p className="text-sm text-slate-400">Review organization registration papers and grant platform access permission.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Companies Verifications */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Companies Pending Review ({companies.length})</h3>

          <div className="space-y-4">
            {companies.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No companies awaiting verifications.</p>
            ) : (
              companies.map((c) => (
                <div key={c._id} className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-100">{c.name}</p>
                    <p className="text-slate-400 capitalize mt-0.5">{c.industry} &bull; {c.website}</p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerifyCompany(c._id, true)}
                      className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500 hover:text-slate-950 transition-all border border-emerald-500/20"
                      title="Verify Company"
                    >
                      <Check size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Agencies Verifications */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Agencies Pending Review ({agencies.length})</h3>

          <div className="space-y-4">
            {agencies.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No recruitment agencies awaiting verifications.</p>
            ) : (
              agencies.map((a) => (
                <div key={a._id} className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-100">{a.name}</p>
                    <p className="text-slate-400 capitalize mt-0.5">{a.website || 'No Web Address'}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerifyAgency(a._id, true)}
                      className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500 hover:text-slate-950 transition-all border border-emerald-500/20"
                      title="Verify Agency"
                    >
                      <Check size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
