import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import QuotationList from './components/QuotationList'
import CreateQuotation from './components/CreateQuotation'
import ViewQuotation from './components/ViewQuotation'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/quotations" element={<QuotationList />} />
        <Route path="/quotations/create" element={<CreateQuotation />} />
        <Route path="/quotations/:id" element={<ViewQuotation />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
