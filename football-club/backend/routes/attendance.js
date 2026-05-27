const express = require('express');
const router = express.Router();
const { getAttendance, createAttendance, bulkCreateAttendance, updateAttendance, deleteAttendance, getAttendanceSummary } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/summary', authorize('admin', 'coach'), getAttendanceSummary);
router.get('/', getAttendance);
router.post('/', authorize('admin', 'coach'), createAttendance);
router.post('/bulk', authorize('admin', 'coach'), bulkCreateAttendance);
router.put('/:id', authorize('admin', 'coach'), updateAttendance);
router.delete('/:id', authorize('admin', 'coach'), deleteAttendance);

module.exports = router;
