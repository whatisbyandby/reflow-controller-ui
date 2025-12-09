import React from 'react';
import { Group, Title, Indicator, Text } from '@mantine/core';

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
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
    }}>
      <Group justify="space-between" align="center">
        <Title order={1} c="cyan.1">Reflow Controller</Title>
        <Group gap="xs">
          <Indicator
            color={isConnected ? 'green.4' : 'red.4'}
            position="middle-start"
            size={10}
            processing={isConnected}
          >
            <Text
              c={isConnected ? 'green.4' : 'red.4'}
              fw={600}
              pl="lg"
            >
              {isConnected ? `Connected${deviceName ? ` to ${deviceName}` : ''}` : 'Disconnected'}
            </Text>
          </Indicator>
        </Group>
      </Group>
    </header>
  );
};