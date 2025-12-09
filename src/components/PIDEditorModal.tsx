import React, { useState, useEffect } from 'react';
import { Modal, Stack, Group, Text, Slider, Button } from '@mantine/core';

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
    <Modal
      opened={isOpen}
      onClose={handleCancel}
      title="Edit PID Parameters"
      size="lg"
      styles={{
        title: {
          color: '#9effff',
          fontSize: '1.5rem',
          fontWeight: 600,
        },
      }}
    >
      <Stack gap="xl">
        {/* Kp Slider */}
        <Stack gap="xs">
          <Group justify="space-between">
            <Text c="cyan.2" fw={600}>Kp (Proportional)</Text>
            <Text c="dark.0" fw={700} size="xl">{pidKp.toFixed(1)}</Text>
          </Group>
          <Slider
            value={pidKp}
            onChange={setPidKp}
            min={0}
            max={20}
            step={0.1}
            color="cyan"
            marks={[
              { value: 0, label: '0' },
              { value: 10, label: '10' },
              { value: 20, label: '20' },
            ]}
          />
        </Stack>

        {/* Ki Slider */}
        <Stack gap="xs">
          <Group justify="space-between">
            <Text c="cyan.2" fw={600}>Ki (Integral)</Text>
            <Text c="dark.0" fw={700} size="xl">{pidKi.toFixed(2)}</Text>
          </Group>
          <Slider
            value={pidKi}
            onChange={setPidKi}
            min={0}
            max={1}
            step={0.01}
            color="cyan"
            marks={[
              { value: 0, label: '0' },
              { value: 0.5, label: '0.5' },
              { value: 1, label: '1' },
            ]}
          />
        </Stack>

        {/* Kd Slider */}
        <Stack gap="xs">
          <Group justify="space-between">
            <Text c="cyan.2" fw={600}>Kd (Derivative)</Text>
            <Text c="dark.0" fw={700} size="xl">{pidKd.toFixed(1)}</Text>
          </Group>
          <Slider
            value={pidKd}
            onChange={setPidKd}
            min={0}
            max={5}
            step={0.1}
            color="cyan"
            marks={[
              { value: 0, label: '0' },
              { value: 2.5, label: '2.5' },
              { value: 5, label: '5' },
            ]}
          />
        </Stack>

        {/* Buttons */}
        <Group justify="flex-end" gap="md" mt="md">
          <Button onClick={handleCancel} variant="subtle" color="gray">
            Cancel
          </Button>
          <Button onClick={handleSend} color="green.4">
            Send PID Values
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};
