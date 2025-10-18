const express = require('express');
const Transaction = require('../models/Transaction');
const { auth, adminAuth } = require('../middleware/auth');
const currencyService = require('../services/currencyService');
const riskService = require('../services/riskService');
const mlService = require('../services/mlService');
const router = express.Router();

// Get user transactions
router.get('/', auth, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user_id: req.user._id };
    const transactions = await Transaction.find(query)
      .populate('user_id', 'username email')
      .sort({ createdAt: -1 });
    
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single transaction
router.get('/:id', auth, async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.user_id = req.user._id;
    }
    
    const transaction = await Transaction.findOne(query).populate('user_id', 'username email');
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new transaction
router.post('/', auth, async (req, res) => {
  try {
    // Validate beneficiary account number
    if (!req.body.beneficiary_account_number || !/^\d{10}$/.test(req.body.beneficiary_account_number)) {
      return res.status(400).json({ message: 'Beneficiary account number must be exactly 10 digits' });
    }
    
    const transactionData = {
      ...req.body,
      user_id: req.user._id,
      transaction_id: `TX${Date.now()}${Math.random().toString(36).substr(2, 5)}`
    };

    // Convert to USD
    const { usd_amount, conversion_rate } = await currencyService.convertToUSD(
      transactionData.transaction_amount,
      transactionData.currency_code
    );
    
    transactionData.amount_usd = usd_amount;
    transactionData.conversion_rate = conversion_rate;

    // Calculate rule-based risk score
    const riskResult = await riskService.calculateRiskScore(transactionData);
    transactionData.rule_score = riskResult.total_score;
    transactionData.is_suspicious = riskResult.is_suspicious;
    transactionData.final_decision = riskResult.final_decision;
    transactionData.triggered_rules = riskResult.triggered_rules;

    // Get ML prediction
    const mlResult = await mlService.predictFraud({
      ...transactionData,
      rule_score: riskResult.total_score
    });
    
    transactionData.ml_probability = mlResult.ml_probability;
    transactionData.ml_risk_score = mlResult.ml_risk_score;
    transactionData.final_decision = mlResult.final_decision;

    const transaction = new Transaction(transactionData);
    await transaction.save();

    // Emit real-time update
    req.app.get('io').emit('newTransaction', {
      transaction: await transaction.populate('user_id', 'username email'),
      riskResult: {
        ...riskResult,
        ml_probability: mlResult.ml_probability,
        final_decision: mlResult.final_decision
      }
    });

    res.status(201).json({
      transaction,
      risk_analysis: {
        ...riskResult,
        ml_probability: mlResult.ml_probability,
        ml_risk_score: mlResult.ml_risk_score,
        final_decision: mlResult.final_decision
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;