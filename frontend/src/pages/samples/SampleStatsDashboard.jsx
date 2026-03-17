import React, { useState, useEffect, useContext } from 'react';
import { Bar } from 'react-chartjs-2';
import { UserContext } from "../../contexts/UserContext";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const statusColors = {
  authorized: 'bg-green-100 text-green-800',
  approved: 'bg-blue-100 text-blue-800',
  processing: 'bg-yellow-100 text-yellow-800',
  awaitingAuth: 'bg-purple-100 text-purple-800',
  rejected: 'bg-red-100 text-red-800',
  scheduled: 'bg-indigo-100 text-indigo-800'
};

const SampleStatsDashboard = () => {
  const { user } = useContext(UserContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState([
    new Date(new Date().setDate(new Date().getDate() - 7)),
    new Date()
  ]);
  const [startDate, endDate] = dateRange;

  const fetchStats = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      });

      const response = await fetch(`/api/samples/stats?${params}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch stats');
      
      const data = await response.json();
      setStats(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [startDate, endDate, user.token]);

  // Chart data
  const chartData = {
    labels: stats?.dailyStats.map(day => day._id) || [],
    datasets: [
      {
        label: 'Authorized',
        data: stats?.dailyStats.map(day => day.authorized) || [],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      },
      {
        label: 'Approved',
        data: stats?.dailyStats.map(day => day.approved) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      },
      // Add other statuses similarly
    ]
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Sample Statistics Dashboard</h1>
        <div className="flex items-center space-x-2">
          <DatePicker
            selectsRange={true}
            startDate={startDate}
            endDate={endDate}
            onChange={(update) => setDateRange(update)}
            dateFormat="yyyy-MM-dd"
            className="border rounded p-2"
          />
          <button 
            onClick={fetchStats}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats?.counts && Object.entries(stats.counts).map(([key, value]) => (
          <div key={key} className={`p-4 rounded-lg shadow ${statusColors[key]}`}>
            <h3 className="text-lg font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</h3>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white p-4 rounded-lg shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">Daily Sample Statistics</h2>
        <div className="h-96">
          <Bar 
            data={chartData} 
            options={{ 
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: { beginAtZero: true }
              }
            }} 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Detailed Statistics</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Samples</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Authorized</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Approved</th>
                {/* Add other status headers */}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats?.dailyStats.map((day) => (
                <tr key={day._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{day._id}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{day.total}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{day.authorized}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{day.approved}</td>
                  {/* Add other status data */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SampleStatsDashboard;