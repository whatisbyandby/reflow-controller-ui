import React from 'react';
import { Paper, Title, Button, Group, Stack, Text, Badge, ActionIcon } from '@mantine/core';

interface ProfileListProps {
  profiles: string[];
  isConnected: boolean;
  currentProfile?: string;
  onRefreshProfiles: () => Promise<void>;
  onSelectProfile: (profile: string) => Promise<void>;
  onRemoveProfile: (profile: string) => Promise<void>;
  onNewProfile: () => void;
}

export const ProfileList: React.FC<ProfileListProps> = ({
  profiles,
  isConnected,
  currentProfile,
  onRefreshProfiles,
  onSelectProfile,
  onRemoveProfile,
  onNewProfile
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

  const handleRemoveProfile = async (profile: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent profile selection when clicking delete
    if (!isConnected) return;

    if (!window.confirm(`Are you sure you want to remove "${profile}"?`)) {
      return;
    }

    try {
      await onRemoveProfile(profile);
      await onRefreshProfiles(); // Refresh the list after removal
    } catch (error) {
      console.error('Failed to remove profile:', error);
    }
  };

  return (
    <Paper p="md" h="100%">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={3} c="cyan.1">Available Profiles</Title>
          <Group gap="xs">
            <Button
              onClick={onNewProfile}
              color="green"
              size="sm"
            >
              New Profile
            </Button>
            <Button
              onClick={handleRefresh}
              disabled={!isConnected}
              color="cyan"
              size="sm"
            >
              Refresh
            </Button>
          </Group>
        </Group>

        {profiles.length === 0 ? (
          <Text p="md" ta="center" c="cyan.2" fs="italic">
            {isConnected ? 'No profiles available' : 'Connect to view profiles'}
          </Text>
        ) : (
          <Stack gap="xs">
            {profiles.map((profile, index) => {
              const isSelected = currentProfile === profile;
              return (
                <Paper
                  key={index}
                  onClick={() => handleSelectProfile(profile)}
                  p="sm"
                  bg={isSelected ? '#5fb3d4' : '#0d3a58'}
                  style={{
                    border: `1px solid ${isSelected ? '#5fb3d4' : '#122738'}`,
                    cursor: isConnected ? 'pointer' : 'not-allowed',
                    transition: 'all 0.2s ease',
                    opacity: isConnected ? 1 : 0.6,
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
                  <Group justify="space-between" align="center">
                    <Group gap="xs">
                      <Text size="sm" c={isSelected ? '#122738' : 'dark.0'}>
                        {profile.replace('.txt', '')}
                      </Text>
                      {isSelected && (
                        <Badge color={isSelected ? 'dark' : 'green.4'} size="xs">
                          ✓ ACTIVE
                        </Badge>
                      )}
                    </Group>
                    <Group gap="xs">
                      <Text
                        size="xs"
                        c={isSelected ? '#122738' : 'cyan.2'}
                        ff="monospace"
                        opacity={0.8}
                      >
                        {profile}
                      </Text>
                      <ActionIcon
                        color="red"
                        variant="subtle"
                        size="sm"
                        onClick={(e) => handleRemoveProfile(profile, e)}
                        disabled={!isConnected}
                        title="Remove profile"
                      >
                        🗑️
                      </ActionIcon>
                    </Group>
                  </Group>
                </Paper>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};