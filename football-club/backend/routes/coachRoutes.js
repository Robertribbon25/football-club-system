// coachRoutes.js
const express = require('express');
const router = express.Router();
const { getAllCoaches, getCoachById, getMyProfile, createCoach, updateCoach, deleteCoach } = require('../controllers/coachController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/me', authorize('coach'), getMyProfile);
router.get('/', getAllCoaches);
router.post('/', authorize('admin'), createCoach);
router.get('/:id', getCoachById);
router.put('/:id', authorize('admin'), updateCoach);
router.delete('/:id', authorize('admin'), deleteCoach);

module.exports = router;
