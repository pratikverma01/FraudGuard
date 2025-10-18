const express = require('express');
const Transaction = require('../models/Transaction');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Get dashboard analytics
router.get('/', auth, adminAuth, async (req, res) => {
  try {
    const [
      totalTransactions,
      suspiciousTransactions,
      flaggedTransactions,
      totalVolume,
      suspiciousVolume,
      countryStats,
      dailyTrends,
      riskDistribution
    ] = await Promise.all([
      Transaction.countDocuments(),
      Transaction.countDocuments({ final_decision: 'Suspicious' }),
      Transaction.countDocuments({ final_decision: 'Flagged' }),
      Transaction.aggregate([{ $group: { _id: null, total: { $sum: '$amount_usd' } } }]),
      Transaction.aggregate([
        { $match: { $or: [{ final_decision: 'Suspicious' }, { final_decision: 'Flagged' }] } },
        { $group: { _id: null, total: { $sum: '$amount_usd' } } }
      ]),
      Transaction.aggregate([
        { $group: { _id: '$beneficiary_country', count: { $sum: 1 }, volume: { $sum: '$amount_usd' } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      Transaction.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            total: { $sum: 1 },
            suspicious: { $sum: { $cond: [{ $eq: ['$final_decision', 'Suspicious'] }, 1, 0] } },
            flagged: { $sum: { $cond: [{ $eq: ['$final_decision', 'Flagged'] }, 1, 0] } }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 30 }
      ]),
      Transaction.aggregate([
        {
          $bucket: {
            groupBy: '$rule_score',
            boundaries: [0, 3, 6, 10, 20],
            default: '20+',
            output: { count: { $sum: 1 } }
          }
        }
      ])
    ]);

    res.json({
      summary: {
        total_transactions: totalTransactions,
        suspicious_transactions: suspiciousTransactions,
        flagged_transactions: flaggedTransactions,
        suspicious_rate: totalTransactions > 0 ? (suspiciousTransactions / totalTransactions * 100).toFixed(2) : 0,
        flagged_rate: totalTransactions > 0 ? (flaggedTransactions / totalTransactions * 100).toFixed(2) : 0,
        total_volume_usd: totalVolume[0]?.total || 0,
        suspicious_volume_usd: suspiciousVolume[0]?.total || 0
      },
      country_stats: countryStats,
      daily_trends: dailyTrends,
      risk_distribution: riskDistribution,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Dashboard error', error: error.message });
  }
});

// Get flagged transactions
router.get('/flagged', auth, adminAuth, async (req, res) => {
  try {
    const flaggedTransactions = await Transaction.find({ 
      $or: [{ final_decision: 'Suspicious' }, { final_decision: 'Flagged' }] 
    })
      .populate('user_id', 'username email')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(flaggedTransactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get filtered transactions
router.get('/filtered', auth, adminAuth, async (req, res) => {
  try {
    const { startDate, endDate, minAmount, maxAmount, status, country, paymentType, currency } = req.query;
    
    let query = {};
    
    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    // Amount range filter
    if (minAmount || maxAmount) {
      query.amount_usd = {};
      if (minAmount) query.amount_usd.$gte = parseFloat(minAmount);
      if (maxAmount) query.amount_usd.$lte = parseFloat(maxAmount);
    }
    
    // Status filter
    if (status && status !== 'all') {
      if (status === 'normal') {
        query.final_decision = { $in: ['Normal', null] };
      } else {
        query.final_decision = status.charAt(0).toUpperCase() + status.slice(1);
      }
    }
    
    // Country filter
    if (country) {
      query.$or = [
        { originator_country: country },
        { beneficiary_country: country }
      ];
    }
    
    // Payment type filter
    if (paymentType) query.payment_type = paymentType;
    
    // Currency filter
    if (currency) query.currency_code = currency;
    
    const transactions = await Transaction.find(query)
      .populate('user_id', 'username email')
      .sort({ createdAt: -1 });
    
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get country analytics
router.get('/country-analytics', auth, adminAuth, async (req, res) => {
  try {
    const countryFlagged = await Transaction.aggregate([
      { $match: { final_decision: { $in: ['Suspicious', 'Flagged'] } } },
      {
        $group: {
          _id: '$beneficiary_country',
          flagged_count: { $sum: 1 },
          suspicious_count: { $sum: { $cond: [{ $eq: ['$final_decision', 'Suspicious'] }, 1, 0] } },
          total_volume: { $sum: '$amount_usd' }
        }
      },
      { $sort: { flagged_count: -1 } },
      { $limit: 10 }
    ]);
    
    res.json(countryFlagged);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;