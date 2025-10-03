import React, { useState } from 'react';
import type { SerialOptions, ReflowData } from '../types/serial';
import { PIDEditorModal } from './PIDEditorModal';

interface ControlPanelProps {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  data: ReflowData | null;
  onConnect: (options: SerialOptions) => void;
  onDisconnect: () => void;
  onSendCommand: (command: string) => Promise<void>;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isConnected,
  isConnecting,
  error,
  data,
  onConnect,
  onDisconnect,
  onSendCommand
}) => {
  const [isBusy, setIsBusy] = useState(false);
  const [baudRate, setBaudRate] = useState(115200);
  const [showPIDEditor, setShowPIDEditor] = useState(false);

  const handleSendPID = async (kp: number, ki: number, kd: number) => {
    const command = `PID ${kp.toFixed(1)} ${ki.toFixed(2)} ${kd.toFixed(1)}`;
    await onSendCommand(command);
  };

  const getControllerStatus = () => {
    return data?.status?.toLowerCase() || 'idle';
  };

  const shouldShowStartButton = () => {
    const status = getControllerStatus();
    return status === 'idle';
  };

  const shouldShowStopButton = () => {
    const status = getControllerStatus();
    return status === 'running';
  };

  const shouldShowResetButton = () => {
    const status = getControllerStatus();
    return status === 'error' || status === 'finished';
  };

  const handleCommand = async (command: string) => {
    if (!isConnected || isBusy) return;

    try {
      setIsBusy(true);
      await onSendCommand(command);
    } catch (error) {
      console.error('Command failed:', error);
    } finally {
      setIsBusy(false);
    }
  };

  const handleConnect = () => {
    const options: SerialOptions = {
      baudRate,
      dataBits: 8,
      stopBits: 1,
      parity: 'none',
    };
    onConnect(options);
  };

  const buttonStyle = {
    padding: '0.75rem 1.5rem',
    margin: '0.25rem',
    border: 'none',
    borderRadius: '4px',
    cursor: isConnected && !isBusy ? 'pointer' : 'not-allowed',
    fontSize: '1rem',
    minWidth: '120px'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: isConnected && !isBusy ? '#a5ff90' : '#5a6c74',
    color: isConnected && !isBusy ? '#122738' : '#d6deeb'
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: isConnected && !isBusy ? '#5fb3d4' : '#5a6c74',
    color: isConnected && !isBusy ? '#122738' : '#d6deeb'
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    backgroundColor: isConnected && !isBusy ? '#ff628c' : '#5a6c74',
    color: isConnected && !isBusy ? '#122738' : '#d6deeb'
  };

  return (
    <div style={{
      padding: '1rem',
      border: '1px solid #0d3a58',
      borderRadius: '8px',
      margin: '1rem',
      backgroundColor: '#122738',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
    }}>
      <h3 style={{ color: '#9effff', margin: '0 0 1rem 0' }}>Reflow Control</h3>

      {/* Connection Section */}
      <div style={{ marginBottom: '2rem' }}>
        <h4 style={{ color: '#5fb3d4', margin: '0 0 1rem 0' }}>Serial Connection</h4>

        {!isConnected && (
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d6deeb' }}>
              Baud Rate:
              <select
                value={baudRate}
                onChange={(e) => setBaudRate(Number(e.target.value))}
                style={{
                  marginLeft: '0.5rem',
                  padding: '0.25rem',
                  backgroundColor: '#0d3a58',
                  color: '#d6deeb',
                  border: '1px solid #0d3a58',
                  borderRadius: '4px'
                }}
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

        <div style={{ marginBottom: '1rem' }}>
          {isConnected ? (
            <button
              onClick={onDisconnect}
              style={{
                ...buttonStyle,
                backgroundColor: '#ff628c',
                color: '#122738'
              }}
            >
              Disconnect
            </button>
          ) : (
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              style={{
                ...buttonStyle,
                backgroundColor: isConnecting ? '#5a6c74' : '#5fb3d4',
                color: isConnecting ? '#d6deeb' : '#122738',
                cursor: isConnecting ? 'not-allowed' : 'pointer'
              }}
            >
              {isConnecting ? 'Connecting...' : 'Connect'}
            </button>
          )}
        </div>

        {error && (
          <div style={{
            marginBottom: '1rem',
            padding: '0.5rem',
            backgroundColor: '#2a1517',
            border: '1px solid #ff628c',
            borderRadius: '4px',
            color: '#ff628c'
          }}>
            Error: {error}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h4 style={{ color: '#5fb3d4', margin: '0 0 1rem 0' }}>Process Control</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {shouldShowStartButton() && (
            <button
              style={{ ...primaryButtonStyle, width: '100%' }}
              onClick={() => handleCommand('START')}
              disabled={!isConnected || isBusy}
            >
              Start
            </button>
          )}
          {shouldShowStopButton() && (
            <button
              style={{ ...dangerButtonStyle, width: '100%' }}
              onClick={() => handleCommand('STOP')}
              disabled={!isConnected || isBusy}
            >
              Stop
            </button>
          )}
          {shouldShowResetButton() && (
            <button
              style={{ ...secondaryButtonStyle, width: '100%' }}
              onClick={() => handleCommand('RESET')}
              disabled={!isConnected || isBusy}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* PID Values Section */}
      {isConnected && data && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ color: '#5fb3d4', margin: 0 }}>PID Values</h4>
            <button
              onClick={() => setShowPIDEditor(true)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#5fb3d4',
                color: '#122738',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600',
              }}
            >
              Edit
            </button>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.5rem',
            fontSize: '0.9rem'
          }}>
            <div style={{
              padding: '0.75rem',
              backgroundColor: '#0d3a58',
              borderRadius: '4px',
              textAlign: 'center'
            }}>
              <div style={{ color: '#5fb3d4', marginBottom: '0.25rem', fontSize: '0.85rem' }}>Kp</div>
              <div style={{ color: '#d6deeb', fontWeight: 'bold', fontSize: '1.2rem' }}>{data.pid_kp.toFixed(1)}</div>
            </div>
            <div style={{
              padding: '0.75rem',
              backgroundColor: '#0d3a58',
              borderRadius: '4px',
              textAlign: 'center'
            }}>
              <div style={{ color: '#5fb3d4', marginBottom: '0.25rem', fontSize: '0.85rem' }}>Ki</div>
              <div style={{ color: '#d6deeb', fontWeight: 'bold', fontSize: '1.2rem' }}>{data.pid_ki.toFixed(2)}</div>
            </div>
            <div style={{
              padding: '0.75rem',
              backgroundColor: '#0d3a58',
              borderRadius: '4px',
              textAlign: 'center'
            }}>
              <div style={{ color: '#5fb3d4', marginBottom: '0.25rem', fontSize: '0.85rem' }}>Kd</div>
              <div style={{ color: '#d6deeb', fontWeight: 'bold', fontSize: '1.2rem' }}>{data.pid_kd.toFixed(1)}</div>
            </div>
          </div>
        </div>
      )}

      <PIDEditorModal
        isOpen={showPIDEditor}
        onClose={() => setShowPIDEditor(false)}
        currentKp={data?.pid_kp || 0}
        currentKi={data?.pid_ki || 0}
        currentKd={data?.pid_kd || 0}
        onSend={handleSendPID}
      />
    </div>
  );
};