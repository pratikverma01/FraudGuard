import { authService } from './authService';

class ApiService {
  constructor() {
    this.api = authService.api;
  }

  // Transaction endpoints
  async getTransactions() {
    const response = await this.api.get('/transactions');
    return response.data;
  }

  async getTransaction(id) {
    const response = await this.api.get(`/transactions/${id}`);
    return response.data;
  }

  async createTransaction(transactionData) {
    const response = await this.api.post('/transactions', transactionData);
    return response.data;
  }

  // Currency endpoints
  async convertCurrency(amount, from, to) {
    const response = await this.api.get('/currency/convert', {
      params: { amount, from, to }
    });
    return response.data;
  }

  async getExchangeRates(base = 'USD') {
    const response = await this.api.get('/currency/rates', {
      params: { base }
    });
    return response.data;
  }

  // Dashboard endpoints
  async getDashboardData() {
    const response = await this.api.get('/dashboard');
    return response.data;
  }

  async getFlaggedTransactions() {
    const response = await this.api.get('/dashboard/flagged');
    return response.data;
  }

  async getFilteredTransactions(filters) {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    const response = await this.api.get(`/dashboard/filtered?${params}`);
    return response.data;
  }

  async getCountryAnalytics() {
    const response = await this.api.get('/dashboard/country-analytics');
    return response.data;
  }

  // Chatbot endpoints
  async sendChatMessage(message) {
    const response = await this.api.post('/chatbot/chat', { message });
    return response.data;
  }

  // Health check
  async healthCheck() {
    const response = await this.api.get('/health');
    return response.data;
  }
}

export const apiService = new ApiService();