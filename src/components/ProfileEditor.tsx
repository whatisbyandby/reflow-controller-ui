import React, { useState } from 'react';
import {
  Title,
  Button,
  Group,
  Stack,
  TextInput,
  NumberInput,
  Switch,
  Table,
  ActionIcon,
  Modal,
  Text,
  Divider,
  Code,
  ScrollArea,
} from '@mantine/core';
import type { ReflowProfile, ProfileStep } from '../types/serial';

interface ProfileEditorProps {
  isConnected: boolean;
  onSendCommand: (command: string) => Promise<void>;
  opened: boolean;
  onClose: () => void;
}

const defaultStep: ProfileStep = {
  step_name: 'New Step',
  set_temperature: 150,
  target_time: 90,
  step_time: 90,
  max_rate: 2.0,
  is_cooling: false,
  has_fan: false,
};

const defaultProfile: ReflowProfile = {
  name: 'New Profile',
  steps: [
    {
      step_name: 'Preheat',
      set_temperature: 150.0,
      target_time: 90,
      step_time: 90,
      max_rate: 2.0,
      is_cooling: false,
      has_fan: false,
    },
  ],
};

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ isConnected, onSendCommand, opened, onClose }) => {
  const [profile, setProfile] = useState<ReflowProfile>(defaultProfile);
  const [filename, setFilename] = useState('my_profile.json');
  const [showCommandModal, setShowCommandModal] = useState(false);
  const [generatedCommand, setGeneratedCommand] = useState('');

  const updateProfileName = (name: string) => {
    setProfile({ ...profile, name });
  };

  const addStep = () => {
    setProfile({
      ...profile,
      steps: [...profile.steps, { ...defaultStep }],
    });
  };

  const removeStep = (index: number) => {
    setProfile({
      ...profile,
      steps: profile.steps.filter((_, i) => i !== index),
    });
  };

  const updateStep = (index: number, field: keyof ProfileStep, value: any) => {
    const newSteps = [...profile.steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setProfile({ ...profile, steps: newSteps });
  };

  const generateCommand = () => {
    const minifiedJSON = JSON.stringify(profile);
    console.info('Minified JSON:', minifiedJSON);
    const command = `WRITE_PROFILE ${filename} ${minifiedJSON}`;
    setGeneratedCommand(command);
    setShowCommandModal(true);
  };

  const sendToController = async () => {
    if (!isConnected) return;

    try {
      const minifiedJSON = JSON.stringify(profile);
      const command = `WRITE_PROFILE ${filename} ${minifiedJSON}`;
      await onSendCommand(command);
      onClose();
    } catch (error) {
      alert(`Failed to send profile: ${error}`);
    }
  };

  const loadPreset = (preset: 'SAC305' | 'LeadFree' | 'Leaded') => {
    const presets: Record<string, ReflowProfile> = {
      SAC305: {
        name: 'SAC305 Lead-Free',
        steps: [
          {
            step_name: 'Preheat',
            set_temperature: 150.0,
            target_time: 90,
            step_time: 90,
            max_rate: 2.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Soak',
            set_temperature: 180.0,
            target_time: 180,
            step_time: 90,
            max_rate: 2.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Ramp',
            set_temperature: 217.0,
            target_time: 210,
            step_time: 30,
            max_rate: 3.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'ReflowRamp',
            set_temperature: 245.0,
            target_time: 240,
            step_time: 30,
            max_rate: 2.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'ReflowCool',
            set_temperature: 217.0,
            target_time: 270,
            step_time: 30,
            max_rate: 2.0,
            is_cooling: true,
            has_fan: false,
          },
          {
            step_name: 'Cooling',
            set_temperature: 50.0,
            target_time: 330,
            step_time: 60,
            max_rate: 5.0,
            is_cooling: true,
            has_fan: true,
          },
        ],
      },
      LeadFree: {
        name: 'Lead-Free Profile',
        steps: [
          {
            step_name: 'Preheat',
            set_temperature: 150.0,
            target_time: 90,
            step_time: 90,
            max_rate: 2.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Soak',
            set_temperature: 200.0,
            target_time: 180,
            step_time: 90,
            max_rate: 2.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Reflow',
            set_temperature: 260.0,
            target_time: 240,
            step_time: 60,
            max_rate: 3.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Cooling',
            set_temperature: 50.0,
            target_time: 330,
            step_time: 90,
            max_rate: 5.0,
            is_cooling: true,
            has_fan: true,
          },
        ],
      },
      Leaded: {
        name: 'Leaded Solder Profile',
        steps: [
          {
            step_name: 'Preheat',
            set_temperature: 120.0,
            target_time: 60,
            step_time: 60,
            max_rate: 2.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Soak',
            set_temperature: 150.0,
            target_time: 120,
            step_time: 60,
            max_rate: 2.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Reflow',
            set_temperature: 220.0,
            target_time: 180,
            step_time: 60,
            max_rate: 3.0,
            is_cooling: false,
            has_fan: false,
          },
          {
            step_name: 'Cooling',
            set_temperature: 50.0,
            target_time: 270,
            step_time: 90,
            max_rate: 5.0,
            is_cooling: true,
            has_fan: true,
          },
        ],
      },
    };
    setProfile(presets[preset]);
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(profile, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = filename;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importFromJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        setProfile(json);
        setFilename(file.name);
      } catch (error) {
        alert('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={<Title order={3} c="cyan.1">Profile Editor</Title>}
      size="xl"
    >
      <Stack gap="md">
        <Group justify="flex-end" gap="xs">
          <Button
            size="xs"
            variant="light"
            color="cyan"
            onClick={() => document.getElementById('import-json')?.click()}
          >
            Import Profile
          </Button>
          <input
            id="import-json"
            type="file"
            accept=".PRO,.pro"
            style={{ display: 'none' }}
            onChange={importFromJSON}
          />
          <Button size="xs" variant="light" color="cyan" onClick={exportToJSON}>
            Export JSON
          </Button>
        </Group>

        <Divider />

        <Group grow>
          <TextInput
            label="Profile Name"
            value={profile.name}
            onChange={(e) => updateProfileName(e.target.value)}
            styles={{ label: { color: '#5fb3d4' } }}
          />
          <TextInput
            label="Filename"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            placeholder="my_profile.json"
            styles={{ label: { color: '#5fb3d4' } }}
          />
        </Group>

        <Divider label="Preset Profiles" labelPosition="center" styles={{ label: { color: '#5fb3d4' } }} />

        <Group justify="center" gap="xs">
          <Button size="sm" variant="light" color="cyan" onClick={() => loadPreset('SAC305')}>
            SAC305 Lead-Free
          </Button>
          <Button size="sm" variant="light" color="cyan" onClick={() => loadPreset('LeadFree')}>
            Generic Lead-Free
          </Button>
          <Button size="sm" variant="light" color="cyan" onClick={() => loadPreset('Leaded')}>
            Leaded Solder
          </Button>
        </Group>

        <Divider label="Profile Steps" labelPosition="center" styles={{ label: { color: '#5fb3d4' } }} />

        <ScrollArea h={400}>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th style={{ color: '#5fb3d4' }}>Step Name</Table.Th>
                <Table.Th style={{ color: '#5fb3d4' }}>Temp (°C)</Table.Th>
                <Table.Th style={{ color: '#5fb3d4' }}>Target Time (s)</Table.Th>
                <Table.Th style={{ color: '#5fb3d4' }}>Step Time (s)</Table.Th>
                <Table.Th style={{ color: '#5fb3d4' }}>Max Rate (°C/s)</Table.Th>
                <Table.Th style={{ color: '#5fb3d4' }}>Cooling</Table.Th>
                <Table.Th style={{ color: '#5fb3d4' }}>Fan</Table.Th>
                <Table.Th style={{ color: '#5fb3d4' }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {profile.steps.map((step, index) => (
                <Table.Tr key={index}>
                  <Table.Td>
                    <TextInput
                      value={step.step_name}
                      onChange={(e) => updateStep(index, 'step_name', e.target.value)}
                      size="xs"
                    />
                  </Table.Td>
                  <Table.Td>
                    <NumberInput
                      value={step.set_temperature}
                      onChange={(val) => updateStep(index, 'set_temperature', val)}
                      min={0}
                      max={300}
                      size="xs"
                      w={80}
                    />
                  </Table.Td>
                  <Table.Td>
                    <NumberInput
                      value={step.target_time}
                      onChange={(val) => updateStep(index, 'target_time', val)}
                      min={0}
                      size="xs"
                      w={80}
                    />
                  </Table.Td>
                  <Table.Td>
                    <NumberInput
                      value={step.step_time}
                      onChange={(val) => updateStep(index, 'step_time', val)}
                      min={0}
                      size="xs"
                      w={80}
                    />
                  </Table.Td>
                  <Table.Td>
                    <NumberInput
                      value={step.max_rate}
                      onChange={(val) => updateStep(index, 'max_rate', val)}
                      min={0}
                      max={10}
                      step={0.1}
                      decimalScale={1}
                      size="xs"
                      w={80}
                    />
                  </Table.Td>
                  <Table.Td>
                    <Switch
                      checked={step.is_cooling}
                      onChange={(e) => updateStep(index, 'is_cooling', e.target.checked)}
                      size="sm"
                    />
                  </Table.Td>
                  <Table.Td>
                    <Switch
                      checked={step.has_fan}
                      onChange={(e) => updateStep(index, 'has_fan', e.target.checked)}
                      size="sm"
                    />
                  </Table.Td>
                  <Table.Td>
                    <ActionIcon
                      color="red"
                      variant="light"
                      onClick={() => removeStep(index)}
                      disabled={profile.steps.length === 1}
                      title="Remove step"
                    >
                      ✕
                    </ActionIcon>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea>

        <Group justify="center">
          <Button onClick={addStep} variant="light" color="cyan">
            + Add Step
          </Button>
        </Group>

        <Divider />

        <Group justify="center" gap="md">
          <Button
            onClick={generateCommand}
            color="cyan"
            variant="light"
          >
            Generate Command
          </Button>
          <Button
            onClick={sendToController}
            disabled={!isConnected}
            color="green"
          >
            Send to Controller
          </Button>
        </Group>
      </Stack>

      <Modal
        opened={showCommandModal}
        onClose={() => setShowCommandModal(false)}
        title={<Text fw={700} c="cyan.1">Generated Command</Text>}
        size="xl"
      >
        <Stack gap="md">
          <Text size="sm" c="cyan.2">
            Copy this command and paste it into a serial terminal, or click "Send to Controller" to send it directly:
          </Text>
          <ScrollArea h={200}>
            <Code block style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
              {generatedCommand}
            </Code>
          </ScrollArea>
          <Group justify="flex-end">
            <Button
              onClick={() => {
                navigator.clipboard.writeText(generatedCommand);
                alert('Command copied to clipboard!');
              }}
              variant="light"
              color="cyan"
            >
              Copy to Clipboard
            </Button>
            <Button onClick={() => setShowCommandModal(false)}>Close</Button>
          </Group>
        </Stack>
      </Modal>
    </Modal>
  );
};
