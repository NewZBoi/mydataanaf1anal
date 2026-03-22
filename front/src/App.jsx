// front/src/App.jsx
import { useState } from 'react'
import './App.css'
import Lapbox from './comp/Lapbox/Lapbox'
import Racebox from './comp/Racebox/Racebox'

function App() {
  const [selection, setSelection] = useState(null)
  const [isOpen, setIsOpen] = useState(false)

  const handleSelection = (value) => {
    setIsOpen(false)
    setSelection(value)
  }

  if (selection) {
    return selection === 'lap' ? <Lapbox /> : <Racebox />
  }

  return (
    <div className="app-container" onClick={() => isOpen && setIsOpen(false)}>
      <div className="dropdown-wrapper">
        <label className="dropdown-label">Select Mode</label>
        <div className="custom-dropdown" onClick={(e) => e.stopPropagation()}>
          <button 
            className={`dropdown-trigger ${isOpen ? 'open' : ''} ${!selection ? 'placeholder' : ''}`}
            onClick={() => setIsOpen(!isOpen)}
          >
            Choose...
          </button>
          <div className={`dropdown-menu ${isOpen ? 'open' : ''}`}>
            <div className="dropdown-option" onClick={() => handleSelection('lap')}>
              Lap
            </div>
            <div className="dropdown-option" onClick={() => handleSelection('race')}>
              Race
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App