const RuleViolation = require('../models/RuleViolation');

class RiskService {
  constructor() {
    this.highRiskCountries = ['AF', 'IR', 'KP', 'SY', 'MM', 'BY', 'CU', 'IQ', 'LB', 'LY', 'SO', 'SS', 'SD', 'YE', 'ZW'];
    this.suspiciousKeywords = ['cash', 'urgent', 'secret', 'confidential', 'loan', 'investment', 'profit', 'winner', 'lottery', 'gift', 'crypto', 'hawala'];
  }

  async calculateRiskScore(transaction) {
    let score = 0;
    const triggeredRules = [];
    const ruleTypes = [];

    // High-risk beneficiary country
    if (this.highRiskCountries.includes(transaction.beneficiary_country)) {
      const isRepeat = await this.checkRepeatViolation(transaction.user_id, transaction.originator_name, 'high_risk_country');
      score += isRepeat ? 15 : 10;
      triggeredRules.push('High-risk beneficiary country');
      ruleTypes.push('high_risk_country');
    }

    // Suspicious keywords in payment instruction
    if (transaction.payment_instruction) {
      const instruction = transaction.payment_instruction.toLowerCase();
      const hasSuspiciousKeywords = this.suspiciousKeywords.some(keyword => 
        instruction.includes(keyword)
      );
      if (hasSuspiciousKeywords) {
        const isRepeat = await this.checkRepeatViolation(transaction.user_id, transaction.originator_name, 'suspicious_keywords');
        score += isRepeat ? 8 : 3;
        triggeredRules.push('Suspicious keywords in payment instruction');
        ruleTypes.push('suspicious_keywords');
      }
    }

    // Amount > $1M USD
    if (transaction.amount_usd > 1000000) {
      const isRepeat = await this.checkRepeatViolation(transaction.user_id, transaction.originator_name, 'large_amount');
      score += isRepeat ? 8 : 3;
      triggeredRules.push('Amount > 1M USD');
      ruleTypes.push('large_amount');
    }

    // Rounded amounts (structuring indicator)
    if (this.isRoundedAmount(transaction.amount_usd)) {
      const isRepeat = await this.checkRepeatViolation(transaction.user_id, transaction.originator_name, 'rounded_amounts');
      score += isRepeat ? 5 : 2;
      triggeredRules.push('Rounded/repetitive amounts');
      ruleTypes.push('rounded_amounts');
    }

    // Additional structuring check (frequent mid-size transfers)
    if (transaction.amount_usd >= 9000 && transaction.amount_usd <= 10000) {
      const isRepeat = await this.checkRepeatViolation(transaction.user_id, transaction.originator_name, 'structuring');
      score += isRepeat ? 10 : 5;
      triggeredRules.push('Potential structuring (9K-10K range)');
      ruleTypes.push('structuring');
    }

    // Update violation records
    await this.updateViolationRecords(transaction.user_id, transaction.originator_name, ruleTypes);

    // Determine status based on score
    let final_decision = 'Normal';
    let is_suspicious = false;
    
    if (score >= 8) {
      final_decision = 'Flagged';
      is_suspicious = true;
    } else if (score >= 3) {
      final_decision = 'Suspicious';
      is_suspicious = true;
    }

    return {
      total_score: score,
      is_suspicious,
      final_decision,
      triggered_rules: triggeredRules
    };
  }

  async checkRepeatViolation(userId, originatorName, ruleType) {
    try {
      const violation = await RuleViolation.findOne({
        user_id: userId,
        originator_name: originatorName,
        rule_type: ruleType
      });
      
      if (violation) {
        const daysSinceFirst = (Date.now() - violation.first_violation) / (1000 * 60 * 60 * 24);
        return violation.violation_count >= 2 && daysSinceFirst <= 7;
      }
      
      return false;
    } catch (error) {
      console.error('Error checking repeat violation:', error);
      return false;
    }
  }

  async updateViolationRecords(userId, originatorName, ruleTypes) {
    try {
      for (const ruleType of ruleTypes) {
        await RuleViolation.findOneAndUpdate(
          {
            user_id: userId,
            originator_name: originatorName,
            rule_type: ruleType
          },
          {
            $inc: { violation_count: 1 },
            $set: { last_violation: new Date() }
          },
          { upsert: true }
        );
      }
    } catch (error) {
      console.error('Error updating violation records:', error);
    }
  }

  isRoundedAmount(amount) {
    return amount % 1000 === 0 || amount % 5000 === 0 || amount % 10000 === 0;
  }
}

module.exports = new RiskService();