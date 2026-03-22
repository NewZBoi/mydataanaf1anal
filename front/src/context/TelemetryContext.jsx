// front/src/context/TelemetryContext.jsx
import { createContext, useContext, useState } from 'react'

const TelemetryContext = createContext()

export function TelemetryProvider({ children }) {
  const [telemetryData, setTelemetryData] = useState(null)

  const updateTelemetryData = (data) => {
    setTelemetryData(data)
  }

  const clearTelemetryData = () => {
    setTelemetryData(null)
  }

  return (
    <TelemetryContext.Provider value={{
      telemetryData,
      updateTelemetryData,
      clearTelemetryData
    }}>
      {children}
    </TelemetryContext.Provider>
  )
}

export function useTelemetry() {
  return useContext(TelemetryContext)
}