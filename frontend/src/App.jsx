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
import Notifications from './pages/admin/Notifications'
import PurchaseInvoices from './pages/admin/PurchaseInvoices'

import StaffDashboard from './pages/staff/Dashboard'
import RegisterCustomer from './pages/staff/RegisterCustomer'
import CreateInvoice from './pages/staff/CreateInvoice'
import CustomerHistory from './pages/staff/CustomerHistory'
import SearchCustomer from './pages/staff/SearchCustomer'
import CustomerReports from './pages/staff/CustomerReports'
import SalesInvoices from './pages/staff/SalesInvoices'
import InvoiceDetail from './pages/staff/InvoiceDetail'
import UserProfile from './pages/shared/UserProfile'

import CustomerDashboard from './pages/customer/Dashboard'
import CustomerRegister from './pages/customer/Register'
import PurchaseHistory from './pages/customer/PurchaseHistory'
import CustomerProfile from './pages/customer/Profile'

import CustomerAppointments from './pages/customer/Appointments'
import PartRequests from './pages/customer/PartRequests'
import Reviews from './pages/customer/Reviews'
import PredictionsPage from './pages/customer/PredictionsPage'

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
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />
        <Route path="/student" element={<Navigate to="/staff/dashboard" replace />} />
        <Route path="/customer/register" element={<CustomerRegister />} />
        <Route path="/register" element={<CustomerRegister />} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['Admin']}><FinancialReports /></ProtectedRoute>} />
        <Route path="/admin/reports/financial" element={<ProtectedRoute allowedRoles={['Admin']}><FinancialReports /></ProtectedRoute>} />
        <Route path="/admin/staff" element={<ProtectedRoute allowedRoles={['Admin']}><StaffManagement /></ProtectedRoute>} />
        <Route path="/admin/parts" element={<ProtectedRoute allowedRoles={['Admin']}><PartsManagement /></ProtectedRoute>} />
        <Route path="/admin/vendors" element={<ProtectedRoute allowedRoles={['Admin']}><VendorManagement /></ProtectedRoute>} />
        <Route path="/admin/purchase-invoices" element={<ProtectedRoute allowedRoles={['Admin']}><PurchaseInvoices /></ProtectedRoute>} />
        <Route path="/admin/notifications" element={<ProtectedRoute allowedRoles={['Admin']}><Notifications /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['Admin']}><UserProfile /></ProtectedRoute>} />

        {/* Staff Routes */}
        <Route path="/staff/dashboard" element={<ProtectedRoute allowedRoles={['Staff']}><StaffDashboard /></ProtectedRoute>} />
        <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><StaffDashboard /></ProtectedRoute>} />
        <Route path="/staff/register-customer" element={<ProtectedRoute allowedRoles={['Staff']}><RegisterCustomer /></ProtectedRoute>} />
        <Route path="/staff/customers/new" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><RegisterCustomer /></ProtectedRoute>} />
        <Route path="/staff/create-invoice" element={<ProtectedRoute allowedRoles={['Staff']}><CreateInvoice /></ProtectedRoute>} />
        <Route path="/staff/sales-invoices/new" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><CreateInvoice /></ProtectedRoute>} />
        <Route path="/staff/customer/:id/history" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><CustomerHistory /></ProtectedRoute>} />
        <Route path="/staff/customers/:id" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><CustomerHistory /></ProtectedRoute>} />
        <Route path="/staff/search" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><SearchCustomer /></ProtectedRoute>} />
        <Route path="/staff/customers/search" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><SearchCustomer /></ProtectedRoute>} />
        <Route path="/staff/reports" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><CustomerReports /></ProtectedRoute>} />
        <Route path="/staff/invoices" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><SalesInvoices /></ProtectedRoute>} />
        <Route path="/staff/profile" element={<ProtectedRoute allowedRoles={['Staff']}><UserProfile /></ProtectedRoute>} />
        <Route path="/staff/invoice/:id" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><InvoiceDetail /></ProtectedRoute>} />
        <Route path="/staff/sales-invoices/:id" element={<ProtectedRoute allowedRoles={['Staff','Admin']}><InvoiceDetail /></ProtectedRoute>} />

        {/* Customer Routes */}
        <Route path="/customer/dashboard" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/customer/history" element={<ProtectedRoute allowedRoles={['Customer']}><PurchaseHistory /></ProtectedRoute>} />
        <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerProfile /></ProtectedRoute>} />
        <Route path="/customer/appointments" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerAppointments /></ProtectedRoute>} />
        <Route path="/customer/part-requests" element={<ProtectedRoute allowedRoles={['Customer']}><PartRequests /></ProtectedRoute>} />

        <Route path="/customer/predictions" element={<ProtectedRoute allowedRoles={['Customer']}><PredictionsPage /></ProtectedRoute>} />
        <Route path="/customer/reviews" element={<ProtectedRoute allowedRoles={['Customer']}><Reviews /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
)

export default App
