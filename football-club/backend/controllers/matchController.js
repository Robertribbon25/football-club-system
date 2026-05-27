const Match = require('../models/Match');

exports.getAllMatches = async (req, res, next) => {
  try {
    const { status, competition, upcoming, recent } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (competition) filter.competition = competition;
    if (upcoming === 'true') { filter.status = 'Scheduled'; filter.date = { $gte: new Date() }; }
    if (recent === 'true') { filter.status = 'Completed'; }
    const matches = await Match.find(filter).populate('lineup', 'name avatar').populate('scorers.player', 'name').sort({ date: -1 });
    res.status(200).json({ success: true, count: matches.length, data: matches });
  } catch (error) { next(error); }
};

exports.getMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id).populate('lineup', 'name avatar').populate('substitutes', 'name avatar').populate('scorers.player', 'name');
    if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
    res.status(200).json({ success: true, data: match });
  } catch (error) { next(error); }
};

exports.createMatch = async (req, res, next) => {
  try {
    const match = await Match.create(req.body);
    res.status(201).json({ success: true, data: match });
  } catch (error) { next(error); }
};

exports.updateMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
    if (req.body.status === 'Completed' && req.body.homeScore !== undefined) {
      const Player = require('../models/Player');
      for (const scorer of (match.scorers || [])) {
        if (scorer.player) {
          await Player.findOneAndUpdate({ user: scorer.player }, { $inc: { 'stats.goals': 1 } });
        }
      }
      for (const playerId of (match.lineup || [])) {
        await Player.findOneAndUpdate({ user: playerId }, { $inc: { 'stats.matchesPlayed': 1 } });
      }
    }
    res.status(200).json({ success: true, data: match });
  } catch (error) { next(error); }
};

exports.deleteMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
    res.status(200).json({ success: true, message: 'Match deleted' });
  } catch (error) { next(error); }
};

exports.getMatchStats = async (req, res, next) => {
  try {
    const stats = await Match.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const wins = await Match.countDocuments({ status: 'Completed', $expr: { $gt: ['$homeScore', '$awayScore'] }, isHome: true });
    const draws = await Match.countDocuments({ status: 'Completed', $expr: { $eq: ['$homeScore', '$awayScore'] } });
    const losses = await Match.countDocuments({ status: 'Completed', $expr: { $lt: ['$homeScore', '$awayScore'] }, isHome: true });
    res.status(200).json({ success: true, data: { stats, wins, draws, losses } });
  } catch (error) { next(error); }
};
