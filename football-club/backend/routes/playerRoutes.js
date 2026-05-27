const express = require('express');
const router = express.Router();
const { getAllPlayers, getPlayerById, getMyProfile, createPlayer, updatePlayer, deletePlayer, updateStats } = require('../controllers/playerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/me', authorize('player'), getMyProfile);
router.get('/', getAllPlayers);
router.post('/', authorize('admin'), createPlayer);
router.get('/:id', getPlayerById);
router.put('/:id', authorize('admin', 'coach'), updatePlayer);
router.delete('/:id', authorize('admin'), deletePlayer);
router.put('/:id/stats', authorize('admin', 'coach'), updateStats);

module.exports = router;
