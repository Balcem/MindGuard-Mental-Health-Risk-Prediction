import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './assets/styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#141c2e',
            color: '#e8eef7',
            border: '1px solid #1e2d4a',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px'
          },
          success: { iconTheme: { primary: '#00d4b4', secondary: '#0a0e1a' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#0a0e1a' } }
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
