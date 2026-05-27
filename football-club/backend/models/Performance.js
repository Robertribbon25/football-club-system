const mongoose = require('mongoose');

const PerformanceSchema = new mongoose.Schema({
  player: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
  session: { type: String, default: '' },
  date: { type: Date, required: true, default: Date.now },
  type: { type: String, enum: ['Match', 'Training'], required: true },
  rating: { type: Number, min: 1, max: 10, default: 5 },
  metrics: {
    goals: { type: Number, default: 0 },
    assists: { type: Number, default: 0 },
    shots: { type: Number, default: 0 },
    shotsOnTarget: { type: Number, default: 0 },
    passes: { type: Number, default: 0 },
    passAccuracy: { type: Number, default: 0 },
    tackles: { type: Number, default: 0 },
    interceptions: { type: Number, default: 0 },
    fouls: { type: Number, default: 0 },
    yellowCards: { type: Number, default: 0 },
    redCards: { type: Number, default: 0 },
    minutesPlayed: { type: Number, default: 90 },
    distanceCovered: { type: Number, default: 0 }, // km
    sprintSpeed: { type: Number, default: 0 }, // km/h
  },
  notes: { type: String, default: '' },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Performance', PerformanceSchema);
