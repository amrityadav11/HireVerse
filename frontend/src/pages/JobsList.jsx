import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Search, MapPin, Briefcase, IndianRupee, Sparkles, Filter } from 'lucide-react';

export default function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [jobType, setJobType] = useState('');
  const [category, setCategory] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const queryParts = [];
      if (search) queryParts.push(`search=${encodeURIComponent(search)}`);
      if (location) queryParts.push(`location=${encodeURIComponent(location)}`);
      if (workMode) queryParts.push(`workMode=${workMode}`);
      if (jobType) queryParts.push(`jobType=${jobType}`);
      if (category) queryParts.push(`category=${category}`);

      const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';
      const data = await api.searchJobs(queryString);
      if (data.success) {
        setJobs(data.data);
      }
    } catch (error) {
      console.error('Failed to load jobs:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [workMode, jobType, category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  return (
    <div className="space-y-8">
      {/* Search Hero banner */}
      <div className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl text-white">
          Find Your Next <span className="gradient-text">AI-Matched Career</span>
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto">
          Discover thousands of jobs curated with automated skill-gap analysis, instant recruiter chats, and mock interview prep.
        </p>
      </div>

      {/* Search inputs bar */}
      <form onSubmit={handleSearchSubmit} className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 border border-slate-800 shadow-xl max-w-4xl mx-auto">
        <div className="flex-1 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search job title, skills, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm transition-all"
          />
        </div>

        <div className="w-full md:w-64 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <MapPin size={18} />
          </span>
          <input
            type="text"
            placeholder="City, State, or Country"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full pl-10 pr-3 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm transition-all"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-primary-600/10"
        >
          Search
        </button>
      </form>

      {/* Main body: filters + jobs list */}
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6 h-fit">
          <div className="flex items-center gap-2 text-white font-semibold pb-4 border-b border-slate-800">
            <Filter size={16} />
            <span>Filters</span>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-2">Work Mode</label>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
            >
              <option value="">All Modes</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-2">Job Type</label>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
            >
              <option value="">All Types</option>
              <option value="full-time">Full Time</option>
              <option value="part-time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="freelance">Freelance</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-2">Job Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
            >
              <option value="">All Categories</option>
              <option value="trending">Trending Jobs</option>
              <option value="featured">Featured Jobs</option>
              <option value="urgent">Urgent Hiring</option>
              <option value="fresher">Fresher Jobs</option>
              <option value="government">Government Jobs</option>
              <option value="walk-in">Walk-in Jobs</option>
            </select>
          </div>
        </div>

        {/* Jobs List Grid */}
        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="text-center py-20 text-slate-500">Searching active job postings...</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20 glass-panel rounded-2xl border border-slate-800 text-slate-400">
              No jobs found matching your search parameters.
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job._id}
                className="glass-panel glass-panel-hover p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-white hover:text-primary-400 transition-colors">
                      <Link to={`/jobs/${job._id}`}>{job.title}</Link>
                    </h2>
                    {job.category && job.category !== 'normal' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 capitalize">
                        {job.category}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-slate-300">
                    {job.companyId?.name || 'Company Profile Unspecified'}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1 capitalize">
                      <Briefcase size={14} />
                      {job.workMode} &bull; {job.jobType.replace('-', ' ')}
                    </span>
                    <span className="flex items-center gap-1">
                      <IndianRupee size={14} />
                      {job.salaryRange ? `${job.salaryRange.min.toLocaleString()} - ${job.salaryRange.max.toLocaleString()} ${job.salaryRange.currency}` : 'Negotiable'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {job.skillsRequired.slice(0, 4).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 text-[10px] rounded bg-slate-900 border border-slate-800 text-slate-400 font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.skillsRequired.length > 4 && (
                      <span className="text-[10px] text-slate-500 self-center">
                        +{job.skillsRequired.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  to={`/jobs/${job._id}`}
                  className="w-full md:w-auto text-center px-5 py-2.5 bg-slate-900 border border-slate-800 hover:border-primary-500/30 text-sm font-semibold rounded-xl text-slate-200 hover:text-white transition-all shadow-md"
                >
                  View Details
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
