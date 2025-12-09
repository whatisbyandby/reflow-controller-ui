import React, { useState } from 'react';
import { Paper, Title, Button, Select, Alert, Stack, Group, SimpleGrid, Text, Indicator } from '@mantine/core';
import type { SerialOptions, ReflowData } from '../types/serial';
import { PIDEditorModal } from './PIDEditorModal';

interface ControlPanelProps {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  data: ReflowData | null;
  onConnect: (options: SerialOptions) => void;
  onDisconnect: () => void;
  onSendCommand: (command: string) => Promise<void>;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isConnected,
  isConnecting,
  error,
  data,
  onConnect,
  onDisconnect,
  onSendCommand
}) => {
  const [isBusy, setIsBusy] = useState(false);
  const [baudRate, setBaudRate] = useState(115200);
  const [showPIDEditor, setShowPIDEditor] = useState(false);

  const handleSendPID = async (kp: number, ki: number, kd: number) => {
    const command = `PID ${kp.toFixed(1)} ${ki.toFixed(2)} ${kd.toFixed(1)}`;
    await onSendCommand(command);
  };

  const getControllerStatus = () => {
    return data?.status?.toLowerCase() || 'idle';
  };

  const shouldShowStartButton = () => {
    const status = getControllerStatus();
    return status === 'idle';
  };

  const shouldShowStopButton = () => {
    const status = getControllerStatus();
    return status === 'running';
  };

  const shouldShowResetButton = () => {
    const status = getControllerStatus();
    return status === 'error' || status === 'finished';
  };

  const handleCommand = async (command: string) => {
    if (!isConnected || isBusy) return;

    try {
      setIsBusy(true);
      await onSendCommand(command);
    } catch (error) {
      console.error('Command failed:', error);
    } finally {
      setIsBusy(false);
    }
  };

  const handleConnect = () => {
    const options: SerialOptions = {
      baudRate,
      dataBits: 8,
      stopBits: 1,
      parity: 'none',
    };
    onConnect(options);
  };

  return (
    <Paper p="md" h="100%">
      <Group justify="space-between" align="center" mb="md">
        <Title order={3} c="cyan.1">Reflow Control</Title>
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
              size="sm"
            >
              {isConnected ? 'Connected' : 'Disconnected'}
            </Text>
          </Indicator>
        </Group>
      </Group>

      <Stack gap="xl">
        {/* Connection Section */}
        <Stack gap="md">
          <Title order={4} c="cyan.2">Serial Connection</Title>

          {!isConnected && (
            <Select
              label="Baud Rate"
              value={baudRate.toString()}
              onChange={(value) => setBaudRate(Number(value))}
              data={[
                { value: '9600', label: '9600' },
                { value: '19200', label: '19200' },
                { value: '38400', label: '38400' },
                { value: '57600', label: '57600' },
                { value: '115200', label: '115200' },
              ]}
              styles={{
                label: { color: '#d6deeb' },
              }}
            />
          )}

          {isConnected ? (
            <Button
              onClick={onDisconnect}
              color="red.4"
              fullWidth
            >
              Disconnect
            </Button>
          ) : (
            <Button
              onClick={handleConnect}
              disabled={isConnecting}
              color="cyan"
              fullWidth
              loading={isConnecting}
            >
              {isConnecting ? 'Connecting...' : 'Connect'}
            </Button>
          )}

          {error && (
            <Alert color="red.4" title="Error">
              {error}
            </Alert>
          )}
        </Stack>

        {/* Process Control Section */}
        <Stack gap="md">
          <Title order={4} c="cyan.2">Process Control</Title>
          <Stack gap="xs">
            {shouldShowStartButton() && (
              <Button
                color="green.6"
                fullWidth
                onClick={() => handleCommand('START')}
                disabled={!isConnected || isBusy}
                loading={isBusy}
              >
                Start
              </Button>
            )}
            {shouldShowStopButton() && (
              <Button
                color="red.4"
                fullWidth
                onClick={() => handleCommand('STOP')}
                disabled={!isConnected || isBusy}
                loading={isBusy}
              >
                Stop
              </Button>
            )}
            {shouldShowResetButton() && (
              <Button
                color="cyan"
                fullWidth
                onClick={() => handleCommand('RESET')}
                disabled={!isConnected || isBusy}
                loading={isBusy}
              >
                Reset
              </Button>
            )}
            <Button
              color="orange"
              fullWidth
              onClick={() => handleCommand('TUNE_PID')}
              disabled={!isConnected || isBusy}
              loading={isBusy}
            >
              PID Tune
            </Button>
          </Stack>
        </Stack>

        {/* PID Values Section */}
        {isConnected && data && (
          <Stack gap="md">
            <Group justify="space-between">
              <Title order={4} c="cyan.2">PID Values</Title>
              <Button
                onClick={() => setShowPIDEditor(true)}
                color="cyan"
                size="sm"
              >
                Edit
              </Button>
            </Group>
            <SimpleGrid cols={3} spacing="xs">
              <Paper p="sm" bg="#0d3a58" style={{ textAlign: 'center' }}>
                <Text size="xs" c="cyan.2" mb={4}>Kp</Text>
                <Text size="xl" fw={700} c="dark.0">{data.pid_kp.toFixed(1)}</Text>
              </Paper>
              <Paper p="sm" bg="#0d3a58" style={{ textAlign: 'center' }}>
                <Text size="xs" c="cyan.2" mb={4}>Ki</Text>
                <Text size="xl" fw={700} c="dark.0">{data.pid_ki.toFixed(2)}</Text>
              </Paper>
              <Paper p="sm" bg="#0d3a58" style={{ textAlign: 'center' }}>
                <Text size="xs" c="cyan.2" mb={4}>Kd</Text>
                <Text size="xl" fw={700} c="dark.0">{data.pid_kd.toFixed(1)}</Text>
              </Paper>
            </SimpleGrid>
          </Stack>
        )}

      </Stack>

      <PIDEditorModal
        isOpen={showPIDEditor}
        onClose={() => setShowPIDEditor(false)}
        currentKp={data?.pid_kp || 0}
        currentKi={data?.pid_ki || 0}
        currentKd={data?.pid_kd || 0}
        onSend={handleSendPID}
      />
    </Paper>
  );
};