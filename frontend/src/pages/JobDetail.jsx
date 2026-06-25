import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../services/api';
import { MapPin, Briefcase, IndianRupee, Sparkles, CheckCircle2, AlertTriangle, Send } from 'lucide-react';

export default function JobDetail() {
  const { id } = useParams();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [applying, setApplying] = useState(false);

  // AI Gap analysis state
  const [aiLoading, setAiLoading] = useState(false);
  const [gapData, setGapData] = useState(null);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const data = await api.getJobById(id);
      if (data.success) {
        setJob(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    if (!isAuthenticated || user?.role !== 'seeker') return;
    try {
      const data = await api.getApplications();
      if (data.success) {
        const hasApplied = data.data.some(app => app.jobId?._id === id);
        setApplied(hasApplied);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerAIAnalysis = async () => {
    if (!isAuthenticated || user?.role !== 'seeker') return;
    try {
      setAiLoading(true);
      const data = await api.analyzeSkillGap(id);
      if (data.success) {
        setGapData(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
    checkApplicationStatus();
  }, [id]);

  useEffect(() => {
    if (job) {
      triggerAIAnalysis();
    }
  }, [job]);

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setApplying(true);
      const data = await api.applyJob(id);
      if (data.success) {
        setApplied(true);
        alert('Application submitted successfully!');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading job specifications...</div>;
  }

  if (!job) {
    return <div className="text-center py-20 text-red-400 font-semibold">Job not found.</div>;
  }

  return (
    <div className="space-y-8">
      {/* Back button */}
      <Link to="/jobs" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
        &larr; Back to Job Search
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Job Info Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-8 rounded-2xl border border-slate-800 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-white">{job.title}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary-500/10 text-primary-400 border border-primary-500/20 capitalize">
                  {job.jobType.replace('-', ' ')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
                <span className="font-semibold">{job.companyId?.name || 'Company Profile'}</span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <MapPin size={14} />
                  {job.location}
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 text-slate-400 capitalize">
                  <Briefcase size={14} />
                  {job.workMode}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6 grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase">Experience Required</p>
                <p className="text-sm font-bold text-slate-200">{job.experienceLevel}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase">Salary Range</p>
                <p className="text-sm font-bold text-slate-200">
                  ₹{job.salaryRange.min.toLocaleString()} - ₹{job.salaryRange.max.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase">Job Category</p>
                <p className="text-sm font-bold text-slate-200 capitalize">{job.category}</p>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6 space-y-4">
              <h3 className="text-base font-bold text-slate-200">Job Description</h3>
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.requirements && job.requirements.length > 0 && (
              <div className="border-t border-slate-800 pt-6 space-y-4">
                <h3 className="text-base font-bold text-slate-200">Responsibilities & Requirements</h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-slate-400 leading-relaxed">
                  {job.requirements.map((reqLine, idx) => (
                    <li key={idx}>{reqLine}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Apply CTA Card & AI Match Engine */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-center space-y-6">
            <h3 className="text-lg font-bold text-slate-200">Application Corner</h3>
            
            {user?.role === 'seeker' || !isAuthenticated ? (
              <button
                onClick={handleApply}
                disabled={applied || applying}
                className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-lg ${
                  applied
                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                    : 'bg-primary-600 hover:bg-primary-500 text-white shadow-primary-600/10'
                }`}
              >
                <Send size={16} />
                {applying ? 'Applying...' : applied ? 'Already Applied' : 'Apply Now'}
              </button>
            ) : (
              <div className="text-xs text-slate-400 p-4 border border-dashed border-slate-850 rounded-xl bg-slate-950/40">
                You are logged in as a <span className="text-primary-400 capitalize">{user.role}</span>. Applications are restricted to Job Seeker accounts.
              </div>
            )}
          </div>

          {/* AI Matching Widget */}
          {isAuthenticated && user?.role === 'seeker' && (
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 glow-border space-y-6">
              <div className="flex items-center gap-2 text-white">
                <Sparkles size={18} className="text-amber-400 fill-current" />
                <h3 className="text-base font-bold">AI Skill-Gap Analyzer</h3>
              </div>

              {aiLoading ? (
                <div className="text-center py-6 text-xs text-slate-500">Running AI semantic matching...</div>
              ) : gapData ? (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="inline-flex items-baseline gap-0.5">
                      <span className="text-4xl font-extrabold text-white">{gapData.matchPercentage}%</span>
                      <span className="text-xs font-semibold text-slate-400">Match</span>
                    </div>
                    {/* Visual Progress bar */}
                    <div className="w-full bg-slate-950 h-2 rounded-full mt-3 overflow-hidden border border-slate-850">
                      <div
                        className="bg-gradient-to-r from-primary-500 to-indigo-500 h-full rounded-full transition-all duration-1000"
                        style={{ width: `${gapData.matchPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Matching skills */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-400" />
                      Skills you have ({gapData.matchingSkills?.length || 0})
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {gapData.matchingSkills?.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 text-[10px] rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Missing skills */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                      <AlertTriangle size={14} className="text-amber-400" />
                      Missing Skills ({gapData.missingSkills?.length || 0})
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {gapData.missingSkills?.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 text-[10px] rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Recommendation Alerts */}
                  {gapData.recommendations && gapData.recommendations.length > 0 && (
                    <div className="bg-primary-500/5 border border-primary-500/10 rounded-xl p-4 space-y-2">
                      <h5 className="text-[10px] font-bold text-primary-400 uppercase tracking-wider">AI Recommendations</h5>
                      <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
                        {gapData.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-xs text-slate-500 py-6">Setup profile details to trigger matching scores.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
