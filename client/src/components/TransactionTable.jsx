import React from 'react';
import { AlertTriangle, CheckCircle, Flag, Eye } from 'lucide-react';

const TransactionTable = ({ transactions, onViewTransaction }) => {
  const getStatusIcon = (transaction) => {
    if (transaction.final_decision === 'Flagged') {
      return <Flag className="h-4 w-4 text-red-600" />;
    } else if (transaction.final_decision === 'Suspicious') {
      return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    } else {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
  };

  const getStatusBadge = (transaction) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    if (transaction.final_decision === 'Flagged') {
      return (
        <span className={`${baseClasses} bg-red-100 text-red-800`}>
          Flagged
        </span>
      );
    } else if (transaction.final_decision === 'Suspicious') {
      return (
        <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>
          Suspicious
        </span>
      );
    } else {
      return (
        <span className={`${baseClasses} bg-green-100 text-green-800`}>
          Normal
        </span>
      );
    }
  };

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!transactions || transactions.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500">No transactions found</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Transaction
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Parties
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Risk Score
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ML %
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rule Hit
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions.map((transaction) => (
              <tr key={transaction._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {getStatusIcon(transaction)}
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">
                        {transaction.transaction_id}
                      </div>
                      <div className="text-sm text-gray-500">
                        {transaction.payment_type}
                      </div>
                    </div>
                  </div>
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {formatCurrency(transaction.transaction_amount, transaction.currency_code)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatCurrency(transaction.amount_usd)} USD
                  </div>
                </td>
                
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    <div className="font-medium">{transaction.originator_name}</div>
                    <div className="text-gray-500">→ {transaction.beneficiary_name}</div>
                    <div className="text-xs text-gray-400">Acc: {transaction.beneficiary_account_number}</div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {transaction.originator_country} → {transaction.beneficiary_country}
                  </div>
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {transaction.rule_score || 0}
                  </div>
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {transaction.ml_probability ? `${(transaction.ml_probability * 100).toFixed(1)}%` : 'N/A'}
                  </div>
                </td>
                
                <td className="px-6 py-4">
                  <div className="text-xs text-gray-600">
                    {transaction.triggered_rules && transaction.triggered_rules.length > 0 
                      ? transaction.triggered_rules.join(', ') 
                      : 'None'
                    }
                  </div>
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(transaction)}
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(transaction.createdAt)}
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => onViewTransaction && onViewTransaction(transaction)}
                    className="text-primary-600 hover:text-primary-900 flex items-center"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;