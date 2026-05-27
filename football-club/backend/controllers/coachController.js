const Coach = require('../models/Coach');
const Player = require('../models/Player');

exports.getAllCoaches = async (req, res) => {
  try {
    const coaches = await Coach.find().populate('user', 'name email phone avatar').sort('-createdAt');
    res.json({ success: true, count: coaches.length, coaches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCoachById = async (req, res) => {
  try {
    const coach = await Coach.findById(req.params.id).populate('user', 'name email phone avatar');
    if (!coach) return res.status(404).json({ success: false, message: 'Coach not found' });
    const players = await Player.find({ coach: coach.user._id }).populate('user', 'name email');
    res.json({ success: true, coach, players });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const coach = await Coach.findOne({ user: req.user._id }).populate('user', 'name email phone avatar');
    if (!coach) return res.status(404).json({ success: false, message: 'Coach profile not found' });
    const players = await Player.find({ coach: req.user._id }).populate('user', 'name email phone');
    res.json({ success: true, coach, players });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCoach = async (req, res) => {
  try {
    const { userId, specialization, experience, nationality, dateOfBirth, contractEnd, salary, qualifications, notes } = req.body;
    const existing = await Coach.findOne({ user: userId });
    if (existing) return res.status(400).json({ success: false, message: 'Coach profile already exists' });

    const coach = await Coach.create({ user: userId, specialization, experience, nationality, dateOfBirth, contractEnd, salary, qualifications, notes });
    await coach.populate('user', 'name email phone avatar');
    res.status(201).json({ success: true, coach });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCoach = async (req, res) => {
  try {
    const coach = await Coach.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('user', 'name email phone avatar');
    if (!coach) return res.status(404).json({ success: false, message: 'Coach not found' });
    res.json({ success: true, coach });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteCoach = async (req, res) => {
  try {
    const coach = await Coach.findByIdAndDelete(req.params.id);
    if (!coach) return res.status(404).json({ success: false, message: 'Coach not found' });
    res.json({ success: true, message: 'Coach deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
