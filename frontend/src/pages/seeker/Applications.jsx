import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { FileCheck, MessageSquare, Calendar, Compass } from 'lucide-react';

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await api.getApplications();
      if (data.success) {
        setApps(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStartChat = async (recipientId) => {
    try {
      const data = await api.createChatRoom(recipientId);
      if (data.success) {
        navigate('/chat');
      }
    } catch (error) {
      alert('Could not start chat room: ' + error.message);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading application history...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Application Pipeline</h1>
        <p className="text-sm text-slate-400">Track interview invites, shortlists, and recruiter reviews.</p>
      </div>

      {apps.length === 0 ? (
        <div className="text-center py-12 glass-panel rounded-2xl border border-slate-800 space-y-4">
          <p className="text-sm text-slate-400">You haven't submitted any job applications yet.</p>
          <button
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-xs font-semibold rounded-lg text-white transition-all"
          >
            <Compass size={14} />
            Explore Jobs
          </button>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-xs text-slate-400 uppercase font-semibold">
                  <th className="p-4">Job Info</th>
                  <th className="p-4">Applied Date</th>
                  <th className="p-4">ATS Match</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Interviews</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-sm text-slate-300">
                {apps.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-200">{app.jobId?.title}</p>
                        <p className="text-xs text-slate-500">{app.jobId?.companyId?.name}</p>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-slate-400">
                      {new Date(app.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="p-4 font-bold text-slate-200">{app.atsScore}%</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                        app.status === 'selected' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        app.status === 'rejected' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        app.status === 'interviewing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        app.status === 'shortlisted' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {app.interviews && app.interviews.length > 0 ? (
                        <div className="space-y-1">
                          {app.interviews.map((round, idx) => (
                            <p key={idx} className="text-[10px] text-indigo-400 flex items-center gap-1">
                              <Calendar size={10} />
                              {round.roundName}: {new Date(round.scheduledTime).toLocaleDateString()}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">None Scheduled</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {app.jobId?.postedBy && (
                        <button
                          onClick={() => handleStartChat(app.jobId.postedBy)}
                          className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg hover:bg-slate-850 transition-all inline-flex items-center gap-1.5"
                          title="Message Recruiter"
                        >
                          <MessageSquare size={14} />
                          <span className="text-[10px] font-semibold hidden md:inline">Message</span>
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
