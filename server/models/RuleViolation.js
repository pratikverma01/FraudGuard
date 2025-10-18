const mongoose = require('mongoose');

const ruleViolationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originator_name: { type: String, required: true },
  beneficiary_country: String,
  rule_type: { type: String, required: true }, // 'high_risk_country', 'suspicious_keywords', etc.
  violation_count: { type: Number, default: 1 },
  first_violation: { type: Date, default: Date.now },
  last_violation: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

ruleViolationSchema.index({ user_id: 1, originator_name: 1, rule_type: 1 }, { unique: true });

module.exports = mongoose.model('RuleViolation', ruleViolationSchema);