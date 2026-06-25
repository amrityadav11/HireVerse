const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadResume, buildResume, applyJob, getApplications } = require('../controllers/seekerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('seeker'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume/upload', uploadResume);
router.post('/resume/build', buildResume);
router.post('/apply/:jobId', applyJob);
router.get('/applications', getApplications);

module.exports = router;
