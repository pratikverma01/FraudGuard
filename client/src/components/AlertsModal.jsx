import React from 'react';
import { X, Download, AlertTriangle, Flag } from 'lucide-react';
import TransactionTable from './TransactionTable';
import { Pie, Bar } from 'react-chartjs-2';

const AlertsModal = ({ isOpen, onClose, flaggedTransactions, dashboardData }) => {
  if (!isOpen) return null;

  const downloadCSV = () => {
    const headers = [
      'Transaction ID', 'Date', 'Originator', 'Beneficiary', 'Account Number',
      'Amount', 'Currency', 'Amount USD', 'Country', 'Risk Score', 'ML %', 'Status', 'Rules'
    ];
    
    const csvData = flaggedTransactions.map(tx => [
      tx.transaction_id,
      new Date(tx.createdAt).toLocaleDateString(),
      tx.originator_name,
      tx.beneficiary_name,
      tx.beneficiary_account_number,
      tx.transaction_amount,
      tx.currency_code,
      tx.amount_usd,
      tx.beneficiary_country,
      tx.rule_score || 0,
      tx.ml_probability ? `${(tx.ml_probability * 100).toFixed(1)}%` : 'N/A',
      tx.final_decision,
      tx.triggered_rules?.join('; ') || 'None'
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flagged_transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const statusData = {
    labels: ['Suspicious', 'Flagged'],
    datasets: [{
      data: [
        flaggedTransactions.filter(tx => tx.final_decision === 'Suspicious').length,
        flaggedTransactions.filter(tx => tx.final_decision === 'Flagged').length
      ],
      backgroundColor: ['#f59e0b', '#ef4444'],
      borderColor: ['#d97706', '#dc2626'],
      borderWidth: 1,
    }],
  };

  const volumeData = {
    labels: ['Suspicious Volume', 'Flagged Volume'],
    datasets: [{
      label: 'Volume (USD)',
      data: [
        flaggedTransactions.filter(tx => tx.final_decision === 'Suspicious').reduce((sum, tx) => sum + tx.amount_usd, 0),
        flaggedTransactions.filter(tx => tx.final_decision === 'Flagged').reduce((sum, tx) => sum + tx.amount_usd, 0)
      ],
      backgroundColor: ['rgba(245, 158, 11, 0.5)', 'rgba(239, 68, 68, 0.5)'],
      borderColor: ['#d97706', '#dc2626'],
      borderWidth: 1,
    }],
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 text-red-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">
              Alert Dashboard ({flaggedTransactions.length} Transactions)
            </h2>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={downloadCSV}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="h-4 w-4 mr-2" />
              Download CSV
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Status Distribution</h3>
              <div className="h-64">
                <Pie data={statusData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
              </div>
            </div>
            
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Volume Distribution</h3>
              <div className="h-64">
                <Bar data={volumeData} options={{ responsive: true, plugins: { legend: { position: 'top' } } }} />
              </div>
            </div>
          </div>

          {/* Risk Distribution */}
          {dashboardData?.risk_distribution && (
            <div className="card mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Score Distribution</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {dashboardData.risk_distribution.map((bucket, index) => (
                  <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-900">{bucket.count}</div>
                    <div className="text-sm text-gray-600">
                      Score: {typeof bucket._id === 'number' ? `${bucket._id}-${bucket._id + 2}` : bucket._id}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transactions Table */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Flagged & Suspicious Transactions</h3>
            <TransactionTable 
              transactions={flaggedTransactions}
              onViewTransaction={(transaction) => console.log('View transaction:', transaction)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsModal;