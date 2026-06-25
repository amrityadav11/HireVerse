import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Users, Briefcase, IndianRupee, ShieldCheck, CreditCard, Building } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminAnalytics();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading platform statistics...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Super Admin Control Panel</h1>
        <p className="text-sm text-slate-400">Monitor overall user acquisitions, verification queues, and subscriptions revenues.</p>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Platform Users</p>
            <p className="text-2xl font-extrabold text-white mt-1">{stats?.users?.total || 0}</p>
          </div>
          <div className="p-3 bg-primary-500/10 text-primary-400 rounded-xl">
            <Users size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Active Job Postings</p>
            <p className="text-2xl font-extrabold text-white mt-1">{stats?.jobs?.active || 0}</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Briefcase size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Pending Verifications</p>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">
              {(stats?.pendingVerifications?.companies || 0) + (stats?.pendingVerifications?.agencies || 0)}
            </p>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <ShieldCheck size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Platform Revenue</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">₹{(stats?.revenue?.total || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <IndianRupee size={20} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: User segmentation */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <h3 className="text-sm font-bold text-slate-200">Users Distribution</h3>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Job Seekers</span>
                <span className="font-semibold text-slate-200">{stats?.users?.seekers || 0}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="bg-primary-500 h-full rounded-full"
                  style={{ width: `${(stats?.users?.seekers / (stats?.users?.total || 1)) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Enterprise Recruiters</span>
                <span className="font-semibold text-slate-200">{stats?.users?.recruiters || 0}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="bg-indigo-500 h-full rounded-full"
                  style={{ width: `${(stats?.users?.recruiters / (stats?.users?.total || 1)) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Recruitment Agencies</span>
                <span className="font-semibold text-slate-200">{stats?.users?.agencies || 0}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="bg-teal-500 h-full rounded-full"
                  style={{ width: `${(stats?.users?.agencies / (stats?.users?.total || 1)) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Verification links shortcuts */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <h3 className="text-sm font-bold text-slate-200">Pending Actions Queue</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-slate-950/40 border border-slate-850 space-y-2 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-300">Unverified Companies</h4>
                <p className="text-2xl font-extrabold text-amber-400 mt-1">{stats?.pendingVerifications?.companies || 0}</p>
              </div>
              <Link
                to="/admin/verifications"
                className="text-xs text-primary-400 hover:text-primary-300 font-semibold pt-4 block"
              >
                Review Companies &rarr;
              </Link>
            </div>

            <div className="p-5 rounded-xl bg-slate-950/40 border border-slate-850 space-y-2 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-300">Unverified Agencies</h4>
                <p className="text-2xl font-extrabold text-amber-400 mt-1">{stats?.pendingVerifications?.agencies || 0}</p>
              </div>
              <Link
                to="/admin/verifications"
                className="text-xs text-primary-400 hover:text-primary-300 font-semibold pt-4 block"
              >
                Review Agencies &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
