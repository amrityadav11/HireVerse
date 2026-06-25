import React, { useState } from 'react';
import { api } from '../../services/api';
import { Sparkles, Map, Compass, BookOpen, Layers } from 'lucide-react';

export default function AICareerRoadmap() {
  const [targetJob, setTargetJob] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!targetJob.trim()) return;
    try {
      setLoading(true);
      const data = await api.generateRoadmap(targetJob);
      if (data.success) {
        setRoadmap(data.data);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Map className="text-amber-400" size={24} />
          AI Career Roadmap
        </h1>
        <p className="text-sm text-slate-400">Generate a custom learning path with milestones and study resources to reach your dream role.</p>
      </div>

      {/* Target input form */}
      <form onSubmit={handleGenerate} className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Compass size={18} />
          </span>
          <input
            type="text"
            required
            placeholder="e.g. Senior Machine Learning Engineer, Cloud Architect"
            value={targetJob}
            onChange={(e) => setTargetJob(e.target.value)}
            className="w-full pl-10 pr-3 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 text-sm transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-lg shadow-primary-600/10"
        >
          <Sparkles size={16} className="fill-current" />
          {loading ? 'Plotting Path...' : 'Build Roadmap'}
        </button>
      </form>

      {/* Timeline view */}
      {roadmap ? (
        <div className="space-y-8 relative before:absolute before:inset-y-0 before:left-6 before:w-0.5 before:bg-slate-850 pl-1">
          {roadmap.map((phase, idx) => (
            <div key={idx} className="relative pl-12 group">
              {/* timeline node icon */}
              <div className="absolute left-3.5 top-0 w-5 h-5 rounded-full bg-slate-900 border-2 border-primary-500 flex items-center justify-center group-hover:scale-110 transition-transform"></div>

              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-primary-400 uppercase tracking-wider">{phase.phase}</span>
                  <h3 className="text-base font-bold text-white">{phase.goal}</h3>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                    <Layers size={14} className="text-indigo-400" />
                    Milestones Tasks
                  </h4>
                  <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                    {phase.steps?.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-850">
                  <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                    <BookOpen size={14} className="text-teal-400" />
                    Learning Resources
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {phase.resources?.map((res, rIdx) => (
                      <span key={rIdx} className="px-2.5 py-1 text-[10px] rounded bg-slate-950 border border-slate-850 text-slate-300 font-medium">
                        {res}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center text-slate-500 text-xs">
          Input your target job profile above to generate your customized career checkpoints roadmap.
        </div>
      )}
    </div>
  );
}
