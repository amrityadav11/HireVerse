const User = require('../models/User');
const Company = require('../models/Company');
const Agency = require('../models/Agency');
const Job = require('../models/Job');
const Transaction = require('../models/Transaction');

// @desc    Get dashboard high-level metrics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
exports.getAdminAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSeekers = await User.countDocuments({ role: 'seeker' });
    const totalRecruiters = await User.countDocuments({ role: 'recruiter' });
    const totalAgencies = await User.countDocuments({ role: 'agency' });

    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ status: 'open' });

    const unverifiedCompanies = await Company.countDocuments({ isVerified: false });
    const unverifiedAgencies = await Agency.countDocuments({ isVerified: false });

    // Calculate revenue from succeeded transactions
    const transactions = await Transaction.find({ status: 'success' });
    const totalRevenue = transactions.reduce((sum, tx) => sum + tx.amount, 0);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          seekers: totalSeekers,
          recruiters: totalRecruiters,
          agencies: totalAgencies,
        },
        jobs: {
          total: totalJobs,
          active: activeJobs,
        },
        pendingVerifications: {
          companies: unverifiedCompanies,
          agencies: unverifiedAgencies,
        },
        revenue: {
          total: totalRevenue,
          currency: 'INR',
          transactionsCount: transactions.length,
        },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get pending companies verification
// @route   GET /api/admin/companies/pending
// @access  Private (Admin)
exports.getPendingCompanies = async (req, res) => {
  try {
    const companies = await Company.find({ isVerified: false });
    res.json({ success: true, data: companies });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify company status
// @route   PUT /api/admin/companies/:id/verify
// @access  Private (Admin)
exports.verifyCompany = async (req, res) => {
  try {
    const { isVerified } = req.body;
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    company.isVerified = isVerified;
    await company.save();

    res.json({ success: true, message: `Company verification set to ${isVerified}`, data: company });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get pending agencies verification
// @route   GET /api/admin/agencies/pending
// @access  Private (Admin)
exports.getPendingAgencies = async (req, res) => {
  try {
    const agencies = await Agency.find({ isVerified: false });
    res.json({ success: true, data: agencies });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify agency status
// @route   PUT /api/admin/agencies/:id/verify
// @access  Private (Admin)
exports.verifyAgency = async (req, res) => {
  try {
    const { isVerified } = req.body;
    const agency = await Agency.findById(req.params.id);
    if (!agency) {
      return res.status(404).json({ success: false, message: 'Agency not found' });
    }

    agency.isVerified = isVerified;
    await agency.save();

    res.json({ success: true, message: `Agency verification set to ${isVerified}`, data: agency });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Suspend/Activate user
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'active' or 'suspended'
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.status = status;
    await user.save();

    res.json({ success: true, message: `User account status set to ${status}`, data: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
