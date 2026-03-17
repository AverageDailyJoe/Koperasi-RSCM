import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import moment from 'moment';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const TIME_PERIODS = {
  DAY: 'Hari',
  MONTH: 'Bulan',
  YEAR: 'Tahun'
};

const UserSamplesChart = ({ samples }) => {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });
  const [timePeriod, setTimePeriod] = useState(TIME_PERIODS.MONTH);
  const [showTodayOnly, setShowTodayOnly] = useState(false);

  useEffect(() => {
    const processedData = processChartData(samples, timePeriod, showTodayOnly);
    setChartData(processedData);
  }, [samples, timePeriod, showTodayOnly]);

  const processChartData = (samplesToProcess, period, showToday) => {
    let workingSamples = samplesToProcess;

    if (showToday) {
      workingSamples = samplesToProcess.filter(sample =>
        sample.scheduledAt && moment(sample.scheduledAt).isValid() &&
        moment(sample.scheduledAt).isSame(moment(), 'day')
      );
    } else if (period === TIME_PERIODS.DAY) {
      const fiveDaysAgo = moment().subtract(5, 'days').startOf('day'); // Changed to 5 days for a tighter view
      workingSamples = workingSamples.filter(sample =>
        sample.scheduledAt && moment(sample.scheduledAt).isValid() &&
        moment(sample.scheduledAt).isAfter(fiveDaysAgo)
      );
    }

    // New counts for the specified parameters
    const nilaiBelumDiisiCounts = {};
    const nilaiSudahDiisiCounts = {};
    const menungguOtorisasiCounts = {};

    workingSamples.forEach(sample => {
      const dateForGrouping = moment(sample.scheduledAt);

      if (!dateForGrouping.isValid()) {
        console.warn(`Invalid date format for sample scheduledAt: ${sample.scheduledAt} (MRN: ${sample.mrn || 'N/A'})`);
        return;
      }

      let periodKey;
      switch (period) {
        case TIME_PERIODS.DAY:
          periodKey = dateForGrouping.format('YYYY-MM-DD'); // Consistent format for sorting
          break;
        case TIME_PERIODS.MONTH:
          periodKey = dateForGrouping.format('YYYY-MM');
          break;
        case TIME_PERIODS.YEAR:
          periodKey = dateForGrouping.format('YYYY');
          break;
        default:
          periodKey = dateForGrouping.format('YYYY-MM'); // Default to month
      }

      // Logic for "Nilai Belum Diisi"
      if (sample.hasilPemeriksaan === null || sample.hasilPemeriksaan === undefined || sample.hasilPemeriksaan === '') {
        nilaiBelumDiisiCounts[periodKey] = (nilaiBelumDiisiCounts[periodKey] || 0) + 1;
      }

      // Logic for "Nilai Sudah Diisi"
      if (sample.hasilPemeriksaan !== null && sample.hasilPemeriksaan !== undefined && sample.hasilPemeriksaan !== '') {
        nilaiSudahDiisiCounts[periodKey] = (nilaiSudahDiisiCounts[periodKey] || 0) + 1;
      }

      // Logic for "Menunggu Otorisasi"
      {/*if (sample.authorizedBy === null || sample.authorizedBy === undefined || sample.authorizedBy === '') {
        menungguOtorisasiCounts[periodKey] = (menungguOtorisasiCounts[periodKey] || 0) + 1;
      }*/}
    });

    // Get all unique period keys and sort them chronologically
    const allPeriodKeys = Array.from(new Set([
      ...Object.keys(nilaiBelumDiisiCounts),
      ...Object.keys(nilaiSudahDiisiCounts),
      ...Object.keys(menungguOtorisasiCounts)
    ])).sort((a, b) => moment(a).valueOf() - moment(b).valueOf());

    // Format labels for the chart's x-axis
    const formatLabel = (periodKey) => {
      switch (period) {
        case TIME_PERIODS.DAY:
          return moment(periodKey).format('D MMM'); // e.g., "26 Jul"
        case TIME_PERIODS.MONTH:
          return moment(periodKey).format('MMM YYYY'); // e.g., "Jul 2025"
        case TIME_PERIODS.YEAR:
          return periodKey; // e.g., "2025"
        default:
          return moment(periodKey).format('MMM YYYY');
      }
    };

    // Prepare datasets for the new parameters
    const datasets = [
      {
        label: 'Nilai Belum Diisi',
        data: allPeriodKeys.map(key => nilaiBelumDiisiCounts[key] || 0),
        backgroundColor: 'rgba(239, 68, 68, 0.7)', // Red
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
      },
      {
        label: 'Nilai Sudah Diisi',
        data: allPeriodKeys.map(key => nilaiSudahDiisiCounts[key] || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.7)', // Blue
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
      {
        label: 'Menunggu Otorisasi',
        data: allPeriodKeys.map(key => menungguOtorisasiCounts[key] || 0),
        backgroundColor: 'rgba(34, 197, 94, 0.7)', // Green
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
      },
    ];

    if (allPeriodKeys.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{
          label: 'No Data',
          data: [0],
          backgroundColor: 'rgba(200, 200, 200, 0.5)'
        }]
      };
    }

    return {
      labels: allPeriodKeys.map(formatLabel),
      datasets: datasets
    };
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: showTodayOnly
          ? 'Perbandingan Sampel Hari Ini'
          : `Perbandingan Sampel per ${timePeriod}`,
        font: {
          size: 16
        }
      },
      tooltip: {
        callbacks: {
          title: (context) => context[0].label,
          label: (context) => {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            label += context.raw;
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0
        },
        title: {
          display: true,
          text: 'Jumlah Sampel'
        }
      },
      x: {
        title: {
          display: true,
          text: showTodayOnly ? 'Hari Ini' : `${timePeriod}`
        }
      }
    }
  };

  // The loading/error state is handled by the parent component (SampleDashboard)
  // Only display 'No Data' specific to the chart's filtered view
  const hasData = chartData.labels.length > 0 && chartData.datasets.some(dataset => dataset.data.some(d => d > 0));

  return (
    <div className="w-full max-w-4xl p-4 mx-auto bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-gray-800">Statistik Volume Sample</h3>
        <div className="flex space-x-2">
          <button
            onClick={() => { setTimePeriod(TIME_PERIODS.DAY); setShowTodayOnly(false); }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                        ${timePeriod === TIME_PERIODS.DAY && !showTodayOnly ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            Harian
          </button>
          <button
            onClick={() => { setTimePeriod(TIME_PERIODS.MONTH); setShowTodayOnly(false); }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                        ${timePeriod === TIME_PERIODS.MONTH && !showTodayOnly ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            Bulanan
          </button>
          <button
            onClick={() => { setTimePeriod(TIME_PERIODS.YEAR); setShowTodayOnly(false); }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                        ${timePeriod === TIME_PERIODS.YEAR && !showTodayOnly ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            Tahunan
          </button>
          <button
            onClick={() => setShowTodayOnly(prev => !prev)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                        ${showTodayOnly ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            Hari Ini
          </button>
        </div>
      </div>

      <div className="h-80">
        {hasData ? (
          <Bar
            options={options}
            data={chartData}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Tidak ada data untuk periode ini.
          </div>
        )}
      </div>
    </div>
  );
};

export default UserSamplesChart;