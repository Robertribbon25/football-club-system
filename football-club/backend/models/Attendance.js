const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  player: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  session: {
    type: { type: String, enum: ['Training', 'Match', 'Meeting'], required: true },
    date: { type: Date, required: true },
    title: { type: String, required: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
  },
  status: { type: String, enum: ['Present', 'Absent', 'Late', 'Excused'], required: true },
  notes: { type: String, default: '' },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
