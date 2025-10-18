const express = require('express');
const currencyService = require('../services/currencyService');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Convert currency
router.get('/convert', auth, async (req, res) => {
  try {
    const { amount, from, to } = req.query;
    
    if (!amount || !from || !to) {
      return res.status(400).json({ 
        message: 'Missing required parameters: amount, from, to' 
      });
    }

    const result = await currencyService.convertCurrency(
      parseFloat(amount),
      from.toUpperCase(),
      to.toUpperCase()
    );

    res.json({
      original_amount: parseFloat(amount),
      from_currency: from.toUpperCase(),
      to_currency: to.toUpperCase(),
      converted_amount: result.converted_amount,
      conversion_rate: result.conversion_rate,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Currency conversion error', error: error.message });
  }
});

// Get current exchange rates
router.get('/rates', auth, async (req, res) => {
  try {
    const { base = 'USD' } = req.query;
    const rates = await currencyService.getExchangeRates(base.toUpperCase());
    
    res.json({
      base_currency: base.toUpperCase(),
      rates,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Exchange rates error', error: error.message });
  }
});

module.exports = router;