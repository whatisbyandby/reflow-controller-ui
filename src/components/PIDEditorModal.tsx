import React, { useState, useEffect } from 'react';

interface PIDEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentKp: number;
  currentKi: number;
  currentKd: number;
  onSend: (kp: number, ki: number, kd: number) => Promise<void>;
}

export const PIDEditorModal: React.FC<PIDEditorModalProps> = ({
  isOpen,
  onClose,
  currentKp,
  currentKi,
  currentKd,
  onSend,
}) => {
  const [pidKp, setPidKp] = useState(currentKp);
  const [pidKi, setPidKi] = useState(currentKi);
  const [pidKd, setPidKd] = useState(currentKd);

  // Update local state when props change
  useEffect(() => {
    if (isOpen) {
      setPidKp(currentKp);
      setPidKi(currentKi);
      setPidKd(currentKd);
    }
  }, [isOpen, currentKp, currentKi, currentKd]);

  if (!isOpen) return null;

  const handleSend = async () => {
    await onSend(pidKp, pidKi, pidKd);
    onClose();
  };

  const handleCancel = () => {
    // Reset to original values
    setPidKp(currentKp);
    setPidKi(currentKi);
    setPidKd(currentKd);
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={handleCancel}
    >
      <div
        style={{
          backgroundColor: '#122738',
          borderRadius: '8px',
          border: '1px solid #0d3a58',
          width: '500px',
          maxWidth: '90vw',
          padding: '2rem',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.5)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={handleCancel}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            width: '32px',
            height: '32px',
            backgroundColor: 'transparent',
            border: 'none',
            color: '#ff628c',
            fontSize: '24px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: '1',
          }}
        >
          ×
        </button>

        {/* Header */}
        <h2 style={{ margin: '0 0 1.5rem 0', color: '#9effff' }}>Edit PID Parameters</h2>

        {/* Kp Slider */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <label style={{ color: '#5fb3d4', fontWeight: '600' }}>Kp (Proportional)</label>
            <span style={{ color: '#d6deeb', fontWeight: 'bold', fontSize: '1.2rem' }}>{pidKp.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="20"
            step="0.1"
            value={pidKp}
            onChange={(e) => setPidKp(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: '#5fb3d4' }}
          />
        </div>

        {/* Ki Slider */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <label style={{ color: '#5fb3d4', fontWeight: '600' }}>Ki (Integral)</label>
            <span style={{ color: '#d6deeb', fontWeight: 'bold', fontSize: '1.2rem' }}>{pidKi.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.00"
            max="1.00"
            step="0.01"
            value={pidKi}
            onChange={(e) => setPidKi(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: '#5fb3d4' }}
          />
        </div>

        {/* Kd Slider */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <label style={{ color: '#5fb3d4', fontWeight: '600' }}>Kd (Derivative)</label>
            <span style={{ color: '#d6deeb', fontWeight: 'bold', fontSize: '1.2rem' }}>{pidKd.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="0.1"
            value={pidKd}
            onChange={(e) => setPidKd(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: '#5fb3d4' }}
          />
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={handleSend}
            style={{
              flex: 1,
              padding: '0.75rem',
              backgroundColor: '#a5ff90',
              color: '#122738',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
            }}
          >
            Send PID Values
          </button>
          <button
            onClick={handleCancel}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#5a6c74',
              color: '#d6deeb',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
