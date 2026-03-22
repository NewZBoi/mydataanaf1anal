// front/src/comp/Lapbox/Lapbox.jsx
import { useState, useEffect } from 'react'
import { useSession } from '../../context/SessionContext'
import { useDriver } from '../../context/DriverContext'
import { useTelemetry } from '../../context/TelemetryContext'
import Box1 from './Box1/Box1'
import Box2 from './Box2/Box2'
import Box3 from './Box3/Box3'
import './Lapbox.css'

function Lapbox() {
  const { sessionData, updateYear, updateEvent, updateSession } = useSession()
  const {
    availableDrivers,
    selectedDrivers,
    driverLaps,
    updateAvailableDrivers,
    toggleDriver,
    selectAllDrivers,
    updateDriverLaps,
    toggleLapSelection,
    getSelectedLapsForTelemetry
  } = useDriver()
  const { updateTelemetryData } = useTelemetry()

  const [view, setView] = useState('selection')
  const [activeBox, setActiveBox] = useState(1)
  const [sidePanelOpen, setSidePanelOpen] = useState(false)
  const [sidePanelMounted, setSidePanelMounted] = useState(false)

  const [yearOpen, setYearOpen] = useState(false)
  const [eventOpen, setEventOpen] = useState(false)
  const [sessionOpen, setSessionOpen] = useState(false)
  const [driverOpen, setDriverOpen] = useState(false)

  const [events, setEvents] = useState([])
  const [sessions, setSessions] = useState([])

  const [loadingEvents, setLoadingEvents] = useState(false)
  const [loadingSessions, setLoadingSessions] = useState(false)
  const [loadingDrivers, setLoadingDrivers] = useState(false)
  const [loadingLaps, setLoadingLaps] = useState(false)
  const [loadingTelemetry, setLoadingTelemetry] = useState(false)

  const years = [2026, 2025, 2024, 2023, 2022]

  // Keyboard listener for 'B' key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'b' || e.key === 'B') {
        if (view === 'analysis') {
          if (!sidePanelMounted) {
            setSidePanelMounted(true)
            setTimeout(() => setSidePanelOpen(true), 10)
          } else {
            setSidePanelOpen(prev => !prev)
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [view, sidePanelMounted])

  useEffect(() => {
    fetchEvents(sessionData.year)
  }, [])

  useEffect(() => {
    if (sessionData.year) {
      fetchEvents(sessionData.year)
    }
  }, [sessionData.year])

  useEffect(() => {
    if (sessionData.year && sessionData.event) {
      fetchSessions(sessionData.year, sessionData.event)
    }
  }, [sessionData.event])

  useEffect(() => {
    if (sessionData.year && sessionData.event && sessionData.session) {
      fetchDrivers()
    }
  }, [sessionData.session])

  const fetchEvents = async (year) => {
    setLoadingEvents(true)
    setEvents([])
    try {
      const response = await fetch(`/api/events?year=${year}`)
      const data = await response.json()
      setEvents(data)
    } catch (error) {
      console.error('Error fetching events:', error)
    }
    setLoadingEvents(false)
  }

  const fetchSessions = async (year, event) => {
    setLoadingSessions(true)
    setSessions([])
    try {
      const response = await fetch(`/api/sessions?year=${year}&event=${encodeURIComponent(event)}`)
      const data = await response.json()
      setSessions(data)
    } catch (error) {
      console.error('Error fetching sessions:', error)
    }
    setLoadingSessions(false)
  }

  const fetchDrivers = async () => {
    if (!sessionData.year || !sessionData.event || !sessionData.session) return

    setLoadingDrivers(true)
    updateAvailableDrivers([])
    try {
      const response = await fetch(
        `/api/drivers?year=${sessionData.year}&event=${encodeURIComponent(sessionData.event)}&session=${encodeURIComponent(sessionData.session)}`
      )
      const data = await response.json()
      updateAvailableDrivers(data)
    } catch (error) {
      console.error('Error fetching drivers:', error)
    }
    setLoadingDrivers(false)
  }

  const fetchLaps = async () => {
    if (selectedDrivers.length === 0) return

    setLoadingLaps(true)
    const driverNumbers = selectedDrivers.map(d => d.rawNumber).join(',')

    try {
      const response = await fetch(
        `/api/laps?year=${sessionData.year}&event=${encodeURIComponent(sessionData.event)}&session=${encodeURIComponent(sessionData.session)}&drivers=${driverNumbers}`
      )
      const data = await response.json()
      updateDriverLaps(data)
    } catch (error) {
      console.error('Error fetching laps:', error)
    }
    setLoadingLaps(false)
  }

  const fetchTelemetry = async () => {
    const selectedLapsData = getSelectedLapsForTelemetry()

    if (Object.keys(selectedLapsData).length === 0) return

    setLoadingTelemetry(true)

    try {
      const response = await fetch('/api/telemetry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          year: sessionData.year,
          event: sessionData.event,
          session: sessionData.session,
          driverLaps: selectedLapsData
        })
      })
      const data = await response.json()
      updateTelemetryData(data)
      setView('analysis')
      setActiveBox(1)
      setSidePanelMounted(false)
      setSidePanelOpen(false)
    } catch (error) {
      console.error('Error fetching telemetry:', error)
    }
    setLoadingTelemetry(false)
  }

  const handleYearSelect = (year) => {
    updateYear(year)
    setYearOpen(false)
  }

  const handleEventSelect = (event) => {
    updateEvent(event)
    setEventOpen(false)
  }

  const handleSessionSelect = (session) => {
    updateSession(session)
    setSessionOpen(false)
  }

  const closeAllDropdowns = () => {
    setYearOpen(false)
    setEventOpen(false)
    setSessionOpen(false)
    setDriverOpen(false)
  }

  const isDriverSelected = (driver) => {
    return selectedDrivers.some(d => d.rawNumber === driver.rawNumber)
  }

  const getDriverInfo = (driverNumber) => {
    return selectedDrivers.find(d => d.rawNumber === driverNumber)
  }

  const hasSelectedLaps = () => {
    return Object.values(driverLaps).some(d => d.selectedLaps.length > 0)
  }

  const renderActiveBox = () => {
    switch (activeBox) {
      case 1:
        return <Box1 />
      case 2:
        return <Box2 />
      case 3:
        return <Box3 />
      default:
        return <Box1 />
    }
  }

  // Analysis View
  if (view === 'analysis') {
    return (
      <div className="lapbox-container analysis-view">
        {/* Side Panel - only rendered after first B press */}
        {sidePanelMounted && (
          <>
            <div className={`side-panel ${sidePanelOpen ? 'open' : ''}`}>
              <div className="side-panel-header">
                <span className="side-panel-title">Views</span>
                <span className="side-panel-hint">Press B to toggle</span>
              </div>
              <div className="side-panel-options">
                <button
                  className={`side-panel-btn ${activeBox === 1 ? 'active' : ''}`}
                  onClick={() => {
                    setActiveBox(1)
                    setSidePanelOpen(false)
                  }}
                >
                  Box 1
                </button>
                <button
                  className={`side-panel-btn ${activeBox === 2 ? 'active' : ''}`}
                  onClick={() => {
                    setActiveBox(2)
                    setSidePanelOpen(false)
                  }}
                >
                  Box 2
                </button>
                <button
                  className={`side-panel-btn ${activeBox === 3 ? 'active' : ''}`}
                  onClick={() => {
                    setActiveBox(3)
                    setSidePanelOpen(false)
                  }}
                >
                  Box 3
                </button>
              </div>
            </div>

            {/* Overlay */}
            {sidePanelOpen && (
              <div
                className="side-panel-overlay"
                onClick={() => setSidePanelOpen(false)}
              />
            )}
          </>
        )}

        {/* Active Box */}
        <div className="box-container">
          {renderActiveBox()}
        </div>
      </div>
    )
  }

  // Selection View
  return (
    <div className="lapbox-container" onClick={closeAllDropdowns}>
      <div className="dropdowns-row">

        {/* Year Dropdown */}
        <div className="dropdown-wrapper" onClick={(e) => e.stopPropagation()}>
          <label className="dropdown-label">Year</label>
          <div className="custom-dropdown">
            <button
              className={`dropdown-trigger ${yearOpen ? 'open' : ''}`}
              onClick={() => {
                setYearOpen(!yearOpen)
                setEventOpen(false)
                setSessionOpen(false)
                setDriverOpen(false)
              }}
            >
              {sessionData.year}
            </button>
            <div className={`dropdown-menu ${yearOpen ? 'open' : ''}`}>
              {years.map((year) => (
                <div
                  key={year}
                  className="dropdown-option"
                  onClick={() => handleYearSelect(year)}
                >
                  {year}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Event Dropdown */}
        <div className="dropdown-wrapper" onClick={(e) => e.stopPropagation()}>
          <label className="dropdown-label">Event</label>
          <div className="custom-dropdown">
            <button
              className={`dropdown-trigger ${eventOpen ? 'open' : ''} ${!sessionData.event ? 'placeholder' : ''}`}
              onClick={() => {
                setEventOpen(!eventOpen)
                setYearOpen(false)
                setSessionOpen(false)
                setDriverOpen(false)
              }}
            >
              {loadingEvents ? 'Loading...' : (sessionData.event || 'Select Event')}
            </button>
            <div className={`dropdown-menu ${eventOpen ? 'open' : ''}`}>
              {events.map((event) => (
                <div
                  key={event.round}
                  className="dropdown-option"
                  onClick={() => handleEventSelect(event.name)}
                >
                  {event.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Session Dropdown */}
        <div className="dropdown-wrapper" onClick={(e) => e.stopPropagation()}>
          <label className="dropdown-label">Session</label>
          <div className="custom-dropdown">
            <button
              className={`dropdown-trigger ${sessionOpen ? 'open' : ''} ${!sessionData.session ? 'placeholder' : ''}`}
              onClick={() => {
                if (sessionData.event) {
                  setSessionOpen(!sessionOpen)
                  setYearOpen(false)
                  setEventOpen(false)
                  setDriverOpen(false)
                }
              }}
              disabled={!sessionData.event}
            >
              {loadingSessions ? 'Loading...' : (sessionData.session || 'Select Session')}
            </button>
            <div className={`dropdown-menu ${sessionOpen ? 'open' : ''}`}>
              {sessions.map((session) => (
                <div
                  key={session}
                  className="dropdown-option"
                  onClick={() => handleSessionSelect(session)}
                >
                  {session}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Driver Selection Container */}
      <div className="driver-selection-row">
        <div className="dropdown-wrapper" onClick={(e) => e.stopPropagation()}>
          <label className="dropdown-label">Drivers</label>
          <div className="custom-dropdown driver-dropdown">
            <button
              className={`dropdown-trigger ${driverOpen ? 'open' : ''} ${selectedDrivers.length === 0 ? 'placeholder' : ''}`}
              onClick={() => {
                if (sessionData.session && availableDrivers.length > 0) {
                  setDriverOpen(!driverOpen)
                  setYearOpen(false)
                  setEventOpen(false)
                  setSessionOpen(false)
                }
              }}
              disabled={!sessionData.session || loadingDrivers}
            >
              {loadingDrivers
                ? 'Loading drivers...'
                : !sessionData.session
                  ? 'Select Session First'
                  : selectedDrivers.length > 0
                    ? `${selectedDrivers.length} driver(s) selected`
                    : 'Select Drivers'
              }
            </button>
            <div className={`dropdown-menu driver-menu ${driverOpen ? 'open' : ''}`}>
              <div className="driver-menu-buttons">
                <button
                  className="driver-btn select-all-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    selectAllDrivers()
                  }}
                >
                  Select All
                </button>
                <button
                  className="driver-btn fetch-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    setDriverOpen(false)
                    fetchLaps()
                  }}
                  disabled={selectedDrivers.length === 0 || loadingLaps}
                >
                  {loadingLaps ? 'Fetching...' : 'Fetch'}
                </button>
              </div>
              <div className="driver-list">
                {availableDrivers.map((driver) => (
                  <div
                    key={driver.rawNumber}
                    className={`driver-option ${isDriverSelected(driver) ? 'selected' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleDriver(driver)
                    }}
                  >
                    <div className="driver-checkbox">
                      {isDriverSelected(driver) && <span className="checkmark">✓</span>}
                    </div>
                    <img
                      src={driver.photoPath}
                      alt={driver.abbreviation}
                      className="driver-photo"
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                    <span className="driver-abbr">{driver.abbreviation}</span>
                    <span
                      className="driver-number"
                      style={{ color: driver.teamColor }}
                    >
                      {driver.number}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Driver Lap Cards */}
      {Object.keys(driverLaps).length > 0 && (
        <div className="lap-cards-container">
          <div className="lap-cards-row">
            {Object.entries(driverLaps).map(([driverNumber, data]) => {
              const driverInfo = getDriverInfo(driverNumber)
              if (!driverInfo) return null

              return (
                <div key={driverNumber} className="lap-card">
                  <div className="lap-card-header">
                    <img
                      src={driverInfo.photoPath}
                      alt={driverInfo.abbreviation}
                      className="lap-card-photo"
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                    <div className="lap-card-info">
                      <span className="lap-card-name">{driverInfo.abbreviation}</span>
                      <span
                        className="lap-card-number"
                        style={{ color: driverInfo.teamColor }}
                      >
                        {driverInfo.number}
                      </span>
                    </div>
                  </div>
                  <div className="lap-card-laps">
                    {data.laps.map((lap) => (
                      <div
                        key={lap.lapNumber}
                        className={`lap-item ${data.selectedLaps.includes(lap.lapNumber) ? 'selected' : ''} ${lap.isPersonalBest ? 'personal-best' : ''}`}
                        onClick={() => toggleLapSelection(driverNumber, lap.lapNumber)}
                      >
                        <div className="lap-item-checkbox">
                          {data.selectedLaps.includes(lap.lapNumber) && <span className="checkmark">✓</span>}
                        </div>
                        <span className="lap-item-number">Lap {lap.lapNumber}</span>
                        <span className="lap-item-time">{lap.lapTime || 'No time'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Next Button */}
      {hasSelectedLaps() && (
        <button
          className="next-button"
          onClick={fetchTelemetry}
          disabled={loadingTelemetry}
        >
          {loadingTelemetry ? 'Loading Telemetry...' : 'Next'}
        </button>
      )}

    </div>
  )
}

export default Lapbox