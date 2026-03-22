// front/src/context/SessionContext.jsx
import { createContext, useContext, useState } from 'react'

const SessionContext = createContext()

export function SessionProvider({ children }) {
  const [sessionData, setSessionData] = useState({
    year: 2026,
    event: null,
    session: null
  })

  const updateYear = (year) => {
    setSessionData({
      year: year,
      event: null,
      session: null
    })
  }

  const updateEvent = (event) => {
    setSessionData(prev => ({
      ...prev,
      event: event,
      session: null
    }))
  }

  const updateSession = (session) => {
    setSessionData(prev => ({
      ...prev,
      session: session
    }))
  }

  return (
    <SessionContext.Provider value={{
      sessionData,
      updateYear,
      updateEvent,
      updateSession
    }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  return useContext(SessionContext)
}