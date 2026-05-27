const express = require('express');
const router = express.Router();
const { getAllPerformance, getMyPerformance, createPerformance, updatePerformance, deletePerformance, getTopPerformers } = require('../controllers/performanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/me', authorize('player'), getMyPerformance);
router.get('/top', getTopPerformers);
router.get('/', getAllPerformance);
router.post('/', authorize('admin', 'coach'), createPerformance);
router.put('/:id', authorize('admin', 'coach'), updatePerformance);
router.delete('/:id', authorize('admin', 'coach'), deletePerformance);

module.exports = router;
