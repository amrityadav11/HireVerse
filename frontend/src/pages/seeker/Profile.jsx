import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Save, Plus, Trash2, FileCode, Hammer, Upload, Loader2 } from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Edit fields
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [website, setWebsite] = useState('');

  // Resume state
  const [resumeUrlInput, setResumeUrlInput] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getSeekerProfile();
      if (data.success && data.data) {
        const p = data.data;
        setProfile(p);
        setTitle(p.title || '');
        setBio(p.bio || '');
        setSkillsStr(p.skills?.join(', ') || '');
        setExperience(p.experience || []);
        setEducation(p.education || []);
        setGithub(p.portfolioLinks?.github || '');
        setLinkedin(p.portfolioLinks?.linkedin || '');
        setWebsite(p.portfolioLinks?.website || '');
        setResumeUrlInput(p.resumeUrl || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file only.');
      return;
    }

    try {
      setUploadingResume(true);
      setUploadProgress(10);
      
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 20;
        });
      }, 150);

      await new Promise(resolve => setTimeout(resolve, 800));
      clearInterval(interval);
      setUploadProgress(100);

      const mockS3Url = `https://hireverse.s3.amazonaws.com/resumes/uploaded-${Date.now()}-${encodeURIComponent(file.name)}`;
      
      const res = await api.uploadResume(mockS3Url);
      if (res.success) {
        setProfile(res.data);
        setResumeUrlInput(mockS3Url);
        alert('Resume uploaded successfully!');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingResume(false);
      setUploadProgress(0);
    }
  };

  const handleSaveResumeUrl = async () => {
    if (!resumeUrlInput.trim()) {
      alert('Please enter a valid URL.');
      return;
    }
    try {
      setSaving(true);
      const res = await api.uploadResume(resumeUrlInput.trim());
      if (res.success) {
        setProfile(res.data);
        alert('Resume URL updated successfully!');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleAddExp = () => {
    setExperience([...experience, { company: '', role: '', startDate: '', endDate: '', current: false, description: '' }]);
  };

  const handleRemoveExp = (idx) => {
    setExperience(experience.filter((_, i) => i !== idx));
  };

  const handleExpChange = (idx, field, value) => {
    const updated = experience.map((exp, i) => {
      if (i === idx) {
        return { ...exp, [field]: value };
      }
      return exp;
    });
    setExperience(updated);
  };

  const handleAddEdu = () => {
    setEducation([...education, { institution: '', degree: '', fieldOfStudy: '', startYear: new Date().getFullYear(), endYear: new Date().getFullYear() }]);
  };

  const handleRemoveEdu = (idx) => {
    setEducation(education.filter((_, i) => i !== idx));
  };

  const handleEduChange = (idx, field, value) => {
    const updated = education.map((edu, i) => {
      if (i === idx) {
        return { ...edu, [field]: value };
      }
      return edu;
    });
    setEducation(updated);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const skillsArray = skillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
      const body = {
        title,
        bio,
        skills: skillsArray,
        experience,
        education,
        portfolioLinks: { github, linkedin, website },
      };

      const data = await api.updateSeekerProfile(body);
      if (data.success) {
        setProfile(data.data);
        alert('Profile saved successfully!');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleBuildResume = async () => {
    try {
      const data = await api.buildResume();
      if (data.success) {
        setProfile(data.data);
        alert('Mock Resume PDF successfully generated and added to profile details!');
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading profile specification details...</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Profile Management</h1>
          <p className="text-sm text-slate-400">Keep your career records updated to receive custom AI matches.</p>
        </div>

        <button
          onClick={handleBuildResume}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold rounded-xl text-slate-200 hover:text-white transition-all shadow-md"
        >
          <FileCode size={16} className="text-primary-400" />
          AI Resume Builder
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core Metadata */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-200 pb-2 border-b border-slate-800">Professional Summary</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Headline Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Senior Full Stack Software Engineer"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Skills (comma separated list)</label>
              <input
                type="text"
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                placeholder="React, Node.js, Python, AWS, Docker"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Professional Bio</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell recruiters about your background, projects, and career aspirations..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>

        {/* Work experience */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800">
            <h3 className="text-base font-bold text-slate-200">Work Experience</h3>
            <button
              type="button"
              onClick={handleAddExp}
              className="flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300 transition-colors"
            >
              <Plus size={14} /> Add Experience
            </button>
          </div>

          <div className="space-y-6">
            {experience.length === 0 ? (
              <p className="text-xs text-slate-500 text-center">No experience items added yet.</p>
            ) : (
              experience.map((exp, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 space-y-4 relative">
                  <button
                    type="button"
                    onClick={() => handleRemoveExp(idx)}
                    className="absolute top-4 right-4 p-1 text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Company</label>
                      <input
                        type="text"
                        required
                        value={exp.company}
                        onChange={(e) => handleExpChange(idx, 'company', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Role Title</label>
                      <input
                        type="text"
                        required
                        value={exp.role}
                        onChange={(e) => handleExpChange(idx, 'role', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Start Date</label>
                      <input
                        type="date"
                        required
                        value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                        onChange={(e) => handleExpChange(idx, 'startDate', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">End Date</label>
                      <input
                        type="date"
                        value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                        onChange={(e) => handleExpChange(idx, 'endDate', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={exp.description}
                      onChange={(e) => handleExpChange(idx, 'description', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Education */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800">
            <h3 className="text-base font-bold text-slate-200">Education Timeline</h3>
            <button
              type="button"
              onClick={handleAddEdu}
              className="flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300 transition-colors"
            >
              <Plus size={14} /> Add Education
            </button>
          </div>

          <div className="space-y-6">
            {education.length === 0 ? (
              <p className="text-xs text-slate-500 text-center">No education records added yet.</p>
            ) : (
              education.map((edu, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 space-y-4 relative">
                  <button
                    type="button"
                    onClick={() => handleRemoveEdu(idx)}
                    className="absolute top-4 right-4 p-1 text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Institution</label>
                      <input
                        type="text"
                        required
                        value={edu.institution}
                        onChange={(e) => handleEduChange(idx, 'institution', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Degree Title</label>
                      <input
                        type="text"
                        required
                        value={edu.degree}
                        onChange={(e) => handleEduChange(idx, 'degree', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Start Year</label>
                      <input
                        type="number"
                        required
                        value={edu.startYear}
                        onChange={(e) => handleEduChange(idx, 'startYear', Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">End Year</label>
                      <input
                        type="number"
                        value={edu.endYear}
                        onChange={(e) => handleEduChange(idx, 'endYear', Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Portfolio links */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-200 pb-2 border-b border-slate-800">Portfolio & External Links</h3>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Github URL</label>
              <input
                type="text"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">LinkedIn URL</label>
              <input
                type="text"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Personal Portfolio</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://mywebsite.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Resume Management */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-200 pb-2 border-b border-slate-800 flex items-center gap-2">
            <FileCode className="text-primary-400" size={18} />
            Resume Management
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Upload Section */}
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-200 block mb-1">Upload Local PDF</span>
                <p className="text-[10px] text-slate-400">Select your updated resume document to upload to your profile.</p>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 hover:text-white cursor-pointer transition-all disabled:opacity-50">
                  <Upload size={14} className="text-primary-400" />
                  <span>Choose PDF File</span>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={uploadingResume}
                  />
                </label>
                {uploadingResume && (
                  <div className="flex items-center gap-1 text-[10px] text-primary-400 font-semibold animate-pulse">
                    <Loader2 size={12} className="animate-spin" />
                    <span>Uploading ({uploadProgress}%)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Custom URL Section */}
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-200 block mb-1">Direct PDF URL Link</span>
                <p className="text-[10px] text-slate-400">Or paste an existing cloud hosted link to your PDF resume document.</p>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={resumeUrlInput}
                  onChange={(e) => setResumeUrlInput(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                />
                <button
                  type="button"
                  onClick={handleSaveResumeUrl}
                  className="px-3 py-1.5 bg-primary-600 hover:bg-primary-500 text-xs font-semibold rounded-lg text-white transition-all shrink-0"
                >
                  Save URL
                </button>
              </div>
            </div>
          </div>

          {profile?.resumeUrl && (
            <div className="pt-2 flex justify-between items-center text-xs border-t border-slate-900 mt-2">
              <span className="text-slate-400">Current Resume:</span>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary-400 hover:text-primary-300 font-bold flex items-center gap-1"
              >
                View Document
              </a>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold bg-primary-600 hover:bg-primary-500 text-white transition-all shadow-lg shadow-primary-600/10"
        >
          <Save size={16} />
          {saving ? 'Saving changes...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
}
