import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { CursorDot } from './components/CursorDot'

createRoot(document.getElementById('root')!).render(<StrictMode><App /><CursorDot /></StrictMode>)
