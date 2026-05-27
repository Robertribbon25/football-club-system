const express = require('express');
const router = express.Router();
const { getAllAttendance, getMyAttendance, createAttendance, bulkCreateAttendance, updateAttendance, deleteAttendance, getAttendanceStats } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/me', authorize('player'), getMyAttendance);
router.get('/stats', authorize('admin', 'coach'), getAttendanceStats);
router.get('/', authorize('admin', 'coach'), getAllAttendance);
router.post('/', authorize('admin', 'coach'), createAttendance);
router.post('/bulk', authorize('admin', 'coach'), bulkCreateAttendance);
router.put('/:id', authorize('admin', 'coach'), updateAttendance);
router.delete('/:id', authorize('admin', 'coach'), deleteAttendance);

module.exports = router;
