import React, { useState } from 'react';
import type { SerialOptions } from '../types/serial';

interface ConnectionPanelProps {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  onConnect: (options: SerialOptions) => void;
  onDisconnect: () => void;
}

export const ConnectionPanel: React.FC<ConnectionPanelProps> = ({
  isConnected,
  isConnecting,
  error,
  onConnect,
  onDisconnect,
}) => {
  const [baudRate, setBaudRate] = useState(115200);

  const handleConnect = () => {
    const options: SerialOptions = {
      baudRate,
      dataBits: 8,
      stopBits: 1,
      parity: 'none',
    };
    onConnect(options);
  };

  return (
    <div style={{
      padding: '1rem',
      border: '1px solid #ccc',
      borderRadius: '4px',
      margin: '1rem',
      backgroundColor: '#fff'
    }}>
      <h3>Serial Connection</h3>

      {!isConnected && (
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            Baud Rate:
            <select
              value={baudRate}
              onChange={(e) => setBaudRate(Number(e.target.value))}
              style={{ marginLeft: '0.5rem', padding: '0.25rem' }}
            >
              <option value={9600}>9600</option>
              <option value={19200}>19200</option>
              <option value={38400}>38400</option>
              <option value={57600}>57600</option>
              <option value={115200}>115200</option>
            </select>
          </label>
        </div>
      )}

      <div>
        {isConnected ? (
          <button
            onClick={onDisconnect}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Disconnect
          </button>
        ) : (
          <button
            onClick={handleConnect}
            disabled={isConnecting}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: isConnecting ? '#6c757d' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isConnecting ? 'not-allowed' : 'pointer'
            }}
          >
            {isConnecting ? 'Connecting...' : 'Connect'}
          </button>
        )}
      </div>

      {error && (
        <div style={{
          marginTop: '1rem',
          padding: '0.5rem',
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          color: '#721c24'
        }}>
          Error: {error}
        </div>
      )}
    </div>
  );
};