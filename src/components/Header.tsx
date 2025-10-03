import React from 'react';

interface HeaderProps {
  isConnected: boolean;
  deviceName?: string;
}

export const Header: React.FC<HeaderProps> = ({ isConnected, deviceName }) => {
  return (
    <header style={{
      padding: '1rem 2rem',
      borderBottom: '1px solid #0d3a58',
      backgroundColor: '#122738',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
    }}>
      <h1 style={{ color: '#9effff', margin: 0 }}>Reflow Controller</h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: isConnected ? '#a5ff90' : '#ff628c'
          }}
        />
        <span style={{
          color: isConnected ? '#a5ff90' : '#ff628c',
          fontWeight: '600'
        }}>
          {isConnected ? `Connected${deviceName ? ` to ${deviceName}` : ''}` : 'Disconnected'}
        </span>
      </div>
    </header>
  );
};