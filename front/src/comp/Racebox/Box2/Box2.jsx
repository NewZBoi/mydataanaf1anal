// front/src/comp/Racebox/Box2/Box2.jsx
import { useRace } from '../../../context/RaceContext'
import { useDriver } from '../../../context/DriverContext'
import './Box2.css'

function Box2() {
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
    <div className="box2-container">
      <h1 className="box2-title">Box 2</h1>
      <p className="box2-text">Stint Analysis View</p>
      <div className="box2-info">
        <p>Drivers loaded: {selectedDrivers.length}</p>
        <p>Total laps: {getTotalLaps()}</p>
        <p>Race data: {raceData ? 'Loaded' : 'Not loaded'}</p>
      </div>
    </div>
  )
}

export default Box2