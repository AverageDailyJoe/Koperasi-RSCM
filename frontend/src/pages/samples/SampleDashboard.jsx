import React, { useState, useEffect, useContext } from "react";
import { getDashboardStats, getSampleStatsByDate } from '../../controllers/samplesController.js';
import { Card, CardContent } from '../../components/Card.jsx';
import { UserContext } from '../../contexts/UserContext.jsx';
import StatistikChart from '../../components/StatistikChart.jsx';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

const SampleDashboard = () => {
  const { user } = useContext(UserContext);
  const [stats, setStats] = useState(null);
  const [filteredStats, setFilteredStats] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [error, setError] = useState('');

  // Statistik total untuk card
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Gagal mengambil statistik:', error);
        setError('Gagal mengambil data dashboard');
      }
    };
    fetchStats();
  }, []);

  // Statistik per tanggal (untuk chart)
  useEffect(() => {
    const fetchFilteredStats = async () => {
      try {
        const data = await getSampleStatsByDate(selectedDate);
        setFilteredStats(data);
      } catch (error) {
        console.error('Gagal mengambil statistik per tanggal:', error);
        setFilteredStats(null);
      }
    };
    fetchFilteredStats();
  }, [selectedDate]);

  if (error) return <div className="text-red-500">{error}</div>;
  if (!stats) return <div>Loading...</div>;

  return (
    <div className="p-4">
      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent>
            <h3 className="text-lg font-bold">Sampel Dijadwalkan Hari Ini</h3>
            <p className="text-2xl">{stats.scheduledToday || "0"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="text-lg font-bold">Sampel Disetujui</h3>
            <p className="text-2xl">{stats.approved}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="text-lg font-bold">Sampel Ditolak</h3>
            <p className="text-2xl">{stats.rejected}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="text-lg font-bold">Hasil Sudah Diisi</h3>
            <p className="text-2xl">{stats.withResults || "0"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="text-lg font-bold">Menunggu Otorisasi</h3>
            <p className="text-2xl">{stats.awaitingAuthorization}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter dan Chart */}
      <div className="mt-8">
        <div className="mb-4">
          <label className="mr-2 font-medium">Filter berdasarkan tanggal:</label>
          <DatePicker
            selected={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            dateFormat="dd/MM/yyyy"
            className="border p-2 rounded"
          />
        </div>
        <StatistikChart data={filteredStats} />
      </div>
    </div>
  );
};

export default SampleDashboard;
