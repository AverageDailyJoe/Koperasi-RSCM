import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const StatistikChart = ({ data }) => {
  if (!data) return <div>Memuat chart...</div>;

  const chartData = [
    { name: 'Dijadwalkan', value: data.scheduled },
    { name: 'Di-approve', value: data.approved },
    { name: 'Di-reject', value: data.rejected },
    { name: 'Hasil Diisi', value: data.filled },
    { name: 'Menunggu Otorisasi', value: data.awaitingAuthorization },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-xl font-bold mb-4">Statistik Sampel (Per Tanggal)</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="value" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatistikChart;
