import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import QuotationList from './components/QuotationList'
import CreateQuotation from './components/CreateQuotation'
import ViewQuotation from './components/ViewQuotation'
import EditQuotation from './components/EditQuotation'
import ProtectedRoute from './components/ProtectedRoute'
import { ThemeProvider } from './context/ThemeContext'

function App() {
  return (
    <ThemeProvider>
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
          <Route path="/quotations/:id/edit" element={
            <ProtectedRoute><EditQuotation /></ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
