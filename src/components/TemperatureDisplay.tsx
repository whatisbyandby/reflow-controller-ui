import React from 'react';
import type { ReflowData } from '../types/serial';

interface TemperatureDisplayProps {
  data: ReflowData | null;
  onSendCommand?: (command: string) => Promise<void>;
}

export const TemperatureDisplay: React.FC<TemperatureDisplayProps> = ({ data, onSendCommand }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'idle': return '#5fb3d4';
      case 'running': return '#a5ff90';
      case 'error': return '#ff628c';
      default: return '#9effff';
    }
  };

  const handleFanToggle = async () => {
    if (!onSendCommand) return;
    const command = data?.fan ? 'FAN OFF' : 'FAN ON';
    await onSendCommand(command);
  };

  return (
    <div>
      <div style={{
        padding: '1rem',
        border: '1px solid #0d3a58',
        borderRadius: '8px',
        margin: '1rem',
        backgroundColor: '#122738',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
      }}>
        <h3 style={{ color: '#9effff', margin: '0 0 1rem 0' }}>Reflow Monitor</h3>

      {/* Main Status and Temperature */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginTop: '1rem'
      }}>
        <div style={{
          padding: '1rem',
          backgroundColor: '#0d3a58',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #193549'
        }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Current Temperature</h4>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff628c' }}>
            {data ? `${data.current_temperature.toFixed(1)}°C` : '--°C'}
          </div>
        </div>

        <div style={{
          padding: '1rem',
          backgroundColor: '#0d3a58',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #193549'
        }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Target Temperature</h4>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#5fb3d4' }}>
            {data ? `${data.target_temperature.toFixed(1)}°C` : '--°C'}
          </div>
        </div>

        <div style={{
          padding: '1rem',
          backgroundColor: '#0d3a58',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #193549'
        }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Status</h4>
          <div style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: data ? getStatusColor(data.status) : '#5fb3d4',
            textTransform: 'capitalize'
          }}>
            {data ? data.status : 'Unknown'}
          </div>
        </div>
      </div>

      {/* Process Information */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1rem',
        marginTop: '1rem'
      }}>
        <div style={{
          padding: '0.75rem',
          backgroundColor: '#193549',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #0d3a58'
        }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Current Step</h5>
          <div style={{ fontSize: '1rem', fontWeight: '600', color: '#d6deeb' }}>
            {data ? data.current_step : 'N/A'}
          </div>
        </div>

        <div style={{
          padding: '0.75rem',
          backgroundColor: '#193549',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #0d3a58'
        }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Profile</h5>
          <div style={{ fontSize: '1rem', fontWeight: '600', color: '#d6deeb' }}>
            {data ? data.current_profile : 'N/A'}
          </div>
        </div>

        <div style={{
          padding: '0.75rem',
          backgroundColor: '#193549',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #0d3a58'
        }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Timer</h5>
          <div style={{ fontSize: '1rem', fontWeight: '600', color: '#d6deeb' }}>
            {data ? `${Math.floor(data.timer / 1000 / 60)}:${(Math.floor(data.timer / 1000) % 60).toString().padStart(2, '0')}` : '--:--'}
          </div>
        </div>

        <div style={{
          padding: '0.75rem',
          backgroundColor: '#193549',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #0d3a58'
        }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Heater Power</h5>
          <div style={{ fontSize: '1rem', fontWeight: '600', color: '#d6deeb' }}>
            {data ? `${data.heater_power}%` : '--%'}
          </div>
        </div>
      </div>

      {/* Error Message Card - Twice as wide */}
      {data?.error_message && data.error_message.trim() !== '' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '1rem',
          marginTop: '1rem'
        }}>
          <div style={{
            padding: '0.75rem',
            backgroundColor: '#2a1517',
            borderRadius: '6px',
            textAlign: 'center',
            border: '1px solid #ff628c',
            gridColumn: '1 / -1'
          }}>
            <h5 style={{ margin: '0 0 0.5rem 0', color: '#ff628c' }}>Error Message</h5>
            <div style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: '#ff628c',
              wordWrap: 'break-word'
            }}>
              {data.error_message}
            </div>
          </div>
        </div>
      )}

      {/* System Status */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        marginTop: '1rem'
      }}>
        <div style={{
          padding: '0.75rem',
          backgroundColor: data?.door_closed ? '#1e3a2e' : '#2a1517',
          borderRadius: '6px',
          textAlign: 'center',
          border: `1px solid ${data?.door_closed ? '#a5ff90' : '#ff628c'}`
        }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Door</h5>
          <div style={{
            fontSize: '1rem',
            fontWeight: '600',
            color: data?.door_closed ? '#a5ff90' : '#ff628c'
          }}>
            {data ? (data.door_closed ? 'Closed' : 'Open') : 'Unknown'}
          </div>
        </div>

        <div
          onClick={handleFanToggle}
          style={{
            padding: '0.75rem',
            backgroundColor: data?.fan ? '#1e3a2e' : '#193549',
            borderRadius: '6px',
            textAlign: 'center',
            border: `1px solid ${data?.fan ? '#a5ff90' : '#0d3a58'}`,
            cursor: onSendCommand ? 'pointer' : 'default',
            transition: 'all 0.2s ease',
            opacity: onSendCommand ? 1 : 0.7
          }}
          onMouseEnter={(e) => {
            if (onSendCommand) {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            if (onSendCommand) {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
        >
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Fan</h5>
          <div style={{
            fontSize: '1rem',
            fontWeight: '600',
            color: data?.fan ? '#a5ff90' : '#5fb3d4'
          }}>
            {data ? (data.fan ? 'On' : 'Off') : 'Unknown'}
          </div>
        </div>

        <div style={{
          padding: '0.75rem',
          backgroundColor: data?.light ? '#3a3520' : '#193549',
          borderRadius: '6px',
          textAlign: 'center',
          border: `1px solid ${data?.light ? '#ffc600' : '#0d3a58'}`
        }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Light</h5>
          <div style={{
            fontSize: '1rem',
            fontWeight: '600',
            color: data?.light ? '#ffc600' : '#5fb3d4'
          }}>
            {data ? (data.light ? 'On' : 'Off') : 'Unknown'}
          </div>
        </div>

        <div style={{
          padding: '0.75rem',
          backgroundColor: '#193549',
          borderRadius: '6px',
          textAlign: 'center',
          border: '1px solid #0d3a58'
        }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#5fb3d4' }}>Last Update</h5>
          <div style={{ fontSize: '0.9rem', color: '#5fb3d4' }}>
            {data?.timestamp ? new Date(data.timestamp).toLocaleTimeString() : '--:--:--'}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};