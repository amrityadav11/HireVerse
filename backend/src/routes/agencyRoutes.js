const express = require('express');
const router = express.Router();
const { getAgencyProfile, updateAgencyProfile, getClients, addClient, getAgencyAnalytics } = require('../controllers/agencyController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('agency'));

router.get('/profile', getAgencyProfile);
router.put('/profile', updateAgencyProfile);
router.get('/clients', getClients);
router.post('/clients', addClient);
router.get('/dashboard/analytics', getAgencyAnalytics);

module.exports = router;
