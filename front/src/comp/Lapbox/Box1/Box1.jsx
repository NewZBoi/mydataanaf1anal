// front/src/comp/Lapbox/Box1/Box1.jsx
import { useTelemetry } from '../../../context/TelemetryContext'
import { useDriver } from '../../../context/DriverContext'
import './Box1.css'

function Box1() {
  const { telemetryData } = useTelemetry()
  const { selectedDrivers, driverLaps } = useDriver()

  const getSelectedLapsCount = () => {
    let count = 0
    Object.values(driverLaps).forEach(d => {
      count += d.selectedLaps.length
    })
    return count
  }

  return (
    <div className="box1-container">
      <h1 className="box1-title">Box 1</h1>
      <p className="box1-text">Telemetry Analysis View</p>
      <div className="box1-info">
        <p>Drivers loaded: {selectedDrivers.length}</p>
        <p>Laps selected: {getSelectedLapsCount()}</p>
        <p>Telemetry data: {telemetryData ? 'Loaded' : 'Not loaded'}</p>
      </div>
    </div>
  )
}

export default Box1