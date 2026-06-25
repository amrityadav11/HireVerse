import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Briefcase, Eye, Users, ChevronRight } from 'lucide-react';

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.getRecruiterJobs();
      if (res.success) {
        setJobs(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleCloseJob = async (id) => {
    if (!window.confirm('Are you sure you want to close this job listing?')) return;
    try {
      const res = await api.deleteJob(id);
      if (res.success) {
        alert('Job closed successfully.');
        fetchJobs();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading organizations job list...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Manage Job Openings</h1>
          <p className="text-sm text-slate-400">Track analytics views, applications volume, and job listings status.</p>
        </div>
        <Link
          to="/post-job"
          className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-sm font-semibold rounded-xl text-white transition-all shadow-md shadow-primary-600/10"
        >
          Post a Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-12 glass-panel rounded-2xl border border-slate-800 text-slate-400 text-sm">
          No job listings found. Click 'Post a Job' to publish one.
        </div>
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-xs text-slate-400 uppercase font-semibold">
                  <th className="p-4">Job Details</th>
                  <th className="p-4">Location & Mode</th>
                  <th className="p-4">Views</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Applicants Link</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-sm text-slate-300">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-200">{job.title}</p>
                        <p className="text-xs text-slate-500 capitalize">{job.jobType.replace('-', ' ')} &bull; {job.category}</p>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-slate-400 capitalize">
                      {job.location} &bull; {job.workMode}
                    </td>
                    <td className="p-4 text-slate-400">
                      <span className="flex items-center gap-1">
                        <Eye size={14} />
                        {job.views || 0}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                        job.status === 'open' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <Link
                        to={`/recruiter-jobs/${job._id}/applicants`}
                        className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-0.5"
                      >
                        <Users size={14} className="mr-1" />
                        View Candidates
                      </Link>
                    </td>
                    <td className="p-4 text-right">
                      {job.status === 'open' && (
                        <button
                          onClick={() => handleCloseJob(job._id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-lg transition-all"
                        >
                          Close Role
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
