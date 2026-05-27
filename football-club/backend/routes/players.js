const express = require('express');
const router = express.Router();
const { getAllPlayers, getPlayer, createPlayer, updatePlayer, updatePlayerStats, getMyProfile } = require('../controllers/playerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/me', authorize('player'), getMyProfile);
router.get('/', getAllPlayers);
router.post('/', authorize('admin'), createPlayer);
router.get('/:id', getPlayer);
router.put('/:id', authorize('admin', 'coach'), updatePlayer);
router.put('/:id/stats', authorize('admin', 'coach'), updatePlayerStats);

module.exports = router;
