import { useState, useEffect } from 'react';
import UserSamplesChart from './UserSamplesChart';
import TodaysSamplesList from './TodaySamplesList';

const TestDashboard = () => {
  const [allSamples, setAllSamples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllSamples = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/samples", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to fetch samples data');
        }

        const data = await res.json();
        const samples = Array.isArray(data.samples) ? data.samples : (Array.isArray(data.userSamples) ? data.userSamples : []);
        setAllSamples(samples);

      } catch (err) {
        setError(err.message);
        console.error('Error fetching all samples:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllSamples();
  }, []); // Fetch all samples once on mount

  if (loading) {
    return (
      <div className="flex items-center justify h-screen text-xl text-gray-700">
        Loading dashboard data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-700 bg-red-100 rounded-lg max-w-2xl mx-auto mt-10">
        Error loading dashboard: {error}
      </div>
    );
  }

  return (
    <div className="p-4 space-y-8 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">Sistem Informasi Penjadwalan TSHN</h1>

      {/* User Samples Chart */}
      <UserSamplesChart samples={allSamples} /> {/* Pass samples as prop */}

      {/* Today's Samples List */}
      <TodaysSamplesList samples={allSamples} /> {/* Pass samples as prop */}
    </div>
  );
};

export default TestDashboard;