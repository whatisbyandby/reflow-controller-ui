import React from 'react'
import { Container, Grid, Paper, Title, Text, Center, Stack } from '@mantine/core'
import { useSerial } from './hooks/useSerial'
import { useTemperatureChart } from './hooks/useTemperatureChart'
import { usePIDHistory } from './hooks/usePIDHistory'
import { useSerialLogs } from './hooks/useSerialLogs'
import { TemperatureDisplay } from './components/TemperatureDisplay'
import { ControlPanel } from './components/ControlPanel'
import { TemperatureChart } from './components/TemperatureChart'
import { ProfileList } from './components/ProfileList'
import { PIDTermsDisplay } from './components/PIDTermsDisplay'
import { ProfileEditor } from './components/ProfileEditor'

function App() {
  const { connection, latestData, profiles, activeProfile, connect, disconnect, sendCommand } = useSerial()
  const { chartData, status } = useTemperatureChart(latestData)
  const pidReadings = usePIDHistory(latestData)
  const { logs, clearLogs } = useSerialLogs(connection.isConnected)
  const [isProfileEditorOpen, setIsProfileEditorOpen] = React.useState(false)

  const refreshProfiles = async () => {
    await sendCommand('LIST_PROFILES')
  }

  // Auto-refresh profiles when connection is established
  React.useEffect(() => {
    if (connection.isConnected) {
      refreshProfiles()
    }
  }, [connection.isConnected])

  const selectProfile = async (profile: string) => {
    await sendCommand(`SET_PROFILE ${profile}`)
  }

  const removeProfile = async (profile: string) => {
    await sendCommand(`REMOVE_PROFILE ${profile}`)
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#193549' }}>
      <Container size="xl" p="md">
        <Grid gutter="md">
          <Grid.Col span={{ base: 12, md: 3 }}>
            <ControlPanel
              isConnected={connection.isConnected}
              isConnecting={connection.isConnecting}
              error={connection.error}
              data={latestData}
              onConnect={connect}
              onDisconnect={disconnect}
              onSendCommand={sendCommand}
            />
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <TemperatureDisplay data={latestData} onSendCommand={sendCommand} />
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 3 }}>
            <ProfileList
              profiles={profiles}
              isConnected={connection.isConnected}
              currentProfile={latestData?.current_profile}
              onRefreshProfiles={refreshProfiles}
              onSelectProfile={selectProfile}
              onRemoveProfile={removeProfile}
              onNewProfile={() => setIsProfileEditorOpen(true)}
            />
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 8 }}>
            <Paper p="md">
              <Title order={3} c="cyan.1" mb="md">Temperature Chart</Title>
              {chartData.length > 0 || activeProfile ? (
                <TemperatureChart data={chartData} activeProfile={activeProfile} status={status} />
              ) : (
                <Center h={400}>
                  <Stack align="center" gap="xs">
                    <Text c="cyan.2" size="md">
                      {status.toLowerCase() === 'idle'
                        ? 'Start a reflow process to see temperature data or select a profile to see the curve'
                        : 'Waiting for temperature data...'}
                    </Text>
                  </Stack>
                </Center>
              )}
            </Paper>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <PIDTermsDisplay readings={pidReadings} logs={logs} onClearLogs={clearLogs} />
          </Grid.Col>

        </Grid>

        <ProfileEditor
          isConnected={connection.isConnected}
          onSendCommand={sendCommand}
          opened={isProfileEditorOpen}
          onClose={() => setIsProfileEditorOpen(false)}
        />
      </Container>
    </div>
  )
}

export default App


