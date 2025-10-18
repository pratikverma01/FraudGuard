const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transaction_id: { type: String, required: true, unique: true },
  account_key: { type: String, required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  transaction_date: { type: Date, required: true },
  originator_name: { type: String, required: true },
  originator_address1: String,
  originator_address2: String,
  originator_country: { type: String, required: true },
  beneficiary_name: { type: String, required: true },
  beneficiary_account_number: { type: String, required: true, match: /^\d{10}$/ },
  beneficiary_address1: String,
  beneficiary_address2: String,
  beneficiary_country: { type: String, required: true },
  transaction_amount: { type: Number, required: true },
  currency_code: { type: String, required: true },
  payment_instruction: String,
  payment_type: String,
  amount_usd: { type: Number, required: true },
  conversion_rate: Number,
  rule_score: { type: Number, default: 0 },
  ml_probability: Number,
  ml_risk_score: Number,
  final_decision: { type: String, enum: ['Normal', 'Suspicious', 'Flagged'], default: 'Normal' },
  triggered_rules: [String],
  is_suspicious: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);