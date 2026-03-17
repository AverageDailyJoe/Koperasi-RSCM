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
  // Removed selectedStatus state as we are now comparing multiple categories directly

  useEffect(() => {
    // Pass relevant data and filters to processChartData
    const processedData = processChartData(samples, timePeriod, showTodayOnly);
    setChartData(processedData);
  }, [samples, timePeriod, showTodayOnly]); // Dependencies for re-processing chart data

  const processChartData = (samplesToProcess, period, showToday) => {
    let workingSamples = samplesToProcess;

    if (showToday) {
      workingSamples = samplesToProcess.filter(sample =>
        sample.createdAt && moment(sample.createdAt).isValid() &&
        moment(sample.createdAt).isSame(moment(), 'day')
      );
    } else if (period === TIME_PERIODS.DAY) {
      const fourteenDaysAgo = moment().subtract(5, 'days').startOf('day');
      workingSamples = workingSamples.filter(sample =>
        sample.tanggalPemeriksaan && moment(sample.tanggalPemeriksaan).isValid() &&
        moment(sample.tanggalPemeriksaan).isAfter(fourteenDaysAgo)
      );
    }

    // Initialize counts for total, approved, and rejected samples
    const totalCounts = {};
    const approvedCounts = {};
    const rejectedCounts = {};

    workingSamples.forEach(sample => {
      // Determine the date to use for grouping (tanggalPemeriksaan for general, createdAt for Today Only)
      const dateForGrouping = showToday ? moment(sample.createdAt) : moment(sample.tanggalPemeriksaan);

      if (!dateForGrouping.isValid()) {
        console.warn(`Invalid date format for sample: ${sample.tanggalPemeriksaan || sample.createdAt} (EXMRN: ${sample.EXMRN || 'N/A'})`);
        return;
      }

      let periodKey;
      switch (period) {
        case TIME_PERIODS.DAY:
          periodKey = dateForGrouping.format('DD-MMM-YYYY');
          break;
        case TIME_PERIODS.MONTH:
          periodKey = dateForGrouping.format('YYYY-MM');
          break;
        case TIME_PERIODS.YEAR:
          periodKey = dateForGrouping.format('YYYY');
          break;
        default:
          periodKey = dateForGrouping.format('MM-YYYY');
      }

      // Increment total count
      totalCounts[periodKey] = (totalCounts[periodKey] || 0) + 1;

      // Increment approved count if approvedBy exists
      if (sample.approvedBy) {
        approvedCounts[periodKey] = (approvedCounts[periodKey] || 0) + 1;
      }

      // Increment rejected count if rejectedBy exists
      if (sample.rejectedBy) {
        rejectedCounts[periodKey] = (rejectedCounts[periodKey] || 0) + 1;
      }
    });

    // Get all unique period keys and sort them chronologically
    const allPeriodKeys = Array.from(new Set([
      ...Object.keys(totalCounts),
      ...Object.keys(approvedCounts),
      ...Object.keys(rejectedCounts)
    ])).sort((a, b) => moment(a).valueOf() - moment(b).valueOf());

    // Format labels for the chart's x-axis
    const formatLabel = (periodKey) => {
      switch (period) {
        case TIME_PERIODS.DAY:
          return moment(periodKey).format('D MMM, YYYY');
        case TIME_PERIODS.MONTH:
          return moment(periodKey).format('MMM YYYY');
        case TIME_PERIODS.YEAR:
          return periodKey;
        default:
          return moment(periodKey).format('MMM YYYY');
      }
    };

    // Prepare datasets
    const datasets = [
      {
        label: 'Didaftarkan',
        data: allPeriodKeys.map(key => totalCounts[key] || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.7)', // Blue
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
      {
        label: 'Diapprove',
        data: allPeriodKeys.map(key => approvedCounts[key] || 0),
        backgroundColor: 'rgba(34, 197, 94, 0.7)', // Green
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
      },
      {
        label: 'Ditolak',
        data: allPeriodKeys.map(key => rejectedCounts[key] || 0),
        backgroundColor: 'rgba(239, 68, 68, 0.7)', // Red
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
      },
    ];

    // Handle case where no data is found after filtering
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
          ? 'Samples Created Today: Total vs. Approved vs. Rejected'
          : `Perbandingan Sample`,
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
          precision: 0 // Ensures integer ticks for sample counts
        },
        title: {
          display: true,
          text: 'Jumlah Sampel'
        }
      },
      x: {
        title: {
          display: true,
          text: showTodayOnly ? 'Hari ini' : `${timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1)}`
        }
      }
    }
  };

  // The loading/error state is handled by the parent component (SampleDashboard)
  // Only display 'No Data' specific to the chart's filtered view
  if (chartData.labels.length === 0 || (chartData.datasets.length > 0 && chartData.datasets[0]?.data.every(d => d === 0))) {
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
                        ${showTodayOnly ? 'bg-purple-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            {showTodayOnly ? 'Hari ini' : 'Hari ini'}
          </button>
          {/* Removed status dropdown, as we are now comparing these categories directly */}
        <div className="w-full max-w-4xl p-4 mx-auto bg-white rounded-lg shadow-md text-center text-gray-500 h-10 flex items-center justify-center">
            Tidak ada data untuk periode ini.
        </div>
        </div>
        </div>
        <div className="h-80">
        <Bar
          
          options={options}
          data={chartData}
        />
      </div>
      </div>
    );
  }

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
                        ${showTodayOnly ? 'bg-purple-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            {showTodayOnly ? 'Hari ini' : 'Hari ini'}
          </button>
          {/* Removed status dropdown, as we are now comparing these categories directly */}
        </div>
      </div>

      <div className="h-80">
        <Bar
          options={options}
          data={chartData}
        />
      </div>
    </div>
  );
};

export default UserSamplesChart;