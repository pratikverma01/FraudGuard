const axios = require('axios');
const NodeCache = require('node-cache');

class CurrencyService {
  constructor() {
    this.cache = new NodeCache({ stdTTL: 3600 }); // 1 hour cache
    this.baseUrl = process.env.EXCHANGE_API_URL;
  }

  async getExchangeRates(baseCurrency = 'USD') {
    const cacheKey = `rates_${baseCurrency}`;
    let rates = this.cache.get(cacheKey);
    
    if (!rates) {
      try {
        const response = await axios.get(`${this.baseUrl}/${baseCurrency}`);
        rates = response.data.rates;
        this.cache.set(cacheKey, rates);
      } catch (error) {
        console.error('Currency API error:', error.message);
        // Fallback rates
        rates = { USD: 1, EUR: 0.85, GBP: 0.73, JPY: 110 };
      }
    }
    
    return rates;
  }

  async convertToUSD(amount, fromCurrency) {
    if (fromCurrency === 'USD') {
      return { usd_amount: amount, conversion_rate: 1 };
    }

    const rates = await this.getExchangeRates('USD');
    const rate = rates[fromCurrency];
    
    if (!rate) {
      throw new Error(`Unsupported currency: ${fromCurrency}`);
    }

    const usd_amount = amount / rate;
    return { usd_amount: parseFloat(usd_amount.toFixed(2)), conversion_rate: rate };
  }

  async convertCurrency(amount, fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) {
      return { converted_amount: amount, conversion_rate: 1 };
    }

    const rates = await this.getExchangeRates(fromCurrency);
    const rate = rates[toCurrency];
    
    if (!rate) {
      throw new Error(`Unsupported currency: ${toCurrency}`);
    }

    const converted_amount = amount * rate;
    return { converted_amount: parseFloat(converted_amount.toFixed(2)), conversion_rate: rate };
  }
}

module.exports = new CurrencyService();