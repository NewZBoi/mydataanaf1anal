// front/src/comp/Lapbox/Box2/Box2.jsx
import { useTelemetry } from '../../../context/TelemetryContext'
import { useDriver } from '../../../context/DriverContext'
import './Box2.css'

function Box2() {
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
    <div className="box2-container">
      <h1 className="box2-title">Box 2</h1>
      <p className="box2-text">Comparison View</p>
      <div className="box2-info">
        <p>Drivers loaded: {selectedDrivers.length}</p>
        <p>Laps selected: {getSelectedLapsCount()}</p>
        <p>Telemetry data: {telemetryData ? 'Loaded' : 'Not loaded'}</p>
      </div>
    </div>
  )
}

export default Box2