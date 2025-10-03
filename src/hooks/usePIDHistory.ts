import { useState, useEffect } from 'react';
import type { ReflowData } from '../types/serial';

interface PIDReading {
  timestamp: number;
  p_term: number;
  i_term: number;
  d_term: number;
}

export const usePIDHistory = (latestData: ReflowData | null, maxReadings = 10) => {
  const [readings, setReadings] = useState<PIDReading[]>([]);

  useEffect(() => {
    if (latestData && latestData.timestamp) {
      const newReading: PIDReading = {
        timestamp: latestData.timestamp,
        p_term: latestData.pid_p_term,
        i_term: latestData.pid_i_term,
        d_term: latestData.pid_d_term
      };

      setReadings(prev => {
        // Add new reading at the beginning
        const updated = [newReading, ...prev];
        // Keep only the last maxReadings
        return updated.slice(0, maxReadings);
      });
    }
  }, [latestData?.timestamp, latestData?.pid_p_term, latestData?.pid_i_term, latestData?.pid_d_term, maxReadings]);

  return readings;
};
