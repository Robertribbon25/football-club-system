const User = require('../models/User');
const Player = require('../models/Player');
const Coach = require('../models/Coach');

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, isActive, search } = req.query;
    let filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) { next(error); }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    let profile = null;
    if (user.role === 'player') profile = await Player.findOne({ user: user._id });
    if (user.role === 'coach') profile = await Coach.findOne({ user: user._id });
    res.status(200).json({ success: true, data: { user, profile } });
  } catch (error) { next(error); }
};

exports.createUser = async (req, res, next) => {
  try {
    const user = await User.create(req.body);
    if (req.body.role === 'player' && req.body.playerData) {
      await Player.create({ user: user._id, ...req.body.playerData });
    }
    if (req.body.role === 'coach' && req.body.coachData) {
      await Coach.create({ user: user._id, ...req.body.coachData });
    }
    res.status(201).json({ success: true, data: user });
  } catch (error) { next(error); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, data: user });
  } catch (error) { next(error); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.status(200).json({ success: true, message: 'User deactivated successfully' });
  } catch (error) { next(error); }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalPlayers = await User.countDocuments({ role: 'player', isActive: true });
    const totalCoaches = await User.countDocuments({ role: 'coach', isActive: true });
    const totalUsers = await User.countDocuments({ isActive: true });
    const activePlayers = await Player.countDocuments({ status: 'Active' });
    const injuredPlayers = await Player.countDocuments({ status: 'Injured' });
    const Finance = require('../models/Finance');
    const Match = require('../models/Match');
    const financeData = await Finance.aggregate([
      { $group: { _id: '$type', total: { $sum: '$amount' } } }
    ]);
    const income = financeData.find(f => f._id === 'Income')?.total || 0;
    const expenses = financeData.find(f => f._id === 'Expense')?.total || 0;
    const upcomingMatches = await Match.countDocuments({ status: 'Scheduled', date: { $gte: new Date() } });
    const recentMatches = await Match.find({ status: 'Completed' }).sort({ date: -1 }).limit(5);
    res.status(200).json({
      success: true,
      data: { totalPlayers, totalCoaches, totalUsers, activePlayers, injuredPlayers, income, expenses, balance: income - expenses, upcomingMatches, recentMatches }
    });
  } catch (error) { next(error); }
};
