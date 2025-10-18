import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/apiService';
import { useSocket } from '../hooks/useSocket';
import TransactionForm from '../components/TransactionForm';
import TransactionTable from '../components/TransactionTable';
import toast from 'react-hot-toast';
import { CreditCard, TrendingUp, AlertTriangle, DollarSign, Flag } from 'lucide-react';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { socket } = useSocket();

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('newTransaction', (data) => {
        setTransactions(prev => [data.transaction, ...prev]);
        if (data.riskResult.is_suspicious) {
          toast.success('New suspicious transaction detected!', {
            icon: '⚠️',
          });
        }
      });

      return () => {
        socket.off('newTransaction');
      };
    }
  }, [socket]);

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

  const handleTransactionCreated = (result) => {
    setTransactions(prev => [result.transaction, ...prev]);
    setShowForm(false);
  };

  const userTransactions = isAdmin ? transactions : transactions.filter(t => t.user_id._id === user.id);
  const suspiciousCount = userTransactions.filter(t => t.final_decision === 'Suspicious').length;
  const flaggedCount = userTransactions.filter(t => t.final_decision === 'Flagged').length;
  const totalVolume = userTransactions.reduce((sum, t) => sum + t.amount_usd, 0);

  const stats = [
    {
      name: 'Total Transactions',
      value: userTransactions.length,
      icon: CreditCard,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      name: 'Suspicious Transactions',
      value: suspiciousCount,
      icon: AlertTriangle,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50'
    },
    {
      name: 'Flagged Transactions',
      value: flaggedCount,
      icon: Flag,
      color: 'text-red-600',
      bg: 'bg-red-50'
    },
    {
      name: 'Total Volume (USD)',
      value: `$${totalVolume.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      name: 'Risk Rate',
      value: userTransactions.length > 0 ? `${(((suspiciousCount + flaggedCount) / userTransactions.length) * 100).toFixed(1)}%` : '0%',
      icon: TrendingUp,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    }
  ];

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
          <h1 className="text-2xl font-bold text-gray-900">
            {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
          </h1>
          <p className="text-gray-600">
            Welcome back, {user?.username}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          {showForm ? 'Hide Form' : 'New Transaction'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Transaction Form */}
      {showForm && (
        <div className="animate-slide-up">
          <TransactionForm onTransactionCreated={handleTransactionCreated} />
        </div>
      )}

      {/* Recent Transactions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">
          {isAdmin ? 'All Transactions' : 'My Transactions'}
        </h2>
        <TransactionTable 
          transactions={userTransactions.slice(0, 10)} 
          onViewTransaction={(transaction) => {
            // TODO: Implement transaction detail modal
            console.log('View transaction:', transaction);
          }}
        />
      </div>
    </div>
  );
};

export default Dashboard;