const Performance = require('../models/Performance');
const Player = require('../models/Player');

exports.getPerformances = async (req, res, next) => {
  try {
    const { player, type, startDate, endDate } = req.query;
    let filter = {};
    if (player) filter.player = player;
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (req.user.role === 'player') filter.player = req.user._id;
    const performances = await Performance.find(filter).populate('player', 'name email avatar').populate('match', 'homeTeam awayTeam date').populate('recordedBy', 'name').sort({ date: -1 });
    res.status(200).json({ success: true, count: performances.length, data: performances });
  } catch (error) { next(error); }
};

exports.createPerformance = async (req, res, next) => {
  try {
    const record = await Performance.create({ ...req.body, recordedBy: req.user._id });
    // Update player stats from performance
    if (record.metrics) {
      const updateOps = {};
      if (record.metrics.goals > 0) updateOps['stats.goals'] = record.metrics.goals;
      if (record.metrics.assists > 0) updateOps['stats.assists'] = record.metrics.assists;
      if (record.metrics.yellowCards > 0) updateOps['stats.yellowCards'] = record.metrics.yellowCards;
      if (record.metrics.redCards > 0) updateOps['stats.redCards'] = record.metrics.redCards;
      if (Object.keys(updateOps).length > 0) {
        await Player.findOneAndUpdate({ user: record.player }, { $inc: updateOps });
      }
    }
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
};

exports.updatePerformance = async (req, res, next) => {
  try {
    const record = await Performance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.status(200).json({ success: true, data: record });
  } catch (error) { next(error); }
};

exports.deletePerformance = async (req, res, next) => {
  try {
    await Performance.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) { next(error); }
};

exports.getPlayerPerformanceSummary = async (req, res, next) => {
  try {
    const { playerId } = req.params;
    const performances = await Performance.find({ player: playerId });
    if (!performances.length) return res.status(200).json({ success: true, data: { avgRating: 0, totals: {}, performances: [] } });
    const avgRating = performances.reduce((s, p) => s + p.rating, 0) / performances.length;
    const totals = performances.reduce((acc, p) => {
      Object.keys(p.metrics).forEach(k => { acc[k] = (acc[k] || 0) + (p.metrics[k] || 0); });
      return acc;
    }, {});
    res.status(200).json({ success: true, data: { avgRating: avgRating.toFixed(1), totals, count: performances.length } });
  } catch (error) { next(error); }
};
