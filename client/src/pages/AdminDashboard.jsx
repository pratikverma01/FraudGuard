import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import DashboardCharts from '../components/DashboardCharts';
import TransactionTable from '../components/TransactionTable';
import AlertsModal from '../components/AlertsModal';
import DashboardFilters from '../components/DashboardFilters';
import CountryAnalyticsChart from '../components/CountryAnalyticsChart';
import Chatbot from '../components/Chatbot';
import toast from 'react-hot-toast';
import { Shield, AlertTriangle, TrendingUp, DollarSign, Users, Flag, Bell } from 'lucide-react';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [flaggedTransactions, setFlaggedTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [countryAnalytics, setCountryAnalytics] = useState([]);
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    loadDashboardData();
    loadFlaggedTransactions();
    loadCountryAnalytics();
  }, []);

  useEffect(() => {
    if (Object.keys(filters).length > 0) {
      loadFilteredData();
    }
  }, [filters]);

  const loadDashboardData = async () => {
    try {
      const data = await apiService.getDashboardData();
      setDashboardData(data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    }
  };

  const loadFlaggedTransactions = async () => {
    try {
      const data = await apiService.getFlaggedTransactions();
      setFlaggedTransactions(data);
    } catch (error) {
      toast.error('Failed to load flagged transactions');
    } finally {
      setLoading(false);
    }
  };

  const loadCountryAnalytics = async () => {
    try {
      const data = await apiService.getCountryAnalytics();
      setCountryAnalytics(data);
    } catch (error) {
      toast.error('Failed to load country analytics');
    }
  };

  const loadFilteredData = async () => {
    try {
      const data = await apiService.getFilteredTransactions(filters);
      setFilteredTransactions(data);
    } catch (error) {
      toast.error('Failed to load filtered data');
    }
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Transactions',
      value: dashboardData?.summary?.total_transactions || 0,
      icon: Shield,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      name: 'Suspicious Transactions',
      value: dashboardData?.summary?.suspicious_transactions || 0,
      icon: AlertTriangle,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50'
    },
    {
      name: 'Flagged Transactions',
      value: dashboardData?.summary?.flagged_transactions || 0,
      icon: Flag,
      color: 'text-red-600',
      bg: 'bg-red-50'
    },
    {
      name: 'Suspicious Rate',
      value: `${dashboardData?.summary?.suspicious_rate || 0}%`,
      icon: TrendingUp,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50'
    },
    {
      name: 'Flagged Rate',
      value: `${dashboardData?.summary?.flagged_rate || 0}%`,
      icon: Flag,
      color: 'text-red-600',
      bg: 'bg-red-50'
    },
    {
      name: 'Total Volume',
      value: `$${(dashboardData?.summary?.total_volume_usd || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      name: 'Risk Volume',
      value: `$${(dashboardData?.summary?.suspicious_volume_usd || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">
            Comprehensive fraud and AML monitoring overview
          </p>
        </div>
        <button
          onClick={() => setShowAlertsModal(true)}
          className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <Bell className="h-4 w-4 mr-2" />
          Show Alerts ({flaggedTransactions.length})
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      

      {/* Charts */}
      <DashboardCharts dashboardData={dashboardData} />

      {/* Country Analytics */}
      <CountryAnalyticsChart countryData={countryAnalytics} />

      {/* Risk Distribution */}
      {dashboardData?.risk_distribution && (
        <div className="card">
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

      {/* Filters */}
      <DashboardFilters onFiltersChange={handleFiltersChange} />

      {/* Flagged Transactions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            Flagged Transactions ({flaggedTransactions.length})
          </h2>
          <div className="flex items-center text-red-600">
            <Flag className="h-5 w-5 mr-2" />
            <span className="text-sm font-medium">Requires Attention</span>
          </div>
        </div>
        
        {(filteredTransactions.length > 0 ? filteredTransactions : flaggedTransactions).length > 0 ? (
          <TransactionTable 
            transactions={(filteredTransactions.length > 0 ? filteredTransactions : flaggedTransactions).slice(0, 20)}
            onViewTransaction={(transaction) => {
              console.log('View transaction:', transaction);
            }}
          />
        ) : (
          <div className="card text-center py-12">
            <Flag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No transactions match the current filters</p>
          </div>
        )}
      </div>

      {/* Alerts Modal */}
      <AlertsModal 
        isOpen={showAlertsModal}
        onClose={() => setShowAlertsModal(false)}
        flaggedTransactions={flaggedTransactions}
        dashboardData={dashboardData}
      />

      {/* Chatbot */}
      <Chatbot />
    </div>
  );
};

export default AdminDashboard;