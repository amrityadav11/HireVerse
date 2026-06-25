import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../../services/api';
import { Sparkles, Save, ListTodo, Plus, Trash2 } from 'lucide-react';

export default function PostJob() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('0-2 years');
  const [minSalary, setMinSalary] = useState(300000);
  const [maxSalary, setMaxSalary] = useState(800000);
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('remote');
  const [jobType, setJobType] = useState('full-time');
  const [category, setCategory] = useState('normal');

  // Client list for agency
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');

  // Add Client Modal states
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientWebsite, setNewClientWebsite] = useState('');
  const [newClientIndustry, setNewClientIndustry] = useState('');
  const [addingClient, setAddingClient] = useState(false);

  // Requirements
  const [requirements, setRequirements] = useState(['']);

  // Screening questions
  const [screeningQuestions, setScreeningQuestions] = useState([]);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [posting, setPosting] = useState(false);

  const loadClients = async () => {
    try {
      const res = await api.getClients();
      if (res.success) {
        setClients(res.data);
        if (res.data.length > 0 && !selectedClient) {
          setSelectedClient(res.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load agency client companies:', err);
    }
  };

  const handleAddClientSubmit = async (e) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    try {
      setAddingClient(true);
      const res = await api.addClient({
        name: newClientName,
        website: newClientWebsite,
        industry: newClientIndustry,
      });
      if (res.success) {
        alert('Client company registered successfully!');
        setNewClientName('');
        setNewClientWebsite('');
        setNewClientIndustry('');
        setShowAddClientModal(false);
        
        // Reload list and set newly added client as selected
        const listRes = await api.getClients();
        if (listRes.success) {
          setClients(listRes.data);
          const added = listRes.data.find(c => c.name.toLowerCase() === res.data.name.toLowerCase());
          if (added) {
            setSelectedClient(added._id);
          } else if (listRes.data.length > 0) {
            setSelectedClient(listRes.data[listRes.data.length - 1]._id);
          }
        }
      }
    } catch (err) {
      alert('Failed to register client: ' + err.message);
    } finally {
      setAddingClient(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'agency') {
      loadClients();
    }
  }, [user]);

  const handleAddReq = () => setRequirements([...requirements, '']);
  const handleRemoveReq = (idx) => setRequirements(requirements.filter((_, i) => i !== idx));
  const handleReqChange = (idx, val) => {
    setRequirements(requirements.map((req, i) => i === idx ? val : req));
  };

  const handleGenerateQuestions = async () => {
    try {
      setAiGenerating(true);
      const skillsArray = skillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
      const res = await api.generateScreeningQuestions({ title, skillsRequired: skillsArray });
      if (res.success) {
        setScreeningQuestions(res.questions);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setPosting(true);
      const skillsArray = skillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
      const payload = {
        title,
        description,
        skillsRequired: skillsArray,
        experienceLevel,
        salaryRange: { min: Number(minSalary), max: Number(maxSalary), currency: 'INR' },
        location,
        workMode,
        jobType,
        category,
        requirements: requirements.filter(r => r.trim().length > 0),
        companyId: user?.role === 'agency' ? selectedClient : undefined, // Handled automatically by backend if recruiter
      };

      const res = await api.createJob(payload);
      if (res.success) {
        alert('Job posted successfully!');
        navigate(user?.role === 'recruiter' ? '/recruiter-jobs' : '/dashboard');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Post a New Job</h1>
        <p className="text-sm text-slate-400">Fill in details and use AI tools to generate custom requirements checklists.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core fields */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 pb-2 border-b border-slate-800">Job Specifications</h3>
          
          {user?.role === 'agency' && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400">Select Client Company</label>
                <button
                  type="button"
                  onClick={() => setShowAddClientModal(!showAddClientModal)}
                  className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-0.5"
                >
                  <Plus size={14} /> Add Client Company
                </button>
              </div>

              {showAddClientModal && (
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/80 space-y-3">
                  <span className="text-xs font-bold text-slate-200 block border-b border-slate-800 pb-1.5">Register Partner Client</span>
                  <div className="grid md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">Company Name</label>
                      <input
                        type="text"
                        value={newClientName}
                        onChange={(e) => setNewClientName(e.target.value)}
                        placeholder="Google Inc"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">Website URL</label>
                      <input
                        type="text"
                        value={newClientWebsite}
                        onChange={(e) => setNewClientWebsite(e.target.value)}
                        placeholder="https://google.com"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">Industry</label>
                      <input
                        type="text"
                        value={newClientIndustry}
                        onChange={(e) => setNewClientIndustry(e.target.value)}
                        placeholder="Technology"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddClientModal(false)}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-semibold rounded-lg text-slate-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddClientSubmit}
                      disabled={addingClient || !newClientName.trim()}
                      className="px-3 py-1 bg-primary-600 hover:bg-primary-500 text-[10px] font-semibold rounded-lg text-white disabled:opacity-50"
                    >
                      {addingClient ? 'Saving...' : 'Save & Select'}
                    </button>
                  </div>
                </div>
              )}

              {clients.length === 0 ? (
                <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
                  No client companies registered. Please register a client company first using the form above.
                </div>
              ) : (
                <select
                  value={selectedClient}
                  onChange={(e) => setSelectedClient(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
                >
                  {clients.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Job Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Senior React Developer"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bangalore, India"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Work Mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              >
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">Onsite</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Job Type</label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              >
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="freelance">Freelance</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Job Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              >
                <option value="normal">Normal Job</option>
                <option value="trending">Trending Job</option>
                <option value="featured">Featured Job</option>
                <option value="urgent">Urgent Hiring</option>
                <option value="fresher">Fresher Job</option>
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Experience Required</label>
              <input
                type="text"
                required
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                placeholder="2-5 years"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Min Salary (INR / Annum)</label>
              <input
                type="number"
                required
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Max Salary (INR / Annum)</label>
              <input
                type="number"
                required
                value={maxSalary}
                onChange={(e) => setMaxSalary(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Skills Keywords (comma separated)</label>
            <input
              type="text"
              required
              value={skillsStr}
              onChange={(e) => setSkillsStr(e.target.value)}
              placeholder="React, JavaScript, Webpack, TailwindCSS"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Description</label>
            <textarea
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail the day-to-day operations and goals for this position..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none"
            />
          </div>
        </div>

        {/* Dynamic responsibilities lists */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <ListTodo size={16} /> Responsibilities checklist
            </h3>
            <button
              type="button"
              onClick={handleAddReq}
              className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-0.5"
            >
              <Plus size={14} /> Add Line
            </button>
          </div>

          <div className="space-y-3">
            {requirements.map((req, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <input
                  type="text"
                  required
                  value={req}
                  placeholder="e.g. Design responsive UI components with clean layouts"
                  onChange={(e) => handleReqChange(idx, e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveReq(idx)}
                  className="p-2 text-slate-500 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* AI Screening Questions Widget */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 glow-border space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-white">
              <Sparkles size={16} className="text-amber-400 fill-current" />
              <h3 className="text-sm font-bold">AI Screening Questions</h3>
            </div>
            <button
              type="button"
              disabled={aiGenerating || !title}
              onClick={handleGenerateQuestions}
              className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-primary-500/20 text-xs font-semibold rounded-lg text-slate-200 hover:text-white transition-all disabled:opacity-40"
            >
              {aiGenerating ? 'Generating...' : 'Generate with AI'}
            </button>
          </div>

          {screeningQuestions.length > 0 && (
            <div className="space-y-2.5">
              {screeningQuestions.map((q, idx) => (
                <div key={idx} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl text-xs text-slate-300">
                  {q}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={posting}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold bg-primary-600 hover:bg-primary-500 text-white transition-all shadow-lg shadow-primary-600/10"
        >
          <Save size={16} />
          {posting ? 'Publishing...' : 'Publish Job Listing'}
        </button>
      </form>
    </div>
  );
}
