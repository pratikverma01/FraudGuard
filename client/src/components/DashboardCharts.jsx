import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const DashboardCharts = ({ dashboardData }) => {
  if (!dashboardData) {
    return <div>Loading charts...</div>;
  }

  // Transaction Status Distribution Pie Chart
  const statusData = {
    labels: ['Normal', 'Suspicious', 'Flagged'],
    datasets: [
      {
        data: [
          dashboardData.summary.total_transactions - dashboardData.summary.suspicious_transactions - dashboardData.summary.flagged_transactions,
          dashboardData.summary.suspicious_transactions,
          dashboardData.summary.flagged_transactions
        ],
        backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
        borderColor: ['#16a34a', '#d97706', '#dc2626'],
        borderWidth: 1,
      },
    ],
  };

  // Top High-Risk Countries Bar Chart
  const countryData = {
    labels: dashboardData.country_stats?.slice(0, 10).map(stat => stat._id) || [],
    datasets: [
      {
        label: 'Transaction Count',
        data: dashboardData.country_stats?.slice(0, 10).map(stat => stat.count) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
    ],
  };

  // Transaction Trends Over Time Line Chart
  const trendData = {
    labels: dashboardData.daily_trends?.map(trend => trend._id) || [],
    datasets: [
      {
        label: 'Total Transactions',
        data: dashboardData.daily_trends?.map(trend => trend.total) || [],
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.1,
      },
      {
        label: 'Suspicious Transactions',
        data: dashboardData.daily_trends?.map(trend => trend.suspicious) || [],
        borderColor: 'rgba(245, 158, 11, 1)',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        tension: 0.1,
      },
      {
        label: 'Flagged Transactions',
        data: dashboardData.daily_trends?.map(trend => trend.flagged) || [],
        borderColor: 'rgba(239, 68, 68, 1)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  {/* Transaction Status Distribution Pie Chart */}
  <div className="card flex flex-col items-center justify-center text-center">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      Transaction Status Distribution
    </h3>
    <div className="h-64 flex items-center justify-center">
      <Pie data={statusData} options={pieOptions} />
    </div>
  </div>

  {/* Top Countries Bar Chart */}
  <div className="card flex flex-col items-center justify-center text-center">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      Top Beneficiary Countries
    </h3>
    <div className="h-64 flex items-center justify-center">
      <Bar data={countryData} options={chartOptions} />
    </div>
  </div>
</div>

  );
};

export default DashboardCharts;