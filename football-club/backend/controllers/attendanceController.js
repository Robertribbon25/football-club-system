const Attendance = require('../models/Attendance');
const User = require('../models/User');

exports.getAttendance = async (req, res, next) => {
  try {
    const { player, type, startDate, endDate } = req.query;
    let filter = {};
    if (player) filter.player = player;
    if (type) filter['session.type'] = type;
    if (startDate || endDate) {
      filter['session.date'] = {};
      if (startDate) filter['session.date'].$gte = new Date(startDate);
      if (endDate) filter['session.date'].$lte = new Date(endDate);
    }
    const attendance = await Attendance.find(filter).populate('player', 'name email avatar').populate('recordedBy', 'name').sort({ 'session.date': -1 });
    res.status(200).json({ success: true, count: attendance.length, data: attendance });
  } catch (error) { next(error); }
};

exports.createAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.create({ ...req.body, recordedBy: req.user._id });
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
};

exports.bulkCreateAttendance = async (req, res, next) => {
  try {
    const { records } = req.body;
    const withRecorder = records.map(r => ({ ...r, recordedBy: req.user._id }));
    const created = await Attendance.insertMany(withRecorder);
    res.status(201).json({ success: true, count: created.length, data: created });
  } catch (error) { next(error); }
};

exports.updateAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.status(200).json({ success: true, data: record });
  } catch (error) { next(error); }
};

exports.deleteAttendance = async (req, res, next) => {
  try {
    await Attendance.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) { next(error); }
};

exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const players = await User.find({ role: 'player', isActive: true });
    const summary = [];
    for (const player of players) {
      const total = await Attendance.countDocuments({ player: player._id });
      const present = await Attendance.countDocuments({ player: player._id, status: 'Present' });
      const absent = await Attendance.countDocuments({ player: player._id, status: 'Absent' });
      const late = await Attendance.countDocuments({ player: player._id, status: 'Late' });
      summary.push({ player: { _id: player._id, name: player.name, email: player.email, avatar: player.avatar }, total, present, absent, late, rate: total > 0 ? Math.round((present / total) * 100) : 0 });
    }
    res.status(200).json({ success: true, data: summary });
  } catch (error) { next(error); }
};
