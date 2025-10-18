const axios = require('axios');

class MLService {
  constructor() {
    this.mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:5001';
  }

  async predictFraud(transactionData) {
    try {
      const response = await axios.post(`${this.mlServiceUrl}/predict`, {
        transaction_data: transactionData
      });
      
      return response.data;
    } catch (error) {
      console.error('ML Service error:', error.message);
      // Fallback prediction based on rule score
      const fallbackScore = transactionData.rule_score || 0;
      return {
        ml_probability: Math.min(fallbackScore / 20, 1),
        ml_risk_score: fallbackScore,
        final_decision: fallbackScore >= 3 ? 'Suspicious' : 'Normal',
        explanation: ['ML service unavailable - using rule-based fallback']
      };
    }
  }

  async trainModel(trainingData) {
    try {
      const response = await axios.post(`${this.mlServiceUrl}/train`, {
        training_data: trainingData
      });
      
      return response.data;
    } catch (error) {
      console.error('ML Training error:', error.message);
      throw new Error('ML training service unavailable');
    }
  }
}

module.exports = new MLService();