const express = require('express');
const Transaction = require('../models/Transaction');
const { auth, adminAuth } = require('../middleware/auth');
const axios = require('axios');
const router = express.Router();

// Generate intelligent response based on query and data
const generateResponse = (prompt, transactionData) => {
  const lowerPrompt = prompt.toLowerCase();
  
  // Handle flagged transactions queries
  if (lowerPrompt.includes('flagged')) {
    const flaggedTx = transactionData.flagged_transactions || [];
    const flaggedCount = flaggedTx.length;
    const flaggedValue = flaggedTx.reduce((sum, tx) => sum + (tx.amount_usd || 0), 0);
    const rules = [...new Set(flaggedTx.flatMap(tx => tx.triggered_rules || []))];
    
    if (lowerPrompt.includes('today')) {
      const todayTx = transactionData.today_transactions || [];
      const flaggedToday = todayTx.filter(tx => tx.final_decision === 'Flagged');
      return `Today: ${flaggedToday.length} flagged transactions, total value $${flaggedToday.reduce((sum, tx) => sum + (tx.amount_usd || 0), 0).toLocaleString()}`;
    }
    
    return `Found ${flaggedCount} flagged transactions with total value of $${flaggedValue.toLocaleString()}. ${rules.length > 0 ? 'Main risk factors: ' + rules.slice(0, 3).join(', ') : 'No specific risk factors identified.'}`;
  }
  
  // Handle country analysis
  if (lowerPrompt.includes('country') || lowerPrompt.includes('countries')) {
    const countryStats = transactionData.country_stats || [];
    if (countryStats.length > 0) {
      const topCountries = countryStats.slice(0, 5);
      return `Top suspicious countries by transaction count:\n${topCountries.map((c, i) => `${i+1}. ${c._id}: ${c.count} transactions ($${c.total_amount?.toLocaleString() || 0})`).join('\n')}`;
    }
    return 'No country-specific suspicious activity found in the current data.';
  }
  
  // Handle weekly totals
  if (lowerPrompt.includes('week') || lowerPrompt.includes('weekly')) {
    const weeklyTx = transactionData.weekly_transactions || [];
    const flaggedWeekly = weeklyTx.filter(tx => tx.final_decision === 'Flagged');
    const suspiciousWeekly = weeklyTx.filter(tx => tx.final_decision === 'Suspicious');
    return `This week: ${weeklyTx.length} total transactions, ${flaggedWeekly.length} flagged ($${flaggedWeekly.reduce((sum, tx) => sum + tx.amount_usd, 0).toLocaleString()}), ${suspiciousWeekly.length} suspicious ($${suspiciousWeekly.reduce((sum, tx) => sum + tx.amount_usd, 0).toLocaleString()})`;
  }
  
  // Handle crypto queries
  if (lowerPrompt.includes('crypto')) {
    const cryptoTx = transactionData.crypto_transactions || [];
    return `Found ${cryptoTx.length} transactions with crypto-related keywords. Total value: $${cryptoTx.reduce((sum, tx) => sum + tx.amount_usd, 0).toLocaleString()}. ${cryptoTx.length > 0 ? 'Countries involved: ' + [...new Set(cryptoTx.map(tx => tx.beneficiary_country))].join(', ') : ''}`;
  }
  
  // Handle general stats
  if (lowerPrompt.includes('summary') || lowerPrompt.includes('overview')) {
    const stats = transactionData.general_stats;
    if (stats) {
      return `System Overview:\n• Total Transactions: ${stats.total_transactions}\n• Flagged: ${stats.flagged_count} (${((stats.flagged_count/stats.total_transactions)*100).toFixed(1)}%)\n• Suspicious: ${stats.suspicious_count} (${((stats.suspicious_count/stats.total_transactions)*100).toFixed(1)}%)\n• Total Volume: $${stats.total_amount?.toLocaleString() || 0}`;
    }
  }
  
  // Default response with available data summary
  const stats = transactionData.general_stats;
  if (stats) {
    return `I can help you analyze transaction data. Currently tracking ${stats.total_transactions} transactions with ${stats.flagged_count} flagged and ${stats.suspicious_count} suspicious. Try asking about:\n• "Show flagged transactions today"\n• "Summarize by country"\n• "Weekly totals"\n• "Crypto transactions"`;
  }
  
  return "I'm your fraud detection assistant. I can help analyze transactions, summarize risk patterns, and provide insights about flagged activities. What would you like to know?";
};

// Chat endpoint
router.post('/chat', auth, adminAuth, async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Analyze query to determine what data to fetch
    const lowerMessage = message.toLowerCase();
    let transactionData = {};

    // Fetch relevant data based on query
    if (lowerMessage.includes('flagged') || lowerMessage.includes('suspicious')) {
      const flaggedTx = await Transaction.find({
        $or: [{ final_decision: 'Suspicious' }, { final_decision: 'Flagged' }]
      }).limit(50);
      transactionData.flagged_transactions = flaggedTx;
    }

    if (lowerMessage.includes('today')) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayTx = await Transaction.find({
        createdAt: { $gte: today }
      });
      transactionData.today_transactions = todayTx;
    }

    if (lowerMessage.includes('country') || lowerMessage.includes('countries')) {
      const countryStats = await Transaction.aggregate([
        { $match: { final_decision: { $in: ['Suspicious', 'Flagged'] } } },
        {
          $group: {
            _id: '$beneficiary_country',
            count: { $sum: 1 },
            total_amount: { $sum: '$amount_usd' }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);
      transactionData.country_stats = countryStats;
    }

    if (lowerMessage.includes('crypto') || lowerMessage.includes('keyword')) {
      const keywordTx = await Transaction.find({
        payment_instruction: { $regex: /crypto|bitcoin|btc|ethereum|eth/i }
      });
      transactionData.crypto_transactions = keywordTx;
    }

    if (lowerMessage.includes('week') || lowerMessage.includes('weekly')) {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weeklyTx = await Transaction.find({
        createdAt: { $gte: weekAgo }
      });
      transactionData.weekly_transactions = weeklyTx;
    }

    // Get general stats
    const stats = await Transaction.aggregate([
      {
        $group: {
          _id: null,
          total_transactions: { $sum: 1 },
          total_amount: { $sum: '$amount_usd' },
          flagged_count: { $sum: { $cond: [{ $eq: ['$final_decision', 'Flagged'] }, 1, 0] } },
          suspicious_count: { $sum: { $cond: [{ $eq: ['$final_decision', 'Suspicious'] }, 1, 0] } }
        }
      }
    ]);
    transactionData.general_stats = stats[0];

    // Generate intelligent response
    const response = generateResponse(message, transactionData);

    res.json({
      message: response,
      data: transactionData
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});

module.exports = router;