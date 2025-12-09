import React, { useRef, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { ActiveProfile } from '../types/serial';
import type { TemperatureDataPoint } from '../hooks/useTemperatureChart';
import { convertProfileToChartData } from '../utils/profileUtils';
import { analyzePID, type AnalysisResult } from '../utils/pidAnalysis';
import { AnalysisModal } from './AnalysisModal';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface TemperatureChartProps {
  data: TemperatureDataPoint[];
  activeProfile?: ActiveProfile | null;
  status?: string;
}

export const TemperatureChart: React.FC<TemperatureChartProps> = ({ data, activeProfile, status }) => {
  const chartRef = useRef<ChartJS<'line'>>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const handleAnalyze = () => {
    try {
      setAnalysisError(null);
      const result = analyzePID(data);
      setAnalysisResult(result);
      setShowAnalysis(true);
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : 'Analysis failed');
      setTimeout(() => setAnalysisError(null), 3000);
    }
  };

  const downloadCSV = () => {
    if (data.length === 0) return;

    const csvContent = [
      'time_ms,status,target_temp,current_temp,heater_power,step,profile,door_closed,fan,timestamp,pid_kp,pid_ki,pid_kd,pid_p_term,pid_i_term,pid_d_term',
      ...data.map(point =>
        `${point.processTime},${point.status},${point.targetTemp},${point.currentTemp},${point.heaterPower},${point.step},${point.profile},${point.doorClosed},${point.fan},${point.timestamp},${point.pidKp},${point.pidKi},${point.pidKd},${point.pidPTerm},${point.pidITerm},${point.pidDTerm}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `temperature_data_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isPIDTuneMode = status?.toLowerCase() === 'pid_tune';

  // Calculate dynamic x-axis range for PID Tune mode
  let xMin = 0;
  let xMax = 500;

  if (isPIDTuneMode && data.length > 0) {
    const latestTime = data[data.length - 1].processTime / 1000;
    const oldestTime = data[0].processTime / 1000;
    const timeRange = latestTime - oldestTime;

    if (timeRange > 0) {
      xMin = oldestTime;
      xMax = latestTime;
    }
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#d6deeb'
        }
      },
      title: {
        display: false
      },
    },
    scales: {
      x: {
        type: 'linear' as const,
        title: {
          display: true,
          text: 'Time (seconds)',
          color: '#5fb3d4'
        },
        min: xMin,
        max: xMax,
        grid: {
          color: '#0d3a58'
        },
        ticks: {
          stepSize: 50,
          color: '#d6deeb',
          callback: function (tickValue: string | number) {
            return `${tickValue}s`;
          },
        },
      },
      y: {
        title: {
          display: true,
          text: 'Temperature (°C)',
          color: '#5fb3d4'
        },
        beginAtZero: false,
        min: 15,
        max: 300,
        grid: {
          color: '#0d3a58'
        },
        ticks: {
          stepSize: 10,
          maxTicksLimit: 110
          ,
          color: '#d6deeb',
          callback: function (tickValue: string | number) {
            const value = Number(tickValue);
            // Only show ticks that are multiples of 10, starting from 20
            if (value >= 20 && value <= 300 && value % 10 === 0) {
              return `${value}°C`;
            }
            return '';
          },
        },
      },
    },
    elements: {
      point: {
        radius: 0, // Remove points from the lines
        hoverRadius: 0,
      },
    },
    animation: {
      duration: 0, // Disable animation for real-time updates
    },
  };

  const datasets = [
    {
      label: 'Current Temperature',
      data: data.map(point => ({ x: point.processTime / 1000, y: point.currentTemp })),
      borderColor: '#ff628c',
      backgroundColor: 'rgba(255, 98, 140, 0.1)',
      borderWidth: 2,
      fill: false,
      tension: 0.1,
    },
  ];

  // In PID Tune mode, show target temperature in green
  if (isPIDTuneMode) {
    datasets.push({
      label: 'Set Temperature',
      data: data.map(point => ({ x: point.processTime / 1000, y: point.targetTemp })),
      borderColor: '#22c55e',
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      borderWidth: 2,
      fill: false,
      tension: 0.1,
    });
  }

  // Add profile curve if available (only in non-PID-Tune mode)
  if (activeProfile && !isPIDTuneMode) {
    const profileData = convertProfileToChartData(activeProfile);
    datasets.push({
      label: `Profile: ${activeProfile.name}`,
      data: profileData,
      borderColor: '#a5ff90',
      backgroundColor: 'rgba(165, 255, 144, 0.1)',
      borderWidth: 3,
      fill: false,
      tension: 0.1,
    });
  }

  const chartData = {
    datasets,
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h3 style={{ margin: 0, color: '#9effff' }}>Temperature Profile</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleAnalyze}
            disabled={data.length === 0}
            style={{
              padding: '8px 16px',
              backgroundColor: data.length > 0 ? '#a5ff90' : '#444',
              color: data.length > 0 ? '#011627' : '#666',
              border: 'none',
              borderRadius: '4px',
              cursor: data.length > 0 ? 'pointer' : 'not-allowed',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Analyze
          </button>
          <button
            onClick={downloadCSV}
            disabled={data.length === 0}
            style={{
              padding: '8px 16px',
              backgroundColor: data.length > 0 ? '#5fb3d4' : '#444',
              color: data.length > 0 ? '#011627' : '#666',
              border: 'none',
              borderRadius: '4px',
              cursor: data.length > 0 ? 'pointer' : 'not-allowed',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Download CSV
          </button>
        </div>
      </div>
      {analysisError && (
        <div style={{
          padding: '8px',
          marginBottom: '10px',
          backgroundColor: '#2a1517',
          border: '1px solid #ff628c',
          borderRadius: '4px',
          color: '#ff628c',
          fontSize: '14px'
        }}>
          {analysisError}
        </div>
      )}
      <div style={{ height: '400px', width: '100%' }}>
        <Line ref={chartRef} options={options} data={chartData} />
      </div>
      <AnalysisModal
        isOpen={showAnalysis}
        onClose={() => setShowAnalysis(false)}
        analysis={analysisResult}
      />
    </div>
  );
};