// front/src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { SessionProvider } from './context/SessionContext.jsx'
import { DriverProvider } from './context/DriverContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SessionProvider>
      <DriverProvider>
        <App />
      </DriverProvider>
    </SessionProvider>
  </React.StrictMode>,
)