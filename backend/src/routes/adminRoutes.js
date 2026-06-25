const express = require('express');
const router = express.Router();
const {
  getAdminAnalytics,
  getPendingCompanies,
  verifyCompany,
  getPendingAgencies,
  verifyAgency,
  getUsers,
  updateUserStatus
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/companies/pending', getPendingCompanies);
router.put('/companies/:id/verify', verifyCompany);
router.get('/agencies/pending', getPendingAgencies);
router.put('/agencies/:id/verify', verifyAgency);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);

module.exports = router;
