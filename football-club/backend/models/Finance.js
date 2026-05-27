const mongoose = require('mongoose');

const FinanceSchema = new mongoose.Schema({
  type: { type: String, enum: ['Income', 'Expense'], required: true },
  category: { type: String, enum: ['Salary', 'Transfer Fee', 'Sponsorship', 'Ticket Sales', 'Equipment', 'Facility', 'Medical', 'Travel', 'Prize Money', 'Merchandise', 'Other'], required: true },
  amount: { type: Number, required: true, min: 0 },
  description: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now },
  relatedPlayer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  paymentMethod: { type: String, enum: ['Bank Transfer', 'Cash', 'Check', 'Card'], default: 'Bank Transfer' },
  status: { type: String, enum: ['Pending', 'Completed', 'Cancelled'], default: 'Completed' },
  invoiceNumber: { type: String, default: '' },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Finance', FinanceSchema);
