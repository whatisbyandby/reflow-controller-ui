import React from 'react';

interface ProfileListProps {
  profiles: string[];
  isConnected: boolean;
  currentProfile?: string;
  onRefreshProfiles: () => Promise<void>;
  onSelectProfile: (profile: string) => Promise<void>;
}

export const ProfileList: React.FC<ProfileListProps> = ({
  profiles,
  isConnected,
  currentProfile,
  onRefreshProfiles,
  onSelectProfile
}) => {
  const handleRefresh = async () => {
    if (!isConnected) return;

    try {
      await onRefreshProfiles();
    } catch (error) {
      console.error('Failed to refresh profiles:', error);
    }
  };

  const handleSelectProfile = async (profile: string) => {
    if (!isConnected) return;

    try {
      await onSelectProfile(profile);
    } catch (error) {
      console.error('Failed to select profile:', error);
    }
  };

  const buttonStyle = {
    padding: '0.5rem 1rem',
    margin: '0.25rem',
    border: 'none',
    borderRadius: '4px',
    cursor: isConnected ? 'pointer' : 'not-allowed',
    fontSize: '0.9rem',
    backgroundColor: isConnected ? '#5fb3d4' : '#5a6c74',
    color: isConnected ? '#122738' : '#d6deeb'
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
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem'
      }}>
        <h3 style={{ color: '#9effff', margin: 0 }}>Available Profiles</h3>
        <button
          onClick={handleRefresh}
          disabled={!isConnected}
          style={buttonStyle}
        >
          Refresh
        </button>
      </div>

      {profiles.length === 0 ? (
        <div style={{
          padding: '1rem',
          textAlign: 'center',
          color: '#5fb3d4',
          fontStyle: 'italic'
        }}>
          {isConnected ? 'No profiles available' : 'Connect to view profiles'}
        </div>
      ) : (
        <ul style={{
          listStyle: 'none',
          padding: 0,
          margin: 0
        }}>
          {profiles.map((profile, index) => {
            const isSelected = currentProfile === profile;
            return (
              <li
                key={index}
                onClick={() => handleSelectProfile(profile)}
                style={{
                  padding: '0.75rem',
                  margin: '0.5rem 0',
                  backgroundColor: isSelected ? '#5fb3d4' : '#0d3a58',
                  border: `1px solid ${isSelected ? '#5fb3d4' : '#122738'}`,
                  borderRadius: '4px',
                  color: isSelected ? '#122738' : '#d6deeb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: isConnected ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s ease',
                  opacity: isConnected ? 1 : 0.6
                }}
                onMouseEnter={(e) => {
                  if (isConnected && !isSelected) {
                    e.currentTarget.style.backgroundColor = '#1e5f74';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isConnected && !isSelected) {
                    e.currentTarget.style.backgroundColor = '#0d3a58';
                  }
                }}
              >
                <span style={{ fontSize: '0.9rem' }}>
                  {profile.replace('.txt', '')}
                  {isSelected && (
                    <span style={{
                      marginLeft: '0.5rem',
                      fontSize: '0.7rem',
                      color: isSelected ? '#122738' : '#a5ff90',
                      fontWeight: 'bold'
                    }}>
                      ✓ ACTIVE
                    </span>
                  )}
                </span>
                <span style={{
                  fontSize: '0.8rem',
                  color: isSelected ? '#122738' : '#5fb3d4',
                  fontFamily: 'monospace',
                  opacity: 0.8
                }}>
                  {profile}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};