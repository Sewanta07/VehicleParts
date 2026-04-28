import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import Login from './pages/Login'
import Landing from './pages/Landing'

import AdminDashboard from './pages/admin/Dashboard'
import FinancialReports from './pages/admin/FinancialReports'
import StaffManagement from './pages/admin/StaffManagement'
import PartsManagement from './pages/admin/Parts'
import VendorManagement from './pages/admin/Vendors'

import StaffDashboard from './pages/staff/Dashboard'
import RegisterCustomer from './pages/staff/RegisterCustomer'
import CreateInvoice from './pages/staff/CreateInvoice'
import CustomerHistory from './pages/staff/CustomerHistory'
import SearchCustomer from './pages/staff/SearchCustomer'

import CustomerDashboard from './pages/customer/Dashboard'
import CustomerRegister from './pages/customer/Register'
import PurchaseHistory from './pages/customer/PurchaseHistory'

const Unauthorized = () => (
  <div style={{ textAlign:'center', marginTop:'4rem' }}>
    <h2>Access Denied</h2>
    <p>You do not have permission to view this page.</p>
    <a href="/login">Back to login</a>
  </div>
)

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/customer/register" element={<CustomerRegister />} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['Admin']}><FinancialReports /></ProtectedRoute>} />
        <Route path="/admin/staff" element={<ProtectedRoute allowedRoles={['Admin']}><StaffManagement /></ProtectedRoute>} />
        <Route path="/admin/parts" element={<ProtectedRoute allowedRoles={['Admin']}><PartsManagement /></ProtectedRoute>} />
        <Route path="/admin/vendors" element={<ProtectedRoute allowedRoles={['Admin']}><VendorManagement /></ProtectedRoute>} />

        {/* Staff Routes */}
        <Route path="/staff/dashboard" element={<ProtectedRoute allowedRoles={['Staff']}><StaffDashboard /></ProtectedRoute>} />
        <Route path="/staff/register-customer" element={<ProtectedRoute allowedRoles={['Staff']}><RegisterCustomer /></ProtectedRoute>} />
        <Route path="/staff/create-invoice" element={<ProtectedRoute allowedRoles={['Staff']}><CreateInvoice /></ProtectedRoute>} />
        <Route path="/staff/customer/:id/history" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><CustomerHistory /></ProtectedRoute>} />
        <Route path="/staff/search" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><SearchCustomer /></ProtectedRoute>} />

        {/* Customer Routes */}
        <Route path="/customer/dashboard" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/customer/history" element={<ProtectedRoute allowedRoles={['Customer']}><PurchaseHistory /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
)

export default App
