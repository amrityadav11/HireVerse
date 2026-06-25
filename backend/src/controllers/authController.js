const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SeekerProfile = require('../models/SeekerProfile');
const Company = require('../models/Company');
const Agency = require('../models/Agency');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkeyforhireverseplatform', {
    expiresIn: '30d',
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, companyName, agencyName } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    if (user) {
      // Initialize profiles based on role
      if (role === 'seeker') {
        await SeekerProfile.create({
          userId: user._id,
          title: 'New Candidate',
          skills: [],
        });
      } else if (role === 'recruiter') {
        let company = await Company.findOne({ name: companyName });
        if (!company && companyName) {
          company = await Company.create({
            name: companyName,
            recruiters: [user._id],
          });
        } else if (company) {
          company.recruiters.push(user._id);
          await company.save();
        }
      } else if (role === 'agency') {
        let agency = await Agency.findOne({ name: agencyName });
        if (!agency && agencyName) {
          agency = await Agency.create({
            name: agencyName,
            recruiters: [user._id],
          });
        } else if (agency) {
          agency.recruiters.push(user._id);
          await agency.save();
        }
      }

      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      if (user.status === 'suspended') {
        return res.status(403).json({ success: false, message: 'Your account is suspended' });
      }

      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    OAuth with Google
// @route   POST /api/auth/google
// @access  Public
exports.googleLogin = async (req, res) => {
  try {
    const { email, name, googleId, role } = req.body;

    let user = await User.findOne({ email });

    if (!user) {
      // Create user if not exists
      user = await User.create({
        name,
        email,
        googleId,
        role: role || 'seeker', // Default to seeker if not specified
        isVerified: true,
      });

      if (user.role === 'seeker') {
        await SeekerProfile.create({
          userId: user._id,
          title: 'Job Seeker',
          skills: [],
        });
      }
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Your account is suspended' });
    }

    res.json({
      success: true,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, data: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
