const express = require('express');
const router = express.Router();
const { 
  submitExitInterview, 
  getExitInterviews,
  getExitInterviewAnalytics
} = require('../controllers/exitInterviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

// IMPORTANT: /analytics MUST be registered before any parameterized routes
router.get('/analytics', protect, authorize('HR'), getExitInterviewAnalytics);

router.route('/')
  .post(protect, authorize('Employee'), submitExitInterview)
  .get(protect, authorize('HR'), getExitInterviews);

module.exports = router;
