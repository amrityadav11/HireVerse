const express = require('express');
const router = express.Router();
const { searchJobs, getJobById, createJob, updateJob, deleteJob } = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', searchJobs);
router.get('/:id', getJobById);

router.post('/', protect, authorize('recruiter', 'agency'), createJob);
router.put('/:id', protect, authorize('recruiter', 'agency', 'admin'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'agency', 'admin'), deleteJob);

module.exports = router;
