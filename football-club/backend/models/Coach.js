const mongoose = require('mongoose');

const CoachSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialty: { type: String, enum: ['Head Coach', 'Assistant Coach', 'Goalkeeper Coach', 'Fitness Coach', 'Tactical Coach'], required: true },
  nationality: { type: String, default: '' },
  experience: { type: Number, default: 0 }, // years
  qualifications: [{ type: String }],
  salary: { type: Number, default: 0 },
  contractStart: { type: Date },
  contractEnd: { type: Date },
  isActive: { type: Boolean, default: true },
  bio: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Coach', CoachSchema);
