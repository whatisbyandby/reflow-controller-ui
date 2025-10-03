import { useState, useCallback, useEffect } from 'react';
import { serialService } from '../services/serialService';
import type { SerialConnection, SerialOptions, ReflowData, ActiveProfile } from '../types/serial';

export const useSerial = () => {
  const [connection, setConnection] = useState<SerialConnection>({
    port: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  const [latestData, setLatestData] = useState<ReflowData | null>(null);
  const [profiles, setProfiles] = useState<string[]>([]);
  const [activeProfile, setActiveProfile] = useState<ActiveProfile | null>(null);

  const connect = useCallback(async (options: SerialOptions) => {
    setConnection(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      const port = await serialService.requestPort();
      await serialService.connect(port, options);

      serialService.setDataCallback((data: ReflowData) => {
        setLatestData(data);
      });

      serialService.setProfilesCallback((profileList: string[]) => {
        setProfiles(profileList);
      });

      serialService.setActiveProfileCallback((profile: ActiveProfile) => {
        setActiveProfile(profile);
      });

      setConnection({
        port,
        isConnected: true,
        isConnecting: false,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setConnection({
        port: null,
        isConnected: false,
        isConnecting: false,
        error: errorMessage,
      });
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      await serialService.disconnect();
      setConnection({
        port: null,
        isConnected: false,
        isConnecting: false,
        error: null,
      });
      setLatestData(null);
      setProfiles([]);
      setActiveProfile(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setConnection(prev => ({ ...prev, error: errorMessage }));
    }
  }, []);

  const sendCommand = useCallback(async (command: string) => {
    if (!connection.isConnected) {
      throw new Error('Not connected to serial port');
    }

    try {
      await serialService.sendCommand(command);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setConnection(prev => ({ ...prev, error: errorMessage }));
      throw error;
    }
  }, [connection.isConnected]);

  useEffect(() => {
    return () => {
      if (connection.isConnected) {
        serialService.disconnect();
      }
    };
  }, []);

  return {
    connection,
    latestData,
    profiles,
    activeProfile,
    connect,
    disconnect,
    sendCommand,
  };
};