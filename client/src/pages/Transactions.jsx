import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import TransactionTable from '../components/TransactionTable';
import TransactionForm from '../components/TransactionForm';
import toast from 'react-hot-toast';
import { Search, Filter, Plus } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm, statusFilter]);

  const loadTransactions = async () => {
    try {
      const data = await apiService.getTransactions();
      setTransactions(data);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(transaction =>
        transaction.transaction_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.originator_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.beneficiary_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.originator_country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.beneficiary_country.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'suspicious') {
        filtered = filtered.filter(transaction => transaction.final_decision === 'Suspicious');
      } else if (statusFilter === 'flagged') {
        filtered = filtered.filter(transaction => transaction.final_decision === 'Flagged');
      } else if (statusFilter === 'normal') {
        filtered = filtered.filter(transaction => transaction.final_decision === 'Normal' || !transaction.final_decision);
      }
    }

    setFilteredTransactions(filtered);
  };

  const handleTransactionCreated = (result) => {
    setTransactions(prev => [result.transaction, ...prev]);
    setShowForm(false);
    toast.success('Transaction created successfully!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-600">
            Manage and monitor all transactions
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          {showForm ? 'Cancel' : 'New Transaction'}
        </button>
      </div>

      {/* Transaction Form */}
      {showForm && (
        <div className="animate-slide-up">
          <TransactionForm onTransactionCreated={handleTransactionCreated} />
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 input-field"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="sm:w-48">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 input-field"
              >
                <option value="all">All Status</option>
                <option value="normal">Normal</option>
                <option value="suspicious">Suspicious</option>
                <option value="flagged">Flagged</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
      </div>

      {/* Transactions Table */}
      <TransactionTable 
        transactions={filteredTransactions}
        onViewTransaction={(transaction) => {
          // TODO: Implement transaction detail modal
          console.log('View transaction:', transaction);
        }}
      />
    </div>
  );
};

export default Transactions;