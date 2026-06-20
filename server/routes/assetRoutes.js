const express = require('express');
const router = express.Router();
const { getAllAssets, assignAsset, returnAsset } = require('../controllers/assetController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, authorize('IT', 'HR', 'Employee'), getAllAssets);

router.post('/assign', protect, authorize('IT', 'HR'), assignAsset);
router.put('/return/:id', protect, authorize('IT', 'HR'), returnAsset);

module.exports = router;
