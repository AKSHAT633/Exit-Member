const express = require('express');
const router = express.Router();
const { 
  createOrUpdateSettlement, 
  getSettlementByResignationId,
  getDocumentData
} = require('../controllers/settlementController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('HR'), createOrUpdateSettlement);
router.get('/:resignationId', protect, getSettlementByResignationId);
router.get('/:resignationId/letter-data', protect, getDocumentData);

module.exports = router;
