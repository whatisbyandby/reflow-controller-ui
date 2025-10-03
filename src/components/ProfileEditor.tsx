import React, { useState } from 'react';

interface ReflowProfile {
  name: string;
  preheatTemp: number;
  soakTemp: number;
  soakTime: number;
  reflowTemp: number;
  reflowTime: number;
  coolRate: number;
}

interface ProfileEditorProps {
  isConnected: boolean;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ isConnected }) => {
  const [profile, setProfile] = useState<ReflowProfile>({
    name: 'Default SAC305',
    preheatTemp: 150,
    soakTemp: 180,
    soakTime: 60,
    reflowTemp: 245,
    reflowTime: 30,
    coolRate: 3
  });

  const handleInputChange = (field: keyof ReflowProfile, value: string | number) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const inputStyle = {
    padding: '0.5rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    width: '100%',
    marginTop: '0.25rem'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '1rem',
    fontWeight: 'bold' as const
  };

  return (
    <div style={{
      padding: '1rem',
      border: '1px solid #ccc',
      borderRadius: '4px',
      margin: '1rem',
      backgroundColor: '#fff'
    }}>
      <h3>Reflow Profile</h3>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1rem',
        marginBottom: '1rem'
      }}>
        <div>
          <label style={labelStyle}>
            Profile Name:
            <input
              type="text"
              value={profile.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              style={inputStyle}
              placeholder="Profile name"
            />
          </label>

          <label style={labelStyle}>
            Preheat Temperature (°C):
            <input
              type="number"
              value={profile.preheatTemp}
              onChange={(e) => handleInputChange('preheatTemp', Number(e.target.value))}
              style={inputStyle}
              min="50"
              max="200"
            />
          </label>

          <label style={labelStyle}>
            Soak Temperature (°C):
            <input
              type="number"
              value={profile.soakTemp}
              onChange={(e) => handleInputChange('soakTemp', Number(e.target.value))}
              style={inputStyle}
              min="100"
              max="220"
            />
          </label>
        </div>

        <div>
          <label style={labelStyle}>
            Soak Time (seconds):
            <input
              type="number"
              value={profile.soakTime}
              onChange={(e) => handleInputChange('soakTime', Number(e.target.value))}
              style={inputStyle}
              min="30"
              max="180"
            />
          </label>

          <label style={labelStyle}>
            Reflow Temperature (°C):
            <input
              type="number"
              value={profile.reflowTemp}
              onChange={(e) => handleInputChange('reflowTemp', Number(e.target.value))}
              style={inputStyle}
              min="200"
              max="280"
            />
          </label>

          <label style={labelStyle}>
            Reflow Time (seconds):
            <input
              type="number"
              value={profile.reflowTime}
              onChange={(e) => handleInputChange('reflowTime', Number(e.target.value))}
              style={inputStyle}
              min="10"
              max="60"
            />
          </label>
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={labelStyle}>
          Cooling Rate (°C/s):
          <input
            type="number"
            value={profile.coolRate}
            onChange={(e) => handleInputChange('coolRate', Number(e.target.value))}
            style={inputStyle}
            min="1"
            max="10"
            step="0.1"
          />
        </label>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Save Profile
        </button>
        <button
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isConnected ? 'pointer' : 'not-allowed',
            opacity: isConnected ? 1 : 0.5
          }}
          disabled={!isConnected}
        >
          Load to Device
        </button>
        <button
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Load Preset
        </button>
      </div>

      <div style={{
        marginTop: '1rem',
        padding: '1rem',
        backgroundColor: '#e9ecef',
        borderRadius: '4px',
        minHeight: '150px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6c757d'
      }}>
        Profile Visualization Placeholder
        <br />
        (Temperature curve chart pending)
      </div>
    </div>
  );
};