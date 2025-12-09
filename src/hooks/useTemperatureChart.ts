import { useState, useEffect } from 'react';
import type { ReflowData } from '../types/serial';

export interface TemperatureDataPoint {
  processTime: number; // Milliseconds since reflow started (from controller)
  currentTemp: number;
  targetTemp: number;
  status: string;
  heaterPower: number;
  step: string;
  profile: string;
  doorClosed: boolean;
  fan: boolean;
  timestamp: number; // milliseconds
  pidKp: number;
  pidKi: number;
  pidKd: number;
  pidPTerm: number;
  pidITerm: number;
  pidDTerm: number;
}

export const useTemperatureChart = (data: ReflowData | null) => {
  const [chartData, setChartData] = useState<TemperatureDataPoint[]>([]);

  const isRunning = (status: string) => {
    return status.toLowerCase() !== 'idle';
  };

  useEffect(() => {
    if (data && isRunning(data.status)) {
      const newDataPoint: TemperatureDataPoint = {
        processTime: data.timer, // Use controller's timer (milliseconds since start)
        currentTemp: data.current_temperature,
        targetTemp: data.target_temperature,
        status: data.status,
        heaterPower: data.heater_power,
        step: data.current_step,
        profile: data.current_profile,
        doorClosed: data.door_closed,
        fan: data.fan,
        timestamp: data.timestamp || Date.now(),
        pidKp: data.pid_kp,
        pidKi: data.pid_ki,
        pidKd: data.pid_kd,
        pidPTerm: data.pid_p_term,
        pidITerm: data.pid_i_term,
        pidDTerm: data.pid_d_term,
      };

      setChartData(prevData => {
        const isPIDTuneMode = data.status.toLowerCase() === 'pid_tune';

        if (isPIDTuneMode) {
          // In PID Tune mode, keep only the last 500 readings
          const updatedData = [...prevData, newDataPoint];
          return updatedData.slice(-500);
        } else {
          // In normal mode, stop adding new samples if we already have 500 samples
          if (prevData.length >= 500) {
            return prevData;
          }
          return [...prevData, newDataPoint];
        }
      });
    } else if (data?.status.toLowerCase() === 'idle' && chartData.length > 0) {
      // Clear chart data when returning to idle state
      setChartData([]);
    }
  }, [data?.timer, data?.status, data?.current_temperature, data?.target_temperature, data?.pid_p_term, data?.pid_i_term, data?.pid_d_term]);

  return {
    chartData,
    isRunning: data ? isRunning(data.status) : false,
    status: data?.status || 'unknown'
  };
};