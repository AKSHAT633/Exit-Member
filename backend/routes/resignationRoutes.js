const express = require('express');
const router = express.Router();
const {
  createResignation,
  getAllResignations,
  getResignationById,
  approveResignation,
  rejectResignation,
  revokeResignation,
  respondToRevoke,
  updateKT,
  updateContactDetails,
  sendFarewellEmail,
  terminateEmployee,
  editLastWorkingDay,
  withdrawResignation,
  getAvailableLeaders,
  submitExitCompletion
} = require('../controllers/resignationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// ── Get available leaders for the logged-in employee (for dropdown on resign form)
router.get('/available-leaders', protect, authorize('Employee', 'Leader', 'HR'), getAvailableLeaders);

router.route('/')
  .post(protect, authorize('Employee', 'Leader', 'HR'), createResignation)
  .get(protect, getAllResignations);

router.route('/:id')
  .get(protect, getResignationById)
  .put(protect, authorize('Leader', 'HR'), approveResignation);

router.put('/reject/:id',  protect, authorize('Leader', 'HR'), rejectResignation);
router.put('/revoke/:id',  protect, authorize('Leader', 'HR'), revokeResignation);
router.put('/:id/revoke-response', protect, authorize('Employee', 'Leader', 'HR'), respondToRevoke);
router.put('/:id/kt',      protect, authorize('Employee', 'Leader', 'HR'),  updateKT);
router.put('/:id/contact', protect, authorize('Employee', 'Leader', 'HR'),             updateContactDetails);
router.put('/:id/exit-completion', protect, authorize('Employee', 'Leader', 'HR'), upload.single('ktDocument'), submitExitCompletion);
router.post('/:id/farewell', protect, authorize('HR'),             sendFarewellEmail);

// New Routes
router.post('/terminate/user', protect, authorize('Leader', 'HR'), terminateEmployee);
router.put('/:id/last-day', protect, authorize('Leader'), editLastWorkingDay);
router.put('/:id/withdraw', protect, authorize('Employee', 'Leader', 'HR'), withdrawResignation);

module.exports = router;
