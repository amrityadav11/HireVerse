const express = require('express');
const router = express.Router();
const {
  registerCompany,
  getCompanyProfile,
  updateCompanyProfile,
  getRecruiterJobs,
  getJobApplicants,
  updateApplicantStatus,
  scheduleInterview,
  addApplicantNote,
  getDashboardAnalytics
} = require('../controllers/recruiterController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('recruiter'));

router.post('/company/register', registerCompany);
router.get('/company/profile', getCompanyProfile);
router.put('/company/profile', updateCompanyProfile);
router.get('/jobs', getRecruiterJobs);
router.get('/jobs/:jobId/applicants', getJobApplicants);
router.post('/applicants/:id/status', updateApplicantStatus);
router.post('/applicants/:id/schedule', scheduleInterview);
router.post('/applicants/:id/notes', addApplicantNote);
router.get('/dashboard/analytics', getDashboardAnalytics);

module.exports = router;
