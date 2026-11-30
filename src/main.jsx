import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SuperadminProvider } from '@/context/SuperadminContext'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SuperadminProvider>
      <App />
    </SuperadminProvider>
  </StrictMode>,
)
