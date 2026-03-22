// front/src/context/RaceContext.jsx
import { createContext, useContext, useState } from 'react'

const RaceContext = createContext()

export function RaceProvider({ children }) {
  const [raceData, setRaceData] = useState(null)

  const updateRaceData = (data) => {
    setRaceData(data)
  }

  const clearRaceData = () => {
    setRaceData(null)
  }

  return (
    <RaceContext.Provider value={{
      raceData,
      updateRaceData,
      clearRaceData
    }}>
      {children}
    </RaceContext.Provider>
  )
}

export function useRace() {
  return useContext(RaceContext)
}