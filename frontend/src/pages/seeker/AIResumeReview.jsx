import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Sparkles, FileText, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

export default function AIResumeReview() {
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const fetchCurrentReview = async () => {
    try {
      setFetching(true);
      const data = await api.getSeekerProfile();
      if (data.success && data.data?.aiReview?.reviewedAt) {
        setReview(data.data.aiReview);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchCurrentReview();
  }, []);

  const handleReview = async () => {
    try {
      setLoading(true);
      const data = await api.reviewResume();
      if (data.success) {
        setReview(data.data);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="text-center py-20 text-slate-500">Checking resume scan status...</div>;
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Sparkles className="text-amber-400 fill-current animate-pulse" size={24} />
          AI Resume Reviewer
        </h1>
        <p className="text-sm text-slate-400">Scan your resume keywords matching structures, layout rules, and standard ATS expectations.</p>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-primary-500/10 text-primary-400 border border-primary-500/20 rounded-2xl">
              <FileText size={32} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-200">Semantics Profile Scanner</h3>
              <p className="text-xs text-slate-400 mt-0.5">Analyses terms against typical industry definitions.</p>
            </div>
          </div>

          <button
            onClick={handleReview}
            disabled={loading}
            className="w-full md:w-auto px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-primary-600/10"
          >
            {loading ? 'Analyzing...' : review ? 'Re-scan Profile' : 'Run Profile Scan'}
          </button>
        </div>

        {review ? (
          <div className="border-t border-slate-800 pt-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-around items-center gap-6 p-6 bg-slate-950/40 rounded-2xl border border-slate-850">
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">ATS Score Match</p>
                <div className="mt-2 text-5xl font-extrabold text-white">{review.atsScore}%</div>
                <div className="w-40 bg-slate-900 h-2 rounded-full mt-3 overflow-hidden border border-slate-850 mx-auto">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      review.atsScore >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${review.atsScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="text-xs text-slate-400 max-w-sm space-y-2">
                <p className="font-semibold text-slate-300">Analysis Summary:</p>
                <p>
                  Your profile matches most semantic parser structures. An ATS score above 70% indicates high likelihood of passing automatic filtering gates.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-200">Improvement Suggestions</h4>
              <div className="space-y-3">
                {review.suggestions?.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/20 border border-slate-850">
                    <ChevronRight size={14} className="text-primary-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-300 leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="border-t border-slate-800 pt-6 text-center py-12 text-slate-500 text-xs">
            No profile scan reports found. Click 'Run Profile Scan' above to scan your current profile.
          </div>
        )}
      </div>
    </div>
  );
}
