const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, index: true },
    amount: { type: Number, required: true },
    category: { type: String, enum: ['Revenue', 'Expense'], required: true },
    status: { type: String, enum: ['Paid', 'Pending'], required: true },
    user_id: { type: String, required: true },
    user_profile: { type: String, required: true },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

// Compound index for common query patterns
transactionSchema.index({ status: 1, category: 1, date: -1 });
transactionSchema.index({ user_id: 1, date: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
