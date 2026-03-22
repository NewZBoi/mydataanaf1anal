// front/src/context/DriverContext.jsx
import { createContext, useContext, useState } from 'react'

const DriverContext = createContext()

export function DriverProvider({ children }) {
  const [availableDrivers, setAvailableDrivers] = useState([])
  const [selectedDrivers, setSelectedDrivers] = useState([])
  const [driverLaps, setDriverLaps] = useState({})

  const updateAvailableDrivers = (drivers) => {
    setAvailableDrivers(drivers)
    setSelectedDrivers([])
    setDriverLaps({})
  }

  const toggleDriver = (driver) => {
    setSelectedDrivers(prev => {
      const exists = prev.find(d => d.rawNumber === driver.rawNumber)
      if (exists) {
        return prev.filter(d => d.rawNumber !== driver.rawNumber)
      } else {
        return [...prev, driver]
      }
    })
  }

  const selectAllDrivers = () => {
    setSelectedDrivers([...availableDrivers])
  }

  const clearSelectedDrivers = () => {
    setSelectedDrivers([])
  }

  const updateDriverLaps = (lapsData) => {
    const formatted = {}
    for (const [driverNumber, laps] of Object.entries(lapsData)) {
      formatted[driverNumber] = {
        laps: laps,
        selectedLaps: []
      }
    }
    setDriverLaps(formatted)
  }

  const toggleLapSelection = (driverNumber, lapNumber) => {
    setDriverLaps(prev => {
      const driver = prev[driverNumber]
      if (!driver) return prev

      const selectedLaps = driver.selectedLaps.includes(lapNumber)
        ? driver.selectedLaps.filter(l => l !== lapNumber)
        : [...driver.selectedLaps, lapNumber]

      return {
        ...prev,
        [driverNumber]: {
          ...driver,
          selectedLaps: selectedLaps
        }
      }
    })
  }

  const selectAllLaps = (driverNumber) => {
    setDriverLaps(prev => {
      const driver = prev[driverNumber]
      if (!driver) return prev

      return {
        ...prev,
        [driverNumber]: {
          ...driver,
          selectedLaps: driver.laps.map(l => l.lapNumber)
        }
      }
    })
  }

  const clearLapSelection = (driverNumber) => {
    setDriverLaps(prev => {
      const driver = prev[driverNumber]
      if (!driver) return prev

      return {
        ...prev,
        [driverNumber]: {
          ...driver,
          selectedLaps: []
        }
      }
    })
  }

  const getSelectedLapsForTelemetry = () => {
    const result = {}
    for (const [driverNumber, data] of Object.entries(driverLaps)) {
      if (data.selectedLaps.length > 0) {
        result[driverNumber] = data.selectedLaps
      }
    }
    return result
  }

  return (
    <DriverContext.Provider value={{
      availableDrivers,
      selectedDrivers,
      driverLaps,
      updateAvailableDrivers,
      toggleDriver,
      selectAllDrivers,
      clearSelectedDrivers,
      updateDriverLaps,
      toggleLapSelection,
      selectAllLaps,
      clearLapSelection,
      getSelectedLapsForTelemetry
    }}>
      {children}
    </DriverContext.Provider>
  )
}

export function useDriver() {
  return useContext(DriverContext)
}