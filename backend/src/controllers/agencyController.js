const Agency = require('../models/Agency');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get agency profile
// @route   GET /api/agencies/profile
// @access  Private (Agency)
exports.getAgencyProfile = async (req, res) => {
  try {
    let agency = await Agency.findOne({ recruiters: req.user._id });
    if (!agency) {
      agency = await Agency.create({
        name: `${req.user.name}'s Recruitment Agency`,
        recruiters: [req.user._id],
      });
    }
    res.json({ success: true, data: agency });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update agency profile
// @route   PUT /api/agencies/profile
// @access  Private (Agency)
exports.updateAgencyProfile = async (req, res) => {
  try {
    const agency = await Agency.findOne({ recruiters: req.user._id });
    if (!agency) {
      return res.status(404).json({ success: false, message: 'Agency not found' });
    }

    const updated = await Agency.findByIdAndUpdate(agency._id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get client companies
// @route   GET /api/agencies/clients
// @access  Private (Agency)
exports.getClients = async (req, res) => {
  try {
    const agency = await Agency.findOne({ recruiters: req.user._id }).populate('clientCompanies');
    if (!agency) {
      return res.status(404).json({ success: false, message: 'Agency not found' });
    }
    res.json({ success: true, data: agency.clientCompanies });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add client company relationship
// @route   POST /api/agencies/clients
// @access  Private (Agency)
exports.addClient = async (req, res) => {
  try {
    const { name, website, industry } = req.body;
    const agency = await Agency.findOne({ recruiters: req.user._id });
    if (!agency) {
      return res.status(404).json({ success: false, message: 'Agency not found' });
    }

    // Find or create company
    let company = await Company.findOne({ name });
    if (!company) {
      company = await Company.create({
        name,
        website,
        industry,
      });
    }

    if (!agency.clientCompanies.includes(company._id)) {
      agency.clientCompanies.push(company._id);
      await agency.save();
    }

    res.status(201).json({ success: true, message: 'Client company added successfully', data: company });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get agency performance analytics
// @route   GET /api/agencies/dashboard/analytics
// @access  Private (Agency)
exports.getAgencyAnalytics = async (req, res) => {
  try {
    const agency = await Agency.findOne({ recruiters: req.user._id });
    if (!agency) {
      return res.status(404).json({ success: false, message: 'Agency not found' });
    }

    const jobs = await Job.find({ agencyId: agency._id });
    const jobIds = jobs.map(j => j._id);

    const totalCandidates = await Application.countDocuments({ jobId: { $in: jobIds } });
    const placedCount = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'selected' });
    const interviewingCount = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'interviewing' });

    // Calculate commission: Let's assume average commission is 15,000 INR per placement
    const mockCommissionRate = 15000;
    const totalEarnings = placedCount * mockCommissionRate;

    // Update commission in agency record
    agency.commissionEarned = totalEarnings;
    await agency.save();

    res.json({
      success: true,
      data: {
        totalJobsPosted: jobs.length,
        activePlacements: placedCount,
        interviewingCandidates: interviewingCount,
        databaseCount: totalCandidates,
        commissionEarned: totalEarnings,
        clientsCount: agency.clientCompanies.length,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
