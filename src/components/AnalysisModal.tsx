import React from 'react';
import type { AnalysisResult } from '../utils/pidAnalysis';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: AnalysisResult | null;
}

export const AnalysisModal: React.FC<AnalysisModalProps> = ({ isOpen, onClose, analysis }) => {
  if (!isOpen || !analysis) return null;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return '#ff628c';
      case 'MEDIUM': return '#ffc600';
      case 'LOW': return '#5fb3d4';
      default: return '#5fb3d4';
    }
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
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#122738',
          borderRadius: '8px',
          border: '1px solid #0d3a58',
          maxWidth: '9000px',
          maxHeight: '90vh',
          overflow: 'auto',
          padding: '2rem',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, color: '#9effff' }}>PID Performance Analysis</h2>
          <button
            onClick={onClose}
            style={{
              backgroundColor: '#ff628c',
              color: '#122738',
              border: 'none',
              borderRadius: '4px',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            Close
          </button>
        </div>

        {/* Current PID */}
        <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#0d3a58', borderRadius: '6px' }}>
          <h3 style={{ margin: '0 0 0.75rem 0', color: '#5fb3d4' }}>Current PID Parameters</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#5fb3d4', fontSize: '0.9rem' }}>Kp</div>
              <div style={{ color: '#d6deeb', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {analysis.currentPID.kp.toFixed(1)}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#5fb3d4', fontSize: '0.9rem' }}>Ki</div>
              <div style={{ color: '#d6deeb', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {analysis.currentPID.ki.toFixed(1)}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#5fb3d4', fontSize: '0.9rem' }}>Kd</div>
              <div style={{ color: '#d6deeb', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {analysis.currentPID.kd.toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        {/* Performance by Step */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#5fb3d4' }}>Performance by Step</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {analysis.metrics.map((metric, idx) => (
              <div
                key={idx}
                style={{
                  padding: '1rem',
                  backgroundColor: '#193549',
                  borderRadius: '6px',
                  border: '1px solid #0d3a58',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: '#9effff', fontWeight: '600', fontSize: '1.1rem' }}>
                    {metric.stepName}
                  </span>
                  <span style={{ color: '#5fb3d4' }}>Target: {metric.target.toFixed(1)}°C</span>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                    gap: '0.5rem',
                    fontSize: '0.85rem',
                  }}
                >
                  <div>
                    <span style={{ color: '#5fb3d4' }}>Duration: </span>
                    <span style={{ color: '#d6deeb' }}>{metric.duration.toFixed(1)}s</span>
                  </div>
                  <div>
                    <span style={{ color: '#5fb3d4' }}>Rise Time: </span>
                    <span style={{ color: '#d6deeb' }}>{metric.riseTime.toFixed(1)}s</span>
                  </div>
                  <div>
                    <span style={{ color: '#5fb3d4' }}>Overshoot: </span>
                    <span style={{ color: metric.overshoot > 10 ? '#ff628c' : '#d6deeb' }}>
                      {metric.overshoot.toFixed(1)}°C
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#5fb3d4' }}>Mean Error: </span>
                    <span style={{ color: '#d6deeb' }}>{metric.meanError.toFixed(1)}°C</span>
                  </div>
                  <div>
                    <span style={{ color: '#5fb3d4' }}>Max Error: </span>
                    <span style={{ color: '#d6deeb' }}>{metric.maxError.toFixed(1)}°C</span>
                  </div>
                  <div>
                    <span style={{ color: '#5fb3d4' }}>SS Error: </span>
                    <span style={{ color: Math.abs(metric.ssError) > 5 ? '#ff628c' : '#d6deeb' }}>
                      {metric.ssError.toFixed(1)}°C
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#5fb3d4' }}>Oscillations: </span>
                    <span style={{ color: metric.oscillations > 3 ? '#ff628c' : '#d6deeb' }}>
                      {metric.oscillations.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#5fb3d4' }}>Recommendations</h3>
          {analysis.recommendations.length === 0 ? (
            <div
              style={{
                padding: '1rem',
                backgroundColor: '#1e3a2e',
                borderRadius: '6px',
                border: '1px solid #a5ff90',
                color: '#a5ff90',
              }}
            >
              ✓ PID controller is performing well!
              <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#d6deeb' }}>
                Optional fine-tuning:
                <ul style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                  <li>For faster response: Kp = {(analysis.currentPID.kp * 1.1).toFixed(1)}</li>
                  <li>For less overshoot: Kp = {(analysis.currentPID.kp * 0.9).toFixed(1)}</li>
                </ul>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analysis.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '1rem',
                    backgroundColor: '#193549',
                    borderRadius: '6px',
                    borderLeft: `4px solid ${getPriorityColor(rec.priority)}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span
                      style={{
                        color: getPriorityColor(rec.priority),
                        fontWeight: '600',
                        fontSize: '0.85rem',
                      }}
                    >
                      [{rec.priority}]
                    </span>
                    <span style={{ color: '#d6deeb', fontWeight: '600' }}>{rec.issue}</span>
                  </div>
                  <div style={{ color: '#5fb3d4', fontSize: '0.9rem' }}>Action: {rec.action}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Suggested PID Values */}
        {analysis.recommendations.length > 0 && (
          <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#1e3a2e', borderRadius: '6px', border: '1px solid #a5ff90' }}>
            <h3 style={{ margin: '0 0 0.75rem 0', color: '#a5ff90' }}>Suggested PID Values</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#5fb3d4', fontSize: '0.9rem' }}>Kp</div>
                <div style={{ color: '#a5ff90', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {analysis.suggestedPID.kp.toFixed(1)}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#5fb3d4', fontSize: '0.9rem' }}>Ki</div>
                <div style={{ color: '#a5ff90', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {analysis.suggestedPID.ki.toFixed(1)}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#5fb3d4', fontSize: '0.9rem' }}>Kd</div>
                <div style={{ color: '#a5ff90', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {analysis.suggestedPID.kd.toFixed(1)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary */}
        <div style={{ padding: '1rem', backgroundColor: '#0d3a58', borderRadius: '6px' }}>
          <h3 style={{ margin: '0 0 0.75rem 0', color: '#5fb3d4' }}>Data Summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', fontSize: '0.9rem' }}>
            <div>
              <span style={{ color: '#5fb3d4' }}>Total Runtime: </span>
              <span style={{ color: '#d6deeb' }}>{analysis.summary.totalRuntime.toFixed(1)}s</span>
            </div>
            <div>
              <span style={{ color: '#5fb3d4' }}>Steps Completed: </span>
              <span style={{ color: '#d6deeb' }}>{analysis.summary.stepsCompleted}</span>
            </div>
            <div>
              <span style={{ color: '#5fb3d4' }}>Avg Overshoot: </span>
              <span style={{ color: '#d6deeb' }}>{analysis.summary.avgOvershoot.toFixed(1)}°C</span>
            </div>
            <div>
              <span style={{ color: '#5fb3d4' }}>Avg Oscillations: </span>
              <span style={{ color: '#d6deeb' }}>{analysis.summary.avgOscillations.toFixed(1)}</span>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <span style={{ color: '#5fb3d4' }}>Max Steady-State Error: </span>
              <span style={{ color: '#d6deeb' }}>{analysis.summary.maxSsError.toFixed(1)}°C</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
