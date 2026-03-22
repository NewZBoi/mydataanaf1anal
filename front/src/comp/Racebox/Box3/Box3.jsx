// front/src/comp/Racebox/Box3/Box3.jsx
import { useRace } from '../../../context/RaceContext'
import { useDriver } from '../../../context/DriverContext'
import './Box3.css'

function Box3() {
  const { raceData } = useRace()
  const { selectedDrivers } = useDriver()

  const getTotalLaps = () => {
    if (!raceData) return 0
    let count = 0
    Object.values(raceData).forEach(laps => {
      count += laps.length
    })
    return count
  }

  return (
    <div className="box3-container">
      <h1 className="box3-title">Box 3</h1>
      <p className="box3-text">Pit Stop Analysis View</p>
      <div className="box3-info">
        <p>Drivers loaded: {selectedDrivers.length}</p>
        <p>Total laps: {getTotalLaps()}</p>
        <p>Race data: {raceData ? 'Loaded' : 'Not loaded'}</p>
      </div>
    </div>
  )
}

export default Box3