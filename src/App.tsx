import { HashRouter, Routes, Route } from 'react-router-dom'
import TripList from './pages/TripList'
import TripDetail from './pages/TripDetail'
import Summary from './pages/Summary'
import SettingsButton from './components/SettingsModal'

export default function App() {
  return (
    <HashRouter>
      <SettingsButton />
      <Routes>
        <Route path="/" element={<TripList />} />
        <Route path="/trip/:id" element={<TripDetail />} />
        <Route path="/trip/:id/summary" element={<Summary />} />
      </Routes>
    </HashRouter>
  )
}
