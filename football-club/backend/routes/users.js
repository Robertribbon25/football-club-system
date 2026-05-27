const express = require('express');
const router = express.Router();
const { getAllUsers, getUser, createUser, updateUser, deleteUser, getDashboardStats } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/stats/dashboard', authorize('admin'), getDashboardStats);
router.route('/').get(authorize('admin', 'coach')).post(authorize('admin'), createUser);
router.route('/:id').get(authorize('admin', 'coach')).put(authorize('admin')).delete(authorize('admin'));

router.get('/', getAllUsers);
router.post('/', createUser);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
