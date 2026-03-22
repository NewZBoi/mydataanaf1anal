// front/src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { SessionProvider } from './context/SessionContext.jsx'
import { DriverProvider } from './context/DriverContext.jsx'
import { TelemetryProvider } from './context/TelemetryContext.jsx'
import { RaceProvider } from './context/RaceContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SessionProvider>
      <DriverProvider>
        <TelemetryProvider>
          <RaceProvider>
            <App />
          </RaceProvider>
        </TelemetryProvider>
      </DriverProvider>
    </SessionProvider>
  </React.StrictMode>,
)