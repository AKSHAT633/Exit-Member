const express = require('express');
const router = express.Router();
const { 
  initializeClearances, 
  getClearancesForResignation, 
  updateClearanceStatus 
} = require('../controllers/clearanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/initialize', protect, authorize('Manager', 'HR'), initializeClearances);
router.get('/:resignationId', protect, getClearancesForResignation);
router.put('/:id', protect, authorize('HR', 'IT'), updateClearanceStatus);

module.exports = router;
