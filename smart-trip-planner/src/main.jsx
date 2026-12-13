
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { TripProvider } from './context/TripProvider.jsx'
import './index.css'

async function startApp() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./mocks/browser')

    await worker.start({
      onUnhandledRequest: 'bypass',
    })
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <TripProvider>
        <App />
      </TripProvider>
    </StrictMode>,
  )
}

startApp()
