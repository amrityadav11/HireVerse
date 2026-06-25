import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { FileCheck, CheckCircle2, XCircle, Clock, Sparkles, ArrowRight, User } from 'lucide-react';

export default function SeekerDashboard() {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const profileRes = await api.getSeekerProfile();
      const appsRes = await api.getApplications();
      const jobsRes = await api.searchJobs();

      if (profileRes.success) setProfile(profileRes.data);
      if (appsRes.success) setApplications(appsRes.data);
      if (jobsRes.success) {
        // Mock recommending jobs matching at least one seeker skill
        const seekerSkills = profileRes.data?.skills || [];
        const matches = jobsRes.data.filter(job => 
          job.skillsRequired.some(skill => 
            seekerSkills.some(ss => ss.toLowerCase().includes(skill.toLowerCase()))
          )
        );
        setRecommendedJobs(matches.slice(0, 3));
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

  const getStats = () => {
    const total = applications.length;
    const shortlisted = applications.filter(a => a.status === 'shortlisted').length;
    const interviewing = applications.filter(a => a.status === 'interviewing').length;
    const selected = applications.filter(a => a.status === 'selected').length;
    const rejected = applications.filter(a => a.status === 'rejected').length;

    return { total, shortlisted, interviewing, selected, rejected };
  };

  const stats = getStats();

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading candidate dashboard metrics...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Top Banner Welcome */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Hello, {profile?.userId?.name || 'Candidate'}!</h1>
          <p className="text-sm text-slate-400">Here's what is happening with your job applications pipeline today.</p>
        </div>
        <Link
          to="/profile"
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 text-sm font-semibold rounded-xl text-slate-200 hover:text-white transition-all"
        >
          <User size={16} />
          Edit Profile
        </Link>
      </div>

      {/* Analytics KPI counters */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Applied</p>
          <p className="text-2xl font-extrabold text-white">{stats.total}</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Shortlisted</p>
          <p className="text-2xl font-extrabold text-primary-400">{stats.shortlisted}</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Interviewing</p>
          <p className="text-2xl font-extrabold text-indigo-400">{stats.interviewing}</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hired Offers</p>
          <p className="text-2xl font-extrabold text-emerald-400">{stats.selected}</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Rejected</p>
          <p className="text-2xl font-extrabold text-red-400">{stats.rejected}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left column: Profile strength meter + AI matching tools quick navigation */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-200">Profile Completion</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between items-baseline text-xs">
                <span className="text-slate-400 font-medium">Strength Meter</span>
                <span className="text-white font-extrabold">{profile?.completionScore || 0}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full border border-slate-850 overflow-hidden">
                <div
                  className="bg-primary-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${profile?.completionScore || 0}%` }}
                ></div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Complete your experience, educational timeline, and skills keywords to boost recruiter search index discovery.
            </p>
          </div>

          {/* AI Shortcuts box */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 glow-border space-y-4">
            <div className="flex items-center gap-1.5 text-white">
              <Sparkles size={16} className="text-amber-400 fill-current" />
              <h3 className="text-sm font-bold">AI Recruitment Suite</h3>
            </div>

            <div className="space-y-2">
              <Link
                to="/ai-review"
                className="block p-3 rounded-xl bg-slate-950 border border-slate-850 hover:border-primary-500/20 text-xs font-semibold text-slate-300 hover:text-white transition-all"
              >
                Scan Resume ATS Score &rarr;
              </Link>
              <Link
                to="/ai-roadmap"
                className="block p-3 rounded-xl bg-slate-950 border border-slate-850 hover:border-primary-500/20 text-xs font-semibold text-slate-300 hover:text-white transition-all"
              >
                Plan Career Milestones &rarr;
              </Link>
              <Link
                to="/ai-mock"
                className="block p-3 rounded-xl bg-slate-950 border border-slate-850 hover:border-primary-500/20 text-xs font-semibold text-slate-300 hover:text-white transition-all"
              >
                Start AI Mock Interview &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Right column: Recent Applications + Recommended list */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applications list */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-200">Recent Applications</h3>
              <Link to="/applications" className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-0.5">
                View All <ArrowRight size={12} />
              </Link>
            </div>

            <div className="space-y-4">
              {applications.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500">You haven't applied to any jobs yet.</div>
              ) : (
                applications.slice(0, 3).map((app) => (
                  <div key={app._id} className="flex justify-between items-center p-3 rounded-xl bg-slate-950/40 border border-slate-850">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-100">{app.jobId?.title}</p>
                      <p className="text-[10px] text-slate-400">{app.jobId?.companyId?.name}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-semibold text-slate-400">ATS Match: {app.atsScore}%</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold capitalize ${
                        app.status === 'selected' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        app.status === 'rejected' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        app.status === 'interviewing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recommended list */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-200">Recommended for your skillset</h3>

            <div className="space-y-4">
              {recommendedJobs.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500">Define your profile skills to get matches.</div>
              ) : (
                recommendedJobs.map((job) => (
                  <div key={job._id} className="flex justify-between items-center p-4 rounded-xl bg-slate-950/40 border border-slate-850 hover:border-slate-700 transition-colors">
                    <div>
                      <Link to={`/jobs/${job._id}`} className="text-xs font-bold text-slate-100 hover:text-primary-400 transition-colors">{job.title}</Link>
                      <p className="text-[10px] text-slate-400 mt-0.5">{job.companyId?.name} &bull; {job.location}</p>
                    </div>
                    <Link
                      to={`/jobs/${job._id}`}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-semibold rounded-lg text-slate-200 hover:text-white transition-all"
                    >
                      Apply Now
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
