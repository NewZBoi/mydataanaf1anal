// front/src/comp/Lapbox/Box3/Box3.jsx
import { useTelemetry } from '../../../context/TelemetryContext'
import { useDriver } from '../../../context/DriverContext'
import './Box3.css'

function Box3() {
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
    <div className="box3-container">
      <h1 className="box3-title">Box 3</h1>
      <p className="box3-text">Details View</p>
      <div className="box3-info">
        <p>Drivers loaded: {selectedDrivers.length}</p>
        <p>Laps selected: {getSelectedLapsCount()}</p>
        <p>Telemetry data: {telemetryData ? 'Loaded' : 'Not loaded'}</p>
      </div>
    </div>
  )
}

export default Box3