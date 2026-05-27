const express = require('express');
const router = express.Router();
const { getAllMatches, getMatchById, createMatch, updateMatch, deleteMatch, getUpcomingMatches, getMatchStats } = require('../controllers/matchController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/upcoming', getUpcomingMatches);
router.get('/stats', getMatchStats);
router.get('/', getAllMatches);
router.post('/', authorize('admin', 'coach'), createMatch);
router.get('/:id', getMatchById);
router.put('/:id', authorize('admin', 'coach'), updateMatch);
router.delete('/:id', authorize('admin'), deleteMatch);

module.exports = router;
