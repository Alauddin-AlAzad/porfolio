import { Routes, Route } from 'react-router-dom'

// Pages are not built yet; routes render nothing until the UI step.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="*" element={null} />
    </Routes>
  )
}
