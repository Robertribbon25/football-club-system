const Player = require('../models/Player');
const Match = require('../models/Match');
const Attendance = require('../models/Attendance');
const Finance = require('../models/Finance');
const Performance = require('../models/Performance');
const User = require('../models/User');

exports.getOverviewReport = async (req, res) => {
  try {
    const [
      totalPlayers, activePlayers, injuredPlayers,
      totalMatches, completedMatches, upcomingMatches,
      totalIncome, totalExpense,
      attendanceStats
    ] = await Promise.all([
      Player.countDocuments(),
      Player.countDocuments({ status: 'active' }),
      Player.countDocuments({ status: 'injured' }),
      Match.countDocuments(),
      Match.countDocuments({ status: 'completed' }),
      Match.countDocuments({ status: 'scheduled', date: { $gte: new Date() } }),
      Finance.aggregate([{ $match: { type: 'income' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Finance.aggregate([{ $match: { type: 'expense' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Attendance.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const income = totalIncome[0]?.total || 0;
    const expense = totalExpense[0]?.total || 0;

    res.json({
      success: true,
      report: {
        squad: { total: totalPlayers, active: activePlayers, injured: injuredPlayers },
        matches: { total: totalMatches, completed: completedMatches, upcoming: upcomingMatches },
        finance: { income, expense, balance: income - expense },
        attendance: attendanceStats,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPlayerReport = async (req, res) => {
  try {
    const players = await Player.find({ status: 'active' })
      .populate('user', 'name email')
      .sort('-stats.goals');

    const performanceData = await Performance.aggregate([
      { $group: { _id: '$player', avgRating: { $avg: '$rating' }, totalGoals: { $sum: '$goals' }, totalAssists: { $sum: '$assists' } } }
    ]);

    res.json({ success: true, players, performanceData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMatchReport = async (req, res) => {
  try {
    const matches = await Match.find({ status: 'completed' }).sort('-date');
    const wins = matches.filter(m => {
      if (m.homeAway === 'home') return m.result.homeScore > m.result.awayScore;
      return m.result.awayScore > m.result.homeScore;
    });
    const draws = matches.filter(m => m.result.homeScore === m.result.awayScore);
    const losses = matches.length - wins.length - draws.length;

    const goalsFor = matches.reduce((a, m) => a + (m.homeAway === 'home' ? m.result.homeScore : m.result.awayScore), 0);
    const goalsAgainst = matches.reduce((a, m) => a + (m.homeAway === 'home' ? m.result.awayScore : m.result.homeScore), 0);

    res.json({
      success: true,
      report: {
        matches, wins: wins.length, draws: draws.length, losses,
        goalsFor, goalsAgainst, goalDifference: goalsFor - goalsAgainst
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFinanceReport = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const records = await Finance.find({
      date: { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) }
    }).sort('date');

    const monthly = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const monthRecords = records.filter(r => new Date(r.date).getMonth() + 1 === month);
      return {
        month,
        income: monthRecords.filter(r => r.type === 'income').reduce((a, b) => a + b.amount, 0),
        expense: monthRecords.filter(r => r.type === 'expense').reduce((a, b) => a + b.amount, 0),
      };
    });

    res.json({ success: true, records, monthly });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
