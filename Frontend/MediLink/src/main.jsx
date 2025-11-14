import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from "sonner";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Toaster
      position="top-right" // 🔧 position options: top-right, bottom-left, etc.
      richColors // 🟢 adds nice success/error colors
      closeButton // ❌ allows user to close manually
      expand={true} 
      toastOptions={{
    duration: 2000,
    style: { fontSize: "14px", borderRadius: "10px" },
  }}
    />
  </StrictMode>,
)
