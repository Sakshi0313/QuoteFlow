import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import QuotationList from './components/QuotationList'
import CreateQuotation from './components/CreateQuotation'
import ViewQuotation from './components/ViewQuotation'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/quotations" element={
          <ProtectedRoute><QuotationList /></ProtectedRoute>
        } />
        <Route path="/quotations/create" element={
          <ProtectedRoute><CreateQuotation /></ProtectedRoute>
        } />
        <Route path="/quotations/:id" element={
          <ProtectedRoute><ViewQuotation /></ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App
