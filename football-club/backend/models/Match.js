const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
  homeTeam: { type: String, required: true, default: 'FC United' },
  awayTeam: { type: String, required: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  competition: { type: String, enum: ['League', 'Cup', 'Friendly', 'Champions League', 'Europa League'], required: true },
  status: { type: String, enum: ['Scheduled', 'Live', 'Completed', 'Postponed', 'Cancelled'], default: 'Scheduled' },
  homeScore: { type: Number, default: null },
  awayScore: { type: Number, default: null },
  isHome: { type: Boolean, default: true },
  scorers: [{
    player: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    playerName: String,
    minute: Number,
    type: { type: String, enum: ['Goal', 'Own Goal', 'Penalty'], default: 'Goal' }
  }],
  lineup: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  substitutes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  notes: { type: String, default: '' },
  attendance: { type: Number, default: 0 },
  referee: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Match', MatchSchema);
