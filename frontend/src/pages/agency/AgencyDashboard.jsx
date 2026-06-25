import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Users, Briefcase, IndianRupee, Landmark, Building, ArrowRight } from 'lucide-react';

export default function AgencyDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.getAgencyAnalytics();
      if (res.success) {
        setAnalytics(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading agency dashboard statistics...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Agency Portal</h1>
          <p className="text-sm text-slate-400">Track client jobs postings, database candidates, and commission earnings.</p>
        </div>
        <Link
          to="/post-job"
          className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-sm font-semibold rounded-xl text-white transition-all shadow-md shadow-primary-600/10"
        >
          Submit Placement Job
        </Link>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Jobs Submitted</p>
            <p className="text-2xl font-extrabold text-white mt-1">{analytics?.totalJobsPosted || 0}</p>
          </div>
          <div className="p-3 bg-primary-500/10 text-primary-400 rounded-xl">
            <Briefcase size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Client Companies</p>
            <p className="text-2xl font-extrabold text-white mt-1">{analytics?.clientsCount || 0}</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Building size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Candidates Database</p>
            <p className="text-2xl font-extrabold text-white mt-1">{analytics?.databaseCount || 0}</p>
          </div>
          <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl">
            <Users size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Placements</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">{analytics?.activePlacements || 0}</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <CheckCircleIcon size={20} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Commission Tracker Card */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 pb-2 border-b border-slate-800">
            <Landmark size={16} className="text-amber-400" />
            Placement Commissions
          </h3>

          <div className="space-y-4 text-center py-6 bg-slate-950/40 rounded-xl border border-slate-850">
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Estimated Revenue</p>
            <p className="text-3xl font-extrabold text-white">₹{(analytics?.commissionEarned || 0).toLocaleString()}</p>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Revenue estimated using flat-rate contracts matching succeeded placements (₹15,000 flat per candidate hire).
          </p>
        </div>

        {/* Right Column: Client relationships navigation shortcut */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-200">Associated Clients</h3>
            <Link to="/agency-clients" className="text-xs font-semibold text-primary-400 hover:text-primary-300">
              Manage Clients
            </Link>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 flex justify-between items-center text-xs">
              <span className="text-slate-400">Total registered partner companies:</span>
              <span className="font-bold text-white">{analytics?.clientsCount || 0}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Agencies can represent multiple clients on HireVerse. When posting jobs, selection fields assign recruitment pipeline ownership and recruiter dashboard redirects correctly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple Icon fallback
function CheckCircleIcon({ size }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check-circle">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}
