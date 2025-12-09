import { useEffect, useState, useCallback } from 'react';
import { serialService } from '../services/serialService';

export interface SerialLogEntry {
  timestamp: number;
  message: string;
}

const MAX_LOGS = 1000; // Keep last 1000 log entries

export const useSerialLogs = (isConnected: boolean) => {
  const [logs, setLogs] = useState<SerialLogEntry[]>([]);

  const handleRawLog = useCallback((message: string) => {
    const logEntry: SerialLogEntry = {
      timestamp: Date.now(),
      message,
    };

    setLogs((prevLogs) => {
      const newLogs = [...prevLogs, logEntry];
      // Keep only the last MAX_LOGS entries
      if (newLogs.length > MAX_LOGS) {
        return newLogs.slice(-MAX_LOGS);
      }
      return newLogs;
    });
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  useEffect(() => {
    if (isConnected) {
      serialService.setRawLogCallback(handleRawLog);
    } else {
      serialService.setRawLogCallback(() => {});
    }

    return () => {
      serialService.setRawLogCallback(() => {});
    };
  }, [isConnected, handleRawLog]);

  return { logs, clearLogs };
};
