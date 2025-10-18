import React from 'react';
import { Bar } from 'react-chartjs-2';

const CountryAnalyticsChart = ({ countryData }) => {
  if (!countryData || countryData.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Countries vs Flagged Transactions</h3>
        <div className="text-center py-8 text-gray-500">No data available</div>
      </div>
    );
  }

  const chartData = {
    labels: countryData.map(item => item._id || 'Unknown'),
    datasets: [
      {
        label: 'Suspicious Transactions',
        data: countryData.map(item => item.suspicious_count || 0),
        backgroundColor: 'rgba(245, 158, 11, 0.6)',
        borderColor: 'rgba(245, 158, 11, 1)',
        borderWidth: 1,
      },
      {
        label: 'Flagged Transactions',
        data: countryData.map(item => item.flagged_count - (item.suspicious_count || 0)),
        backgroundColor: 'rgba(239, 68, 68, 0.6)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
      }
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="card">
      <div className="flex flex-col items-center justify-center text-center">
  <h3 className="text-lg font-semibold text-gray-900 mb-5">
    Country wise Flagged vs Suspicious Transactions
  </h3>
  <div className="h-96 w-full flex items-center justify-center">
    <div className="w-2/3 h-full">
      <Bar data={chartData} options={options} />
    </div>
  </div>
</div>

      
      {/* Country Stats Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Country</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total Flagged</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Volume (USD)</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {countryData.slice(0, 5).map((country, index) => (
              <tr key={index}>
                <td className="px-4 py-2 text-sm font-medium text-gray-900">{country._id}</td>
                <td className="px-4 py-2 text-sm text-gray-500">{country.flagged_count}</td>
                <td className="px-4 py-2 text-sm text-gray-500">${country.total_volume?.toLocaleString() || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CountryAnalyticsChart;