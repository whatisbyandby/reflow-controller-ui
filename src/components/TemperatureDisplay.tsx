import React from 'react';
import { Paper, Title, SimpleGrid, Text, Badge, Stack } from '@mantine/core';
import type { ReflowData } from '../types/serial';

interface TemperatureDisplayProps {
  data: ReflowData | null;
  onSendCommand?: (command: string) => Promise<void>;
}

export const TemperatureDisplay: React.FC<TemperatureDisplayProps> = ({ data, onSendCommand }) => {
  const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'idle': return 'cyan';
      case 'running': return 'green.4';
      case 'error': return 'red.4';
      default: return 'cyan.1';
    }
  };

  const handleFanToggle = async () => {
    if (!onSendCommand) return;
    const command = data?.fan ? 'FAN OFF' : 'FAN ON';
    await onSendCommand(command);
  };

  return (
    <Paper p="md" h="100%">
      <Title order={3} c="cyan.1" mb="md">Reflow Monitor</Title>

      <Stack gap="md">
        {/* Main Status and Temperature */}
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          <Paper p="md" bg="#0d3a58" style={{ textAlign: 'center', border: '1px solid #193549' }}>
            <Title order={4} c="cyan.2" mb="xs">Current Temperature</Title>
            <Text size="2rem" fw={700} c="red.4">
              {data ? `${data.current_temperature.toFixed(1)}°C` : '--°C'}
            </Text>
          </Paper>

          <Paper p="md" bg="#0d3a58" style={{ textAlign: 'center', border: '1px solid #193549' }}>
            <Title order={4} c="cyan.2" mb="xs">Target Temperature</Title>
            <Text size="2rem" fw={700} c="cyan.2">
              {data ? `${data.target_temperature.toFixed(1)}°C` : '--°C'}
            </Text>
          </Paper>

          <Paper p="md" bg="#0d3a58" style={{ textAlign: 'center', border: '1px solid #193549' }}>
            <Title order={4} c="cyan.2" mb="xs">Status</Title>
            <Badge
              size="xl"
              variant="filled"
              color={data ? getStatusColor(data.status) : 'cyan'}
              style={{ textTransform: 'capitalize', fontSize: '1.2rem' }}
            >
              {data ? data.status : 'Unknown'}
            </Badge>
          </Paper>
        </SimpleGrid>

        {/* Process Information */}
        <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
          <Paper p="sm" bg="#193549" style={{ textAlign: 'center', border: '1px solid #0d3a58' }}>
            <Text size="sm" c="cyan.2" mb={4}>Current Step</Text>
            <Text size="md" fw={600} c="dark.0">
              {data ? data.current_step : 'N/A'}
            </Text>
          </Paper>

          <Paper p="sm" bg="#193549" style={{ textAlign: 'center', border: '1px solid #0d3a58' }}>
            <Text size="sm" c="cyan.2" mb={4}>Profile</Text>
            <Text size="md" fw={600} c="dark.0">
              {data ? data.current_profile : 'N/A'}
            </Text>
          </Paper>

          <Paper p="sm" bg="#193549" style={{ textAlign: 'center', border: '1px solid #0d3a58' }}>
            <Text size="sm" c="cyan.2" mb={4}>Timer</Text>
            <Text size="md" fw={600} c="dark.0">
              {data ? `${Math.floor(data.timer / 1000 / 60)}:${(Math.floor(data.timer / 1000) % 60).toString().padStart(2, '0')}` : '--:--'}
            </Text>
          </Paper>

          <Paper p="sm" bg="#193549" style={{ textAlign: 'center', border: '1px solid #0d3a58' }}>
            <Text size="sm" c="cyan.2" mb={4}>Heater Power</Text>
            <Text size="md" fw={600} c="dark.0">
              {data ? `${data.heater_power}%` : '--%'}
            </Text>
          </Paper>
        </SimpleGrid>

        {/* Error Message */}
        {data?.error_message && data.error_message.trim() !== '' && (
          <Paper p="sm" bg="#2a1517" style={{ textAlign: 'center', border: '1px solid #ff628c' }}>
            <Text size="sm" c="red.4" fw={600} mb={4}>Error Message</Text>
            <Text size="md" fw={600} c="red.4" style={{ wordWrap: 'break-word' }}>
              {data.error_message}
            </Text>
          </Paper>
        )}

        {/* System Status */}
        <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
          <Paper
            p="sm"
            bg={data?.door_closed ? '#1e3a2e' : '#2a1517'}
            style={{
              textAlign: 'center',
              border: `1px solid ${data?.door_closed ? '#a5ff90' : '#ff628c'}`
            }}
          >
            <Text size="sm" c="cyan.2" mb={4}>Door</Text>
            <Text size="md" fw={600} c={data?.door_closed ? 'green.4' : 'red.4'}>
              {data ? (data.door_closed ? 'Closed' : 'Open') : 'Unknown'}
            </Text>
          </Paper>

          <Paper
            onClick={handleFanToggle}
            p="sm"
            bg={data?.fan ? '#1e3a2e' : '#193549'}
            style={{
              textAlign: 'center',
              border: `1px solid ${data?.fan ? '#a5ff90' : '#0d3a58'}`,
              cursor: onSendCommand ? 'pointer' : 'default',
              transition: 'all 0.2s ease',
              opacity: onSendCommand ? 1 : 0.7,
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
            <Text size="sm" c="cyan.2" mb={4}>Fan</Text>
            <Text size="md" fw={600} c={data?.fan ? 'green.4' : 'cyan.2'}>
              {data ? (data.fan ? 'On' : 'Off') : 'Unknown'}
            </Text>
          </Paper>

          <Paper
            p="sm"
            bg={data?.light ? '#3a3520' : '#193549'}
            style={{
              textAlign: 'center',
              border: `1px solid ${data?.light ? '#ffc600' : '#0d3a58'}`
            }}
          >
            <Text size="sm" c="cyan.2" mb={4}>Light</Text>
            <Text size="md" fw={600} c={data?.light ? 'yellow' : 'cyan.2'}>
              {data ? (data.light ? 'On' : 'Off') : 'Unknown'}
            </Text>
          </Paper>

          <Paper p="sm" bg="#193549" style={{ textAlign: 'center', border: '1px solid #0d3a58' }}>
            <Text size="sm" c="cyan.2" mb={4}>Last Update</Text>
            <Text size="sm" c="cyan.2">
              {data?.timestamp ? new Date(data.timestamp).toLocaleTimeString() : '--:--:--'}
            </Text>
          </Paper>
        </SimpleGrid>
      </Stack>
    </Paper>
  );
};