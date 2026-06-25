const SeekerProfile = require('../models/SeekerProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get seeker profile
// @route   GET /api/seekers/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    let profile = await SeekerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await SeekerProfile.create({
        userId: req.user._id,
        title: 'New Candidate',
        skills: [],
      });
    }
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update seeker profile
// @route   PUT /api/seekers/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    let profile = await SeekerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new SeekerProfile({ userId: req.user._id });
    }

    const {
      title,
      bio,
      skills,
      experience,
      education,
      certifications,
      portfolioLinks,
      preferences,
    } = req.body;

    if (title !== undefined) profile.title = title;
    if (bio !== undefined) profile.bio = bio;
    if (skills !== undefined) profile.skills = skills;
    if (experience !== undefined) profile.experience = experience;
    if (education !== undefined) profile.education = education;
    if (certifications !== undefined) profile.certifications = certifications;
    if (portfolioLinks !== undefined) profile.portfolioLinks = portfolioLinks;
    if (preferences !== undefined) profile.preferences = preferences;

    profile.calculateCompletionScore();
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mock Resume upload
// @route   POST /api/seekers/resume/upload
// @access  Private
exports.uploadResume = async (req, res) => {
  try {
    const { resumeUrl } = req.body; // In production, this would come from multer & Cloudinary
    let profile = await SeekerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new SeekerProfile({ userId: req.user._id });
    }

    profile.resumeUrl = resumeUrl || 'https://hireverse.s3.amazonaws.com/resumes/mock-resume.pdf';
    profile.calculateCompletionScore();
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mock Resume builder
// @route   POST /api/seekers/resume/build
// @access  Private
exports.buildResume = async (req, res) => {
  try {
    let profile = await SeekerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    // Simulate generating a styled resume link
    profile.resumeUrl = `https://hireverse.com/resumes/generated-${profile.userId}.pdf`;
    profile.calculateCompletionScore();
    await profile.save();

    res.json({ success: true, message: 'Resume generated successfully', data: profile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Apply for job
// @route   POST /api/seekers/apply/:jobId
// @access  Private
exports.applyJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const profile = await SeekerProfile.findOne({ userId: req.user._id });
    if (!profile || !profile.resumeUrl) {
      return res.status(400).json({ success: false, message: 'Please upload or build a resume before applying' });
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({ jobId, seekerId: req.user._id });
    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }

    // Mock an ATS Score based on matching skills
    const matchingSkills = job.skillsRequired.filter(skill => 
      profile.skills.some(seekerSkill => seekerSkill.toLowerCase().includes(skill.toLowerCase()))
    );
    const atsScore = Math.round((matchingSkills.length / (job.skillsRequired.length || 1)) * 100);

    const application = await Application.create({
      jobId,
      seekerId: req.user._id,
      resumeUrl: profile.resumeUrl,
      atsScore: Math.max(atsScore, 30), // Minimum score 30
      status: 'applied',
    });

    res.status(201).json({ success: true, message: 'Application submitted successfully', data: application });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get seeker application history
// @route   GET /api/seekers/applications
// @access  Private
exports.getApplications = async (req, res) => {
  try {
    const applications = await Application.find({ seekerId: req.user._id })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId' },
      });
    res.json({ success: true, data: applications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
