const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SeekerProfile = require('../models/SeekerProfile');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Register or Associate Company
// @route   POST /api/recruiters/company/register
// @access  Private (Recruiter)
exports.registerCompany = async (req, res) => {
  try {
    const { name, website, industry, size, description, address } = req.body;

    let company = await Company.findOne({ name });
    if (company) {
      if (!company.recruiters.includes(req.user._id)) {
        company.recruiters.push(req.user._id);
        await company.save();
      }
      return res.json({ success: true, message: 'Recruiter added to existing company', data: company });
    }

    company = await Company.create({
      name,
      website,
      industry,
      size,
      description,
      address,
      recruiters: [req.user._id],
    });

    res.status(201).json({ success: true, data: company });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get recruiter company details
// @route   GET /api/recruiters/company/profile
// @access  Private (Recruiter)
exports.getCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiters: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'No company associated with this recruiter' });
    }
    res.json({ success: true, data: company });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update company details
// @route   PUT /api/recruiters/company/profile
// @access  Private (Recruiter)
exports.updateCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiters: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'No company associated with this recruiter' });
    }

    const updatedCompany = await Company.findByIdAndUpdate(company._id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updatedCompany });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get recruiter active jobs
// @route   GET /api/recruiters/jobs
// @access  Private (Recruiter)
exports.getRecruiterJobs = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiters: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'No company associated with this recruiter' });
    }

    const jobs = await Job.find({ companyId: company._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: jobs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get job applicants (ATS List)
// @route   GET /api/recruiters/jobs/:jobId/applicants
// @access  Private (Recruiter)
exports.getJobApplicants = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const applicants = await Application.find({ jobId })
      .populate('seekerId', 'name email')
      .sort({ atsScore: -1 }); // Rank candidates automatically by ATS score match

    const seekerIds = applicants.map(app => app.seekerId?._id).filter(Boolean);
    const profiles = await SeekerProfile.find({ userId: { $in: seekerIds } });

    const applicantsWithProfiles = applicants.map(app => {
      const profile = profiles.find(p => p.userId.toString() === app.seekerId?._id?.toString());
      return {
        ...app.toObject(),
        profile: profile || null,
      };
    });

    res.json({ success: true, data: applicantsWithProfiles });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update applicant status
// @route   POST /api/recruiters/applicants/:id/status
// @access  Private (Recruiter)
exports.updateApplicantStatus = async (req, res) => {
  try {
    const { status, screeningNotes } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (status) application.status = status;
    if (screeningNotes) application.screeningNotes = screeningNotes;

    await application.save();

    // Trigger notifications
    try {
      const job = await Job.findById(application.jobId);
      const seeker = await User.findById(application.seekerId);
      if (job) {
        // Notification for Seeker
        await Notification.create({
          recipient: application.seekerId,
          sender: req.user._id,
          title: 'Application Update',
          message: `Your application status for "${job.title}" has been updated to "${status}".`,
          type: 'status_change',
          link: '/applications',
        });

        // Notification for Recruiter/Agency
        await Notification.create({
          recipient: req.user._id,
          sender: req.user._id,
          title: 'Candidate Status Updated',
          message: `You updated the status of ${seeker?.name || 'a candidate'} for "${job.title}" to "${status}".`,
          type: 'status_change',
          link: `/recruiter-jobs/${application.jobId}/applicants`,
        });
      }
    } catch (e) {
      console.error('Failed to create status update notifications:', e);
    }

    res.json({ success: true, message: `Application status updated to ${status}`, data: application });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Schedule interview
// @route   POST /api/recruiters/applicants/:id/schedule
// @access  Private (Recruiter)
exports.scheduleInterview = async (req, res) => {
  try {
    const { roundName, scheduledTime, locationLink, interviewer } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.interviews.push({
      roundName,
      scheduledTime,
      locationLink,
      interviewer,
      status: 'scheduled',
    });

    application.status = 'interviewing';
    await application.save();

    // Trigger notifications
    try {
      const job = await Job.findById(application.jobId);
      const seeker = await User.findById(application.seekerId);
      if (job) {
        const formattedTime = new Date(scheduledTime).toLocaleString();
        
        // Notification for Seeker
        await Notification.create({
          recipient: application.seekerId,
          sender: req.user._id,
          title: 'Interview Scheduled',
          message: `An interview round "${roundName}" has been scheduled for "${job.title}" on ${formattedTime}.`,
          type: 'interview_scheduled',
          link: '/applications',
        });

        // Notification for Recruiter/Agency
        await Notification.create({
          recipient: req.user._id,
          sender: req.user._id,
          title: 'Interview Scheduled',
          message: `You scheduled an interview round "${roundName}" for ${seeker?.name || 'the candidate'} on ${formattedTime}.`,
          type: 'interview_scheduled',
          link: `/recruiter-jobs/${application.jobId}/applicants`,
        });
      }
    } catch (e) {
      console.error('Failed to create interview scheduled notifications:', e);
    }

    res.json({ success: true, message: 'Interview scheduled successfully', data: application });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add applicant internal review note
// @route   POST /api/recruiters/applicants/:id/notes
// @access  Private (Recruiter)
exports.addApplicantNote = async (req, res) => {
  try {
    const { content } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.notes.push({
      author: req.user.name,
      content,
    });

    await application.save();
    res.json({ success: true, message: 'Review note added', data: application });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard metrics
// @route   GET /api/recruiters/dashboard/analytics
// @access  Private (Recruiter)
exports.getDashboardAnalytics = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiters: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'No company associated' });
    }

    const jobs = await Job.find({ companyId: company._id });
    const jobIds = jobs.map(job => job._id);

    const totalApplications = await Application.countDocuments({ jobId: { $in: jobIds } });
    const shortlistedCount = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'shortlisted' });
    const interviewingCount = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'interviewing' });
    const rejectedCount = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'rejected' });
    const hiredCount = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'selected' });

    const totalViews = jobs.reduce((sum, job) => sum + (job.views || 0), 0);

    res.json({
      success: true,
      data: {
        activeJobs: jobs.filter(j => j.status === 'open').length,
        totalApplicants: totalApplications,
        shortlisted: shortlistedCount,
        interviewing: interviewingCount,
        rejected: rejectedCount,
        hired: hiredCount,
        views: totalViews,
        conversionRate: totalApplications > 0 ? Math.round((hiredCount / totalApplications) * 100) : 0,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
