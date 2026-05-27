const mongoose = require('mongoose');

const PlayerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jerseyNumber: { type: Number, unique: true, sparse: true },
  position: { type: String, enum: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Winger'], required: true },
  nationality: { type: String, default: '' },
  height: { type: Number, default: 0 }, // cm
  weight: { type: Number, default: 0 }, // kg
  contractStart: { type: Date },
  contractEnd: { type: Date },
  salary: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Injured', 'Suspended', 'Loan', 'Inactive'], default: 'Active' },
  bio: { type: String, default: '' },
  stats: {
    goals: { type: Number, default: 0 },
    assists: { type: Number, default: 0 },
    yellowCards: { type: Number, default: 0 },
    redCards: { type: Number, default: 0 },
    matchesPlayed: { type: Number, default: 0 },
    minutesPlayed: { type: Number, default: 0 },
    cleanSheets: { type: Number, default: 0 },
  }
}, { timestamps: true });

module.exports = mongoose.model('Player', PlayerSchema);
