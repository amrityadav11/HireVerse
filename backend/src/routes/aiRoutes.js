const express = require('express');
const router = express.Router();
const {
  reviewResume,
  generateRoadmap,
  analyzeSkillGap,
  startMockInterview,
  submitMockAnswers,
  generateScreeningQuestions
} = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

router.post('/resume-review', protect, authorize('seeker'), reviewResume);
router.post('/roadmap', protect, authorize('seeker'), generateRoadmap);
router.post('/skill-gap/:jobId', protect, authorize('seeker'), analyzeSkillGap);
router.post('/mock-interview/start', protect, authorize('seeker'), startMockInterview);
router.post('/mock-interview/submit', protect, authorize('seeker'), submitMockAnswers);

// Recruiter AI tools
router.post('/questions-generator', protect, authorize('recruiter', 'agency'), generateScreeningQuestions);

module.exports = router;
