import React from 'react'
import { useSerial } from './hooks/useSerial'
import { useTemperatureChart } from './hooks/useTemperatureChart'
import { usePIDHistory } from './hooks/usePIDHistory'
import { Header } from './components/Header'
import { TemperatureDisplay } from './components/TemperatureDisplay'
import { ControlPanel } from './components/ControlPanel'
import { TemperatureChart } from './components/TemperatureChart'
import { ProfileList } from './components/ProfileList'
import { PIDTermsDisplay } from './components/PIDTermsDisplay'
import './App.css'

function App() {
  const { connection, latestData, profiles, activeProfile, connect, disconnect, sendCommand } = useSerial()
  const { chartData, isRunning, status } = useTemperatureChart(latestData)
  const pidReadings = usePIDHistory(latestData)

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

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#193549' }}>
      <Header isConnected={connection.isConnected} />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr 1fr', // Control Panel, Temperature Display, Profile List
          gridTemplateRows: 'auto',
          gap: '1rem',
          padding: '1rem',
          maxWidth: '1600px',
          margin: '0 auto'
        }}
      >
        <ControlPanel
          isConnected={connection.isConnected}
          isConnecting={connection.isConnecting}
          error={connection.error}
          data={latestData}
          onConnect={connect}
          onDisconnect={disconnect}
          onSendCommand={sendCommand}
        />

        <TemperatureDisplay data={latestData} onSendCommand={sendCommand} />

        <ProfileList
          profiles={profiles}
          isConnected={connection.isConnected}
          currentProfile={latestData?.current_profile}
          onRefreshProfiles={refreshProfiles}
          onSelectProfile={selectProfile}
        />

        <div style={{
          gridColumn: '1 / span 3',
          padding: '1rem',
          border: '1px solid #0d3a58',
          borderRadius: '8px',
          margin: '1rem',
          backgroundColor: '#122738',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
        }}>
          <h3 style={{ color: '#9effff', margin: '0 0 1rem 0' }}>Temperature Chart</h3>
          {chartData.length > 0 || activeProfile ? (
            <TemperatureChart data={chartData} activeProfile={activeProfile} />
          ) : (
            <div style={{
              height: '400px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#5fb3d4',
              flexDirection: 'column'
            }}>
              <div style={{ fontSize: '1rem', marginTop: '0.5rem' }}>
                {status.toLowerCase() === 'idle'
                  ? 'Start a reflow process to see temperature data or select a profile to see the curve'
                  : 'Waiting for temperature data...'}
              </div>
            </div>
          )}
        </div>

        <div style={{ gridColumn: '1 / span 3' }}>
          <PIDTermsDisplay readings={pidReadings} />
        </div>
      </div>
    </div >
  )
}

export default App


