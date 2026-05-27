const express = require('express');
const router = express.Router();
const { getAllMatches, getMatch, createMatch, updateMatch, deleteMatch, getMatchStats } = require('../controllers/matchController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/stats', getMatchStats);
router.get('/', getAllMatches);
router.post('/', authorize('admin', 'coach'), createMatch);
router.get('/:id', getMatch);
router.put('/:id', authorize('admin', 'coach'), updateMatch);
router.delete('/:id', authorize('admin'), deleteMatch);

module.exports = router;
