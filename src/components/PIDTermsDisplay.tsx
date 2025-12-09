import React, { useState, useEffect, useRef } from 'react';
import { Paper, Title, Table, Text, ScrollArea, Tabs, Button, Group, Box, ActionIcon, Tooltip } from '@mantine/core';
import { IconCopy } from '@tabler/icons-react';
import type { SerialLogEntry } from '../hooks/useSerialLogs';

interface PIDReading {
  timestamp: number;
  p_term: number;
  i_term: number;
  d_term: number;
}

interface PIDTermsDisplayProps {
  readings: PIDReading[];
  logs: SerialLogEntry[];
  onClearLogs: () => void;
}

export const PIDTermsDisplay: React.FC<PIDTermsDisplayProps> = ({ readings, logs, onClearLogs }) => {
  const [activeTab, setActiveTab] = useState<string | null>('pid-terms');
  const logsEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaViewportRef = useRef<HTMLDivElement>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (activeTab === 'raw-logs' && logsEndRef.current && scrollAreaViewportRef.current) {
      scrollAreaViewportRef.current.scrollTo({
        top: scrollAreaViewportRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [logs.length, activeTab]);

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <Paper p="md" h="100%">
      <Tabs value={activeTab} onChange={setActiveTab} variant="pills">
        <Tabs.List mb="md">
          <Tabs.Tab value="pid-terms">PID Terms</Tabs.Tab>
          <Tabs.Tab value="raw-logs">Raw Logs ({logs.length})</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="pid-terms" pt="md">
          <Title order={3} c="cyan.1" mb="md">Last 10 Readings</Title>
          {readings.length === 0 ? (
            <Text c="cyan.2" ta="center" p="md" h={400} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              No PID readings available
            </Text>
          ) : (
            <ScrollArea h={400}>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th style={{ textAlign: 'left' }}>Time</Table.Th>
                    <Table.Th style={{ textAlign: 'right' }}>P Term</Table.Th>
                    <Table.Th style={{ textAlign: 'right' }}>I Term</Table.Th>
                    <Table.Th style={{ textAlign: 'right' }}>D Term</Table.Th>
                    <Table.Th style={{ textAlign: 'right' }}>Total</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {readings.map((reading, index) => {
                    const total = reading.p_term + reading.i_term + reading.d_term;
                    const time = new Date(reading.timestamp).toLocaleTimeString();

                    return (
                      <Table.Tr key={index}>
                        <Table.Td>{time}</Table.Td>
                        <Table.Td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {reading.p_term.toFixed(2)}
                        </Table.Td>
                        <Table.Td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {reading.i_term.toFixed(2)}
                        </Table.Td>
                        <Table.Td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {reading.d_term.toFixed(2)}
                        </Table.Td>
                        <Table.Td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 'bold', color: '#9effff' }}>
                          {total.toFixed(2)}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </ScrollArea>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="raw-logs" pt="md">
          <Group justify="space-between" mb="md">
            <Title order={3} c="cyan.1">Serial Port Logs</Title>
            <Button size="xs" variant="outline" color="cyan" onClick={onClearLogs}>
              Clear Logs
            </Button>
          </Group>
          {logs.length === 0 ? (
            <Text c="cyan.2" ta="center" p="md" h={400} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              No logs available
            </Text>
          ) : (
            <ScrollArea h={400} type="auto" viewportRef={scrollAreaViewportRef}>
              <Box
                style={{
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  backgroundColor: '#0a1929',
                  padding: '8px',
                  borderRadius: '4px',
                  color: '#9effff',
                  minWidth: 'max-content',
                }}
              >
                {logs.map((log, index) => (
                  <div
                    key={index}
                    style={{
                      marginBottom: '2px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <Tooltip label={copiedIndex === index ? 'Copied!' : 'Copy line'} position="left">
                      <ActionIcon
                        size="xs"
                        variant="subtle"
                        color={copiedIndex === index ? 'teal' : 'cyan'}
                        onClick={() => copyToClipboard(log.message, index)}
                        style={{ flexShrink: 0 }}
                      >
                        <IconCopy size={12} />
                      </ActionIcon>
                    </Tooltip>
                    <span style={{ color: '#64b5f6', marginRight: '8px' }}>
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span>{log.message}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </Box>
            </ScrollArea>
          )}
        </Tabs.Panel>
      </Tabs>
    </Paper>
  );
};
