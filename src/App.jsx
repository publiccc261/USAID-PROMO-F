import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Details from './pages/details'
import Funds from './pages/funds'
import Success from './pages/success'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<Details />} />
        <Route path="/funds"   element={<Funds />} />
        <Route path="/success" element={<Success />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App