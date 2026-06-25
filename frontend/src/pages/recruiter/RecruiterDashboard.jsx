import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Briefcase, Users, Eye, BarChart, ArrowRight } from 'lucide-react';

export default function RecruiterDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const analyticRes = await api.getRecruiterAnalytics();
      const jobsRes = await api.getRecruiterJobs();
      if (analyticRes.success) setAnalytics(analyticRes.data);
      if (jobsRes.success) setJobs(jobsRes.data);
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
    return <div className="text-center py-20 text-slate-500">Loading recruiter analytics...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Recruitment Dashboard</h1>
        <p className="text-sm text-slate-400">Review candidate pipelines, post new roles, and track hire conversions.</p>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Active Jobs</p>
            <p className="text-2xl font-extrabold text-white mt-1">{analytics?.activeJobs || 0}</p>
          </div>
          <div className="p-3 bg-primary-500/10 text-primary-400 rounded-xl">
            <Briefcase size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Applicants</p>
            <p className="text-2xl font-extrabold text-white mt-1">{analytics?.totalApplicants || 0}</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Users size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Hired Offers</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">{analytics?.hired || 0}</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Users size={20} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Job Views</p>
            <p className="text-2xl font-extrabold text-white mt-1">{analytics?.views || 0}</p>
          </div>
          <div className="p-3 bg-slate-800 text-slate-400 rounded-xl">
            <Eye size={20} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left column: Hiring Funnel visual breakdown */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
            <BarChart size={16} />
            Hiring Funnel Status
          </h3>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-400">Shortlisted Candidates</span>
                <span className="text-slate-200">{analytics?.shortlisted || 0}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="bg-primary-500 h-full rounded-full"
                  style={{ width: `${(analytics?.shortlisted / (analytics?.totalApplicants || 1)) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-400">Interview Stage</span>
                <span className="text-slate-200">{analytics?.interviewing || 0}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="bg-indigo-500 h-full rounded-full"
                  style={{ width: `${(analytics?.interviewing / (analytics?.totalApplicants || 1)) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-400">Rejected Candidates</span>
                <span className="text-slate-200">{analytics?.rejected || 0}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="bg-red-500 h-full rounded-full"
                  style={{ width: `${(analytics?.rejected / (analytics?.totalApplicants || 1)) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 flex justify-between items-center text-xs text-slate-400">
            <span>Hire Conversion Rate</span>
            <span className="font-bold text-white">{analytics?.conversionRate || 0}%</span>
          </div>
        </div>

        {/* Right column: Recruiter Posted Jobs List */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-200">Active Job Postings</h3>
            <Link to="/post-job" className="text-xs font-semibold text-primary-400 hover:text-primary-300">
              + Post a Job
            </Link>
          </div>

          <div className="space-y-4">
            {jobs.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">You haven't posted any job openings yet.</div>
            ) : (
              jobs.slice(0, 3).map((job) => (
                <div key={job._id} className="flex justify-between items-center p-4 rounded-xl bg-slate-950/40 border border-slate-850">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-100">{job.title}</p>
                    <p className="text-[10px] text-slate-500">{job.location} &bull; {job.workMode}</p>
                  </div>

                  <Link
                    to={`/recruiter-jobs/${job._id}/applicants`}
                    className="flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300 transition-colors"
                  >
                    View Applicants <ArrowRight size={14} />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
