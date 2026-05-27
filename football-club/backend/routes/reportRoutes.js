const express = require('express');
const router = express.Router();
const { getOverviewReport, getPlayerReport, getMatchReport, getFinanceReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/overview', authorize('admin', 'coach', 'accountant'), getOverviewReport);
router.get('/players', authorize('admin', 'coach'), getPlayerReport);
router.get('/matches', authorize('admin', 'coach'), getMatchReport);
router.get('/finance', authorize('admin', 'accountant'), getFinanceReport);

module.exports = router;
