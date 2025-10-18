import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import toast from 'react-hot-toast';
import { DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';

const TransactionForm = ({ onTransactionCreated }) => {
  const [formData, setFormData] = useState({
    originator_name: '',
    originator_country: '',
    beneficiary_name: '',
    beneficiary_account_number: '',
    beneficiary_country: '',
    transaction_amount: '',
    currency_code: 'USD',
    payment_instruction: '',
    payment_type: 'WIRE'
  });
  
  const [usdAmount, setUsdAmount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [converting, setConverting] = useState(false);

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY'];
  const paymentTypes = ['WIRE', 'ACH', 'SWIFT', 'CASH', 'CHECK'];

  // Convert to USD when amount or currency changes
  useEffect(() => {
    const convertAmount = async () => {
      if (formData.transaction_amount && formData.currency_code) {
        if (formData.currency_code === 'USD') {
          setUsdAmount(parseFloat(formData.transaction_amount));
        } else {
          setConverting(true);
          try {
            const result = await apiService.convertCurrency(
              formData.transaction_amount,
              formData.currency_code,
              'USD'
            );
            setUsdAmount(result.converted_amount);
          } catch (error) {
            console.error('Currency conversion error:', error);
          } finally {
            setConverting(false);
          }
        }
      } else {
        setUsdAmount(null);
      }
    };

    const timeoutId = setTimeout(convertAmount, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.transaction_amount, formData.currency_code]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Validate beneficiary account number (only digits, max 10)
    if (name === 'beneficiary_account_number') {
      const numericValue = value.replace(/\D/g, '').slice(0, 10);
      setFormData({
        ...formData,
        [name]: numericValue
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate beneficiary account number
    if (!/^\d{10}$/.test(formData.beneficiary_account_number)) {
      toast.error('Beneficiary account number must be exactly 10 digits');
      return;
    }
    
    setLoading(true);

    try {
      const transactionData = {
        ...formData,
        transaction_amount: parseFloat(formData.transaction_amount),
        transaction_date: new Date().toISOString(),
        account_key: `ACC${Date.now()}`
      };

      const result = await apiService.createTransaction(transactionData);
      
      toast.success('Transaction submitted successfully!');
      
      // Reset form
      setFormData({
        originator_name: '',
        originator_country: '',
        beneficiary_name: '',
        beneficiary_account_number: '',
        beneficiary_country: '',
        transaction_amount: '',
        currency_code: 'USD',
        payment_instruction: '',
        payment_type: 'WIRE'
      });
      
      if (onTransactionCreated) {
        onTransactionCreated(result);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit transaction');
    } finally {
      setLoading(false);
    }
  };

  const getRiskIndicator = () => {
    if (!usdAmount) return null;
    
    if (usdAmount > 1000000) {
      return (
        <div className="flex items-center text-red-600 text-sm">
          <AlertTriangle className="h-4 w-4 mr-1" />
          High-risk amount (>$1M)
        </div>
      );
    } else if (usdAmount >= 9000 && usdAmount <= 10000) {
      return (
        <div className="flex items-center text-yellow-600 text-sm">
          <AlertTriangle className="h-4 w-4 mr-1" />
          Potential structuring range
        </div>
      );
    } else {
      return (
        <div className="flex items-center text-green-600 text-sm">
          <CheckCircle className="h-4 w-4 mr-1" />
          Normal amount range
        </div>
      );
    }
  };

  return (
    <div className="card">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Submit New Transaction</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Originator Information */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Originator Name
            </label>
            <input
              type="text"
              name="originator_name"
              value={formData.originator_name}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Originator Country
            </label>
            <input
              type="text"
              name="originator_country"
              value={formData.originator_country}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., US, GB, DE"
              required
            />
          </div>

          {/* Beneficiary Information */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beneficiary Name
            </label>
            <input
              type="text"
              name="beneficiary_name"
              value={formData.beneficiary_name}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beneficiary Account Number
            </label>
            <input
              type="text"
              name="beneficiary_account_number"
              value={formData.beneficiary_account_number}
              onChange={handleChange}
              className="input-field"
              placeholder="10-digit account number"
              pattern="\d{10}"
              maxLength="10"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beneficiary Country
            </label>
            <input
              type="text"
              name="beneficiary_country"
              value={formData.beneficiary_country}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., US, GB, DE"
              required
            />
          </div>

          {/* Transaction Details */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount
            </label>
            <input
              type="number"
              name="transaction_amount"
              value={formData.transaction_amount}
              onChange={handleChange}
              className="input-field"
              step="0.01"
              min="0"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              name="currency_code"
              value={formData.currency_code}
              onChange={handleChange}
              className="input-field"
              required
            >
              {currencies.map(currency => (
                <option key={currency} value={currency}>{currency}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Type
            </label>
            <select
              name="payment_type"
              value={formData.payment_type}
              onChange={handleChange}
              className="input-field"
              required
            >
              {paymentTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Instructions
            </label>
            <textarea
              name="payment_instruction"
              value={formData.payment_instruction}
              onChange={handleChange}
              className="input-field"
              rows="3"
              placeholder="Enter payment instructions..."
            />
          </div>
        </div>

        {/* USD Conversion Display */}
        {formData.transaction_amount && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">USD Equivalent:</span>
              </div>
              <div className="text-right">
                {converting ? (
                  <span className="text-sm text-gray-500">Converting...</span>
                ) : usdAmount ? (
                  <span className="text-lg font-semibold text-gray-900">
                    ${usdAmount.toLocaleString()}
                  </span>
                ) : null}
              </div>
            </div>
            {getRiskIndicator()}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || converting}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting...' : 'Submit Transaction'}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;