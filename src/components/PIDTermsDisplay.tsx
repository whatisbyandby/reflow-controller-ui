import React from 'react';

interface PIDReading {
  timestamp: number;
  p_term: number;
  i_term: number;
  d_term: number;
}

interface PIDTermsDisplayProps {
  readings: PIDReading[];
}

export const PIDTermsDisplay: React.FC<PIDTermsDisplayProps> = ({ readings }) => {
  return (
    <div style={{
      padding: '1rem',
      border: '1px solid #0d3a58',
      borderRadius: '8px',
      backgroundColor: '#122738',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
    }}>
      <h3 style={{ color: '#9effff', margin: '0 0 1rem 0' }}>PID Terms (Last 10 Readings)</h3>

      {readings.length === 0 ? (
        <div style={{ color: '#5fb3d4', textAlign: 'center', padding: '1rem' }}>
          No PID readings available
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.9rem'
          }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #0d3a58' }}>
                <th style={{ color: '#9effff', padding: '0.5rem', textAlign: 'left' }}>Time</th>
                <th style={{ color: '#9effff', padding: '0.5rem', textAlign: 'right' }}>P Term</th>
                <th style={{ color: '#9effff', padding: '0.5rem', textAlign: 'right' }}>I Term</th>
                <th style={{ color: '#9effff', padding: '0.5rem', textAlign: 'right' }}>D Term</th>
                <th style={{ color: '#9effff', padding: '0.5rem', textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((reading, index) => {
                const total = reading.p_term + reading.i_term + reading.d_term;
                const time = new Date(reading.timestamp).toLocaleTimeString();

                return (
                  <tr key={index} style={{ borderBottom: '1px solid rgba(13, 58, 88, 0.5)' }}>
                    <td style={{ color: '#5fb3d4', padding: '0.5rem' }}>{time}</td>
                    <td style={{ color: '#5fb3d4', padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>
                      {reading.p_term.toFixed(2)}
                    </td>
                    <td style={{ color: '#5fb3d4', padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>
                      {reading.i_term.toFixed(2)}
                    </td>
                    <td style={{ color: '#5fb3d4', padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>
                      {reading.d_term.toFixed(2)}
                    </td>
                    <td style={{ color: '#9effff', padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 'bold' }}>
                      {total.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
