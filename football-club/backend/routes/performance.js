const express = require('express');
const router = express.Router();
const { getPerformances, createPerformance, updatePerformance, deletePerformance, getPlayerPerformanceSummary } = require('../controllers/performanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getPerformances);
router.post('/', authorize('admin', 'coach'), createPerformance);
router.get('/player/:playerId/summary', getPlayerPerformanceSummary);
router.put('/:id', authorize('admin', 'coach'), updatePerformance);
router.delete('/:id', authorize('admin', 'coach'), deletePerformance);

module.exports = router;
