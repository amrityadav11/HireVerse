const Job = require('../models/Job');
const Company = require('../models/Company');
const Agency = require('../models/Agency');

// @desc    Search/List Jobs
// @route   GET /api/jobs
// @access  Public
exports.searchJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      workMode,
      jobType,
      category,
      minSalary,
      maxSalary,
      experienceLevel,
    } = req.query;

    let filter = { status: 'open' };

    // Search query matching (Mock Elasticsearch using text index)
    if (search) {
      filter.$text = { $search: search };
    }

    if (location) {
      filter.location = new RegExp(location, 'i');
    }

    if (workMode) {
      filter.workMode = workMode;
    }

    if (jobType) {
      filter.jobType = jobType;
    }

    if (category) {
      filter.category = category;
    }

    if (experienceLevel) {
      filter.experienceLevel = experienceLevel;
    }

    if (minSalary || maxSalary) {
      filter['salaryRange.max'] = {};
      if (minSalary) filter['salaryRange.max'].$gte = Number(minSalary);
      if (maxSalary) filter['salaryRange.min'] = { $lte: Number(maxSalary) };
    }

    const jobs = await Job.find(filter)
      .populate('companyId')
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Single Job
// @route   GET /api/jobs/:id
// @access  Public
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId')
      .populate('postedBy', 'name email')
      .populate('agencyId');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Increment view count
    job.views += 1;
    await job.save();

    res.json({ success: true, data: job });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Post a job
// @route   POST /api/jobs
// @access  Private (Recruiter / Agency)
exports.createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requirements,
      skillsRequired,
      experienceLevel,
      salaryRange,
      location,
      workMode,
      jobType,
      category,
    } = req.body;

    let companyId;
    let agencyId = null;

    if (req.user.role === 'recruiter') {
      const company = await Company.findOne({ recruiters: req.user._id });
      if (!company) {
        return res.status(400).json({ success: false, message: 'Recruiter must belong to a company to post jobs' });
      }
      companyId = company._id;
    } else if (req.user.role === 'agency') {
      const agency = await Agency.findOne({ recruiters: req.user._id });
      if (!agency) {
        return res.status(400).json({ success: false, message: 'Agency recruiter must belong to an agency' });
      }
      agencyId = agency._id;
      // In agency workflow, companyId should be passed in the body representing the client company
      companyId = req.body.companyId;
      if (!companyId) {
        return res.status(400).json({ success: false, message: 'Agency must select a client company to post jobs' });
      }
    } else {
      return res.status(403).json({ success: false, message: 'Only recruiters and agencies can post jobs' });
    }

    const job = await Job.create({
      title,
      companyId,
      postedBy: req.user._id,
      agencyId,
      description,
      requirements,
      skillsRequired,
      experienceLevel,
      salaryRange,
      location,
      workMode,
      jobType,
      category: category || 'normal',
      status: 'open', // Auto-approves for simple demo, or 'pending_approval' for production
    });

    res.status(201).json({ success: true, data: job });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private (Owner / Admin)
exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check ownership
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this job' });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: job });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Close/Delete job
// @route   DELETE /api/jobs/:id
// @access  Private
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to close this job' });
    }

    job.status = 'closed';
    await job.save();

    res.json({ success: true, message: 'Job closed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
