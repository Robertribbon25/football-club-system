const Player = require('../models/Player');
const User = require('../models/User');
const Performance = require('../models/Performance');
const Attendance = require('../models/Attendance');

exports.getAllPlayers = async (req, res, next) => {
  try {
    const { status, position, search } = req.query;
    let playerFilter = {};
    if (status) playerFilter.status = status;
    if (position) playerFilter.position = position;
    let players = await Player.find(playerFilter).populate('user', 'name email avatar phone dateOfBirth joinDate isActive');
    if (search) {
      players = players.filter(p => p.user && (p.user.name.toLowerCase().includes(search.toLowerCase()) || p.user.email.toLowerCase().includes(search.toLowerCase())));
    }
    res.status(200).json({ success: true, count: players.length, data: players });
  } catch (error) { next(error); }
};

exports.getPlayer = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id).populate('user', 'name email avatar phone dateOfBirth joinDate address');
    if (!player) return res.status(404).json({ success: false, message: 'Player not found' });
    const performances = await Performance.find({ player: player.user._id }).sort({ date: -1 }).limit(10);
    const attendance = await Attendance.find({ player: player.user._id }).sort({ 'session.date': -1 }).limit(20);
    res.status(200).json({ success: true, data: { player, performances, attendance } });
  } catch (error) { next(error); }
};

exports.createPlayer = async (req, res, next) => {
  try {
    const { userId, position, jerseyNumber, nationality, height, weight, contractStart, contractEnd, salary, bio } = req.body;
    const existing = await Player.findOne({ user: userId });
    if (existing) return res.status(400).json({ success: false, message: 'Player profile already exists for this user' });
    const player = await Player.create({ user: userId, position, jerseyNumber, nationality, height, weight, contractStart, contractEnd, salary, bio });
    await User.findByIdAndUpdate(userId, { role: 'player' });
    res.status(201).json({ success: true, data: player });
  } catch (error) { next(error); }
};

exports.updatePlayer = async (req, res, next) => {
  try {
    const player = await Player.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('user', 'name email avatar');
    if (!player) return res.status(404).json({ success: false, message: 'Player not found' });
    res.status(200).json({ success: true, data: player });
  } catch (error) { next(error); }
};

exports.updatePlayerStats = async (req, res, next) => {
  try {
    const player = await Player.findByIdAndUpdate(req.params.id, { stats: req.body.stats }, { new: true }).populate('user', 'name email');
    if (!player) return res.status(404).json({ success: false, message: 'Player not found' });
    res.status(200).json({ success: true, data: player });
  } catch (error) { next(error); }
};

exports.getMyProfile = async (req, res, next) => {
  try {
    const player = await Player.findOne({ user: req.user._id }).populate('user', 'name email avatar phone dateOfBirth joinDate address');
    if (!player) return res.status(404).json({ success: false, message: 'Player profile not found' });
    const performances = await Performance.find({ player: req.user._id }).sort({ date: -1 }).limit(10);
    const attendance = await Attendance.find({ player: req.user._id }).sort({ 'session.date': -1 }).limit(20);
    res.status(200).json({ success: true, data: { player, performances, attendance } });
  } catch (error) { next(error); }
};
