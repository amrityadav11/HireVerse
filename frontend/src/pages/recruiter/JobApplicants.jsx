import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { Users, Sparkles, Check, X, Calendar, MessageSquare, Plus, FileText, ChevronRight, Download, Award, Briefcase } from 'lucide-react';

export default function JobApplicants() {
  const { id } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeApp, setActiveApp] = useState(null); // Selected candidate details

  // Action Panel states
  const [notesText, setNotesText] = useState('');
  const [screeningNotes, setScreeningNotes] = useState('');
  
  // Interview scheduler state
  const [showScheduler, setShowScheduler] = useState(false);
  const [roundName, setRoundName] = useState('Technical Interview 1');
  const [scheduledTime, setScheduledTime] = useState('');
  const [locationLink, setLocationLink] = useState('https://meet.google.com/abc-defg-hij');
  const [interviewer, setInterviewer] = useState('');

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const res = await api.getJobApplicants(id);
      if (res.success) {
        setApplicants(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, [id]);

  const handleUpdateStatus = async (appId, status) => {
    try {
      const res = await api.updateApplicantStatus(appId, status, screeningNotes);
      if (res.success) {
        alert(`Candidate status updated to ${status}`);
        fetchApplicants();
        // Update local selected candidate status
        if (activeApp && activeApp._id === appId) {
          setActiveApp({ ...activeApp, status, screeningNotes });
        }
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!notesText.trim()) return;
    try {
      const res = await api.addApplicantNote(activeApp._id, notesText);
      if (res.success) {
        setNotesText('');
        // Refresh applicant data
        fetchApplicants();
        setActiveApp(res.data);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    try {
      const payload = { roundName, scheduledTime, locationLink, interviewer };
      const res = await api.scheduleInterview(activeApp._id, payload);
      if (res.success) {
        alert('Interview scheduled successfully!');
        setShowScheduler(false);
        fetchApplicants();
        setActiveApp(res.data);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportCSV = () => {
    if (applicants.length === 0) {
      alert("No applicant data to export.");
      return;
    }

    const headers = [
      "Candidate Name",
      "Email",
      "Application Status",
      "ATS Score",
      "Application Date",
      "Resume URL",
      "Skills",
      "Work Experience",
      "Education Qualifications"
    ];

    const rows = applicants.map(app => {
      const name = app.seekerId?.name || "";
      const email = app.seekerId?.email || "";
      const status = app.status || "";
      const atsScore = app.atsScore || 0;
      const appliedDate = new Date(app.createdAt).toLocaleDateString();
      const resumeUrl = app.resumeUrl || "";
      
      const skills = app.profile?.skills?.join("; ") || "";

      const expSummary = app.profile?.experience?.map(e => 
        `${e.role} at ${e.company} (${e.startDate ? new Date(e.startDate).getFullYear() : ''}-${e.current ? 'Present' : (e.endDate ? new Date(e.endDate).getFullYear() : '')})`
      ).join("; ") || "";

      const eduSummary = app.profile?.education?.map(edu => 
        `${edu.degree} in ${edu.fieldOfStudy || ''} from ${edu.institution} (${edu.startYear}-${edu.endYear || ''})`
      ).join("; ") || "";

      return [
        `"${name.replace(/"/g, '""')}"`,
        `"${email.replace(/"/g, '""')}"`,
        `"${status.replace(/"/g, '""')}"`,
        atsScore,
        `"${appliedDate}"`,
        `"${resumeUrl.replace(/"/g, '""')}"`,
        `"${skills.replace(/"/g, '""')}"`,
        `"${expSummary.replace(/"/g, '""')}"`,
        `"${eduSummary.replace(/"/g, '""')}"`
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `applicants_job_${id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading applicant pipeline...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Users className="text-primary-400" size={24} />
            Applicant Tracking System (ATS)
          </h1>
          <p className="text-sm text-slate-400">Manage candidate funnel, review scores, and schedule evaluations.</p>
        </div>

        {applicants.length > 0 && (
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-xs font-semibold rounded-xl text-white transition-all shadow-lg shadow-primary-600/10 self-start md:self-auto"
          >
            <Download size={14} />
            Export Candidates (CSV)
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Applicants funnel list */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 h-fit">
          <h3 className="text-sm font-bold text-slate-200">Candidates List</h3>
          
          <div className="space-y-3">
            {applicants.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No applicants have applied yet.</p>
            ) : (
              applicants.map((app) => (
                <div
                  key={app._id}
                  onClick={() => {
                    setActiveApp(app);
                    setScreeningNotes(app.screeningNotes || '');
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    activeApp?._id === app._id
                      ? 'bg-primary-500/10 border-primary-500 text-slate-100'
                      : 'bg-slate-950/40 border-slate-905 text-slate-300 hover:border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-xs font-bold">{app.seekerId?.name}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{app.seekerId?.email}</p>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                      app.status === 'selected' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      app.status === 'rejected' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      app.status === 'interviewing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {app.status}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between items-center text-[10px] border-t border-slate-900 pt-2 text-slate-400">
                    <span>ATS Match: <strong className="text-white font-bold">{app.atsScore}%</strong></span>
                    <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Selected Candidate Detailed review drawer */}
        <div className="lg:col-span-2 space-y-6">
          {activeApp ? (
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-white">{activeApp.seekerId?.name}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Contact: {activeApp.seekerId?.email}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateStatus(activeApp._id, 'shortlisted')}
                    className="px-3 py-1.5 bg-primary-600/15 border border-primary-500/20 hover:bg-primary-600 hover:text-white text-xs font-semibold rounded-lg text-primary-400 transition-all"
                  >
                    Shortlist
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(activeApp._id, 'rejected')}
                    className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 hover:bg-red-600 hover:text-white text-xs font-semibold rounded-lg text-red-400 transition-all"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(activeApp._id, 'selected')}
                    className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-600 hover:text-white text-xs font-semibold rounded-lg text-emerald-400 transition-all"
                  >
                    Hire
                  </button>
                </div>
              </div>

              {/* Candidate Info details section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <FileText size={14} className="text-indigo-400" />
                  <span>Resume & Details</span>
                </div>
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Attached Resume PDF:</span>
                  <a
                    href={activeApp.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary-400 hover:text-primary-300 font-bold"
                  >
                    Download Resume
                  </a>
                </div>
              </div>

              {/* Detailed Skills & Qualifications */}
              {activeApp.profile && (
                <div className="grid md:grid-cols-2 gap-6 border-t border-slate-800 pt-6">
                  {/* Skills & Education */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Skills</span>
                      {activeApp.profile.skills && activeApp.profile.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeApp.profile.skills.map((s, idx) => (
                            <span key={idx} className="px-2 py-1 bg-slate-950 border border-slate-850 rounded-lg text-[10px] font-medium text-slate-300">
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-500 italic">No skills listed</p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                        <Award size={12} className="text-primary-400" /> Education History
                      </span>
                      {activeApp.profile.education && activeApp.profile.education.length > 0 ? (
                        <div className="space-y-2">
                          {activeApp.profile.education.map((edu, idx) => (
                            <div key={idx} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl space-y-1">
                              <p className="text-xs font-bold text-slate-200">{edu.degree} &bull; <span className="text-primary-400 text-[10px]">{edu.fieldOfStudy}</span></p>
                              <p className="text-[10px] text-slate-400">{edu.institution}</p>
                              <p className="text-[9px] text-slate-500">{edu.startYear} - {edu.endYear || 'Present'}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-500 italic">No education details listed</p>
                      )}
                    </div>
                  </div>

                  {/* Work Experience */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                      <Briefcase size={12} className="text-primary-400" /> Work Experience
                    </span>
                    {activeApp.profile.experience && activeApp.profile.experience.length > 0 ? (
                      <div className="space-y-2">
                        {activeApp.profile.experience.map((exp, idx) => (
                          <div key={idx} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl space-y-1">
                            <p className="text-xs font-bold text-slate-205">{exp.role}</p>
                            <p className="text-[10px] text-primary-400">{exp.company}</p>
                            <p className="text-[9px] text-slate-505">
                              {exp.startDate ? new Date(exp.startDate).toLocaleDateString() : ''} - {exp.current ? 'Present' : (exp.endDate ? new Date(exp.endDate).toLocaleDateString() : '')}
                            </p>
                            {exp.description && (
                              <p className="text-[10px] text-slate-400 leading-normal pt-1">{exp.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 italic">No experience listed</p>
                    )}
                  </div>
                </div>
              )}

              {/* Screening inputs review */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-400 block">Candidate Screening Notes</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={screeningNotes}
                    onChange={(e) => setScreeningNotes(e.target.value)}
                    placeholder="Enter review feedback summary..."
                    className="flex-1 bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    onClick={() => handleUpdateStatus(activeApp._id, activeApp.status)}
                    className="px-4 py-2 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-xs font-semibold rounded-lg text-slate-200"
                  >
                    Update
                  </button>
                </div>
              </div>

              {/* Internal Notes logs */}
              <div className="border-t border-slate-800 pt-6 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Internal Review Log</h4>
                <div className="space-y-3">
                  {activeApp.notes?.map((n, idx) => (
                    <div key={idx} className="p-3 bg-slate-950/20 border border-slate-850 rounded-xl text-xs space-y-1">
                      <div className="flex justify-between text-slate-500 font-semibold">
                        <span>{n.author}</span>
                        <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{n.content}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddNote} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    placeholder="Add internal feedback note..."
                    className="flex-1 bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-xs font-semibold rounded-lg text-white"
                  >
                    Post Note
                  </button>
                </form>
              </div>

              {/* Interview scheduler widget */}
              <div className="border-t border-slate-800 pt-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scheduled Interviews</h4>
                  <button
                    onClick={() => setShowScheduler(!showScheduler)}
                    className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-0.5"
                  >
                    <Plus size={14} /> Schedule Interview
                  </button>
                </div>

                {showScheduler && (
                  <form onSubmit={handleScheduleInterview} className="p-4 bg-slate-950 rounded-xl border border-slate-850 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-semibold text-slate-400 block mb-1">Round Name</label>
                        <input
                          type="text"
                          required
                          value={roundName}
                          onChange={(e) => setRoundName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-400 block mb-1">Scheduled Time</label>
                        <input
                          type="datetime-local"
                          required
                          value={scheduledTime}
                          onChange={(e) => setScheduledTime(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-semibold text-slate-400 block mb-1">Location / Meeting URL</label>
                        <input
                          type="text"
                          required
                          value={locationLink}
                          onChange={(e) => setLocationLink(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-400 block mb-1">Interviewer Name</label>
                        <input
                          type="text"
                          required
                          value={interviewer}
                          onChange={(e) => setInterviewer(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowScheduler(false)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-xs font-semibold rounded-lg text-slate-400"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-primary-600 hover:bg-primary-500 text-xs font-semibold rounded-lg text-white"
                      >
                        Confirm Schedule
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {activeApp.interviews?.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center">No interviews scheduled yet.</p>
                  ) : (
                    activeApp.interviews?.map((round, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-slate-950/40 border border-slate-850 text-xs">
                        <div className="space-y-1">
                          <p className="font-bold text-slate-200">{round.roundName} &bull; <span className="text-primary-400">Interviewer: {round.interviewer}</span></p>
                          <p className="text-slate-500">{new Date(round.scheduledTime).toLocaleString()}</p>
                        </div>

                        <a
                          href={round.locationLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1 bg-slate-900 border border-slate-800 hover:border-primary-500/20 rounded-md text-[10px] font-bold text-slate-300"
                        >
                          Join Meeting
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center text-slate-500 text-xs">
              Select a candidate from the left panel to review profiles, update pipeline status, or schedule meetings.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
