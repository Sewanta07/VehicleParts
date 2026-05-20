import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import PrivateRoute from './components/PrivateRoute'
import { ShieldAlert, Ghost } from 'lucide-react'

import Login from './pages/Login'
import Landing from './pages/Landing'
import ForgotPassword from './pages/ForgotPassword'
import VerifyEmail from './pages/VerifyEmail'
import ResetPassword from './pages/ResetPassword'

import AdminDashboard from './pages/admin/Dashboard'
import FinancialReports from './pages/admin/FinancialReports'
import StaffManagement from './pages/admin/StaffManagement'
import PartsManagement from './pages/admin/Parts'
import VendorManagement from './pages/admin/Vendors'
import PurchaseInvoices from './pages/admin/PurchaseInvoices'
import PurchaseInvoiceDetail from './pages/admin/PurchaseInvoiceDetail'
import VendorDetail from './pages/admin/VendorDetail'
import AdminAppointments from './pages/admin/AppointmentManagement'
import AdminPartRequests from './pages/admin/PartRequestManagement'
import AdminReviews from './pages/admin/ReviewManagement'
import AdminCredits from './pages/admin/CreditManagement'

import StaffDashboard from './pages/staff/Dashboard'
import RegisterCustomer from './pages/staff/RegisterCustomer'
import CreateInvoice from './pages/staff/CreateInvoice'
import CustomerHistory from './pages/staff/CustomerHistory'
import SearchCustomer from './pages/staff/SearchCustomer'
import CustomerReports from './pages/staff/CustomerReports'
import SalesInvoices from './pages/staff/SalesInvoices'
import InvoiceDetail from './pages/staff/InvoiceDetail'
import UserProfile from './pages/shared/UserProfile'
import AllCustomers from './pages/staff/AllCustomers'
import StaffAppointments from './pages/staff/AppointmentManagement'
import StaffPartRequests from './pages/staff/PartRequestView'

import CustomerDashboard from './pages/customer/Dashboard'
import CustomerRegister from './pages/customer/Register'
import PurchaseHistory from './pages/customer/PurchaseHistory'
import CustomerProfile from './pages/customer/Profile'

import CustomerAppointments from './pages/customer/Appointments'
import PartRequests from './pages/customer/PartRequests'
import Reviews from './pages/customer/Reviews'
import PredictionsPage from './pages/customer/PredictionsPage'
import HelpSupport from './pages/shared/HelpSupport'
import Notifications from './pages/shared/Notifications'

const Unauthorized = () => (
  <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-8 text-center animate-fade-in">
    <div className="w-24 h-24 bg-danger/10 text-danger rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-danger/5">
      <ShieldAlert size={48} />
    </div>
    <h1 className="text-4xl font-display font-black text-text mb-4 tracking-tight">403 ACCESS DENIED</h1>
    <p className="text-text-muted max-w-md mb-8 font-medium">
      You don't have permission to view this page. Please contact your administrator if you believe this is an error.
    </p>
    <button onClick={() => window.location.href = '/login'} className="vps-button-primary">
      Go to Login
    </button>
  </div>
)

const NotFound = () => (
  <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-8 text-center animate-fade-in">
    <div className="w-24 h-24 bg-brand/10 text-brand rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-brand/5">
      <Ghost size={48} />
    </div>
    <h1 className="text-4xl font-display font-black text-text mb-4 tracking-tight">404 NOT FOUND</h1>
    <p className="text-text-muted max-w-md mb-8 font-medium">
      The page you're looking for doesn't exist. It might have been moved or deleted.
    </p>
    <button onClick={() => window.location.href = '/'} className="vps-button-primary">
      Go Back Home
    </button>
  </div>
)

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes available without authentication */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />
          <Route path="/customer/register" element={<CustomerRegister />} />
          <Route path="/register" element={<CustomerRegister />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Admin Routes - only users with Admin role can access these pages */}
          <Route path="/admin/dashboard" element={<PrivateRoute allowedRoles={['Admin']}><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/reports" element={<PrivateRoute allowedRoles={['Admin']}><FinancialReports /></PrivateRoute>} />
          <Route path="/admin/reports/financial" element={<PrivateRoute allowedRoles={['Admin']}><FinancialReports /></PrivateRoute>} />
          <Route path="/admin/staff" element={<PrivateRoute allowedRoles={['Admin']}><StaffManagement /></PrivateRoute>} />
          <Route path="/admin/parts" element={<PrivateRoute allowedRoles={['Admin']}><PartsManagement /></PrivateRoute>} />
          <Route path="/admin/vendors" element={<PrivateRoute allowedRoles={['Admin']}><VendorManagement /></PrivateRoute>} />
          <Route path="/admin/vendors/:id" element={<PrivateRoute allowedRoles={['Admin']}><VendorDetail /></PrivateRoute>} />
          <Route path="/admin/purchase-invoices" element={<PrivateRoute allowedRoles={['Admin']}><PurchaseInvoices /></PrivateRoute>} />
          <Route path="/admin/purchase-invoices/:id" element={<PrivateRoute allowedRoles={['Admin']}><PurchaseInvoiceDetail /></PrivateRoute>} />
          <Route path="/admin/notifications" element={<PrivateRoute allowedRoles={['Admin']}><Notifications /></PrivateRoute>} />
          <Route path="/admin/profile" element={<PrivateRoute allowedRoles={['Admin']}><UserProfile /></PrivateRoute>} />
          <Route path="/admin/appointments" element={<PrivateRoute allowedRoles={['Admin']}><AdminAppointments /></PrivateRoute>} />
          <Route path="/admin/part-requests" element={<PrivateRoute allowedRoles={['Admin']}><AdminPartRequests /></PrivateRoute>} />
          <Route path="/admin/reviews" element={<PrivateRoute allowedRoles={['Admin']}><AdminReviews /></PrivateRoute>} />
          <Route path="/admin/credits" element={<PrivateRoute allowedRoles={['Admin']}><AdminCredits /></PrivateRoute>} />

          {/* Staff Routes */}
          <Route path="/staff/dashboard" element={<PrivateRoute allowedRoles={['Staff']}><StaffDashboard /></PrivateRoute>} />
          <Route path="/staff/customers/new" element={<PrivateRoute allowedRoles={['Staff','Admin']}><RegisterCustomer /></PrivateRoute>} />
          <Route path="/staff/create-invoice" element={<PrivateRoute allowedRoles={['Staff','Admin']}><CreateInvoice /></PrivateRoute>} />
          <Route path="/staff/sales-invoices/new" element={<PrivateRoute allowedRoles={['Staff','Admin']}><CreateInvoice /></PrivateRoute>} />
          <Route path="/staff/customers/:id" element={<PrivateRoute allowedRoles={['Staff','Admin']}><CustomerHistory /></PrivateRoute>} />
          <Route path="/staff/customers/search" element={<PrivateRoute allowedRoles={['Staff','Admin']}><SearchCustomer /></PrivateRoute>} />
          <Route path="/staff/customers" element={<PrivateRoute allowedRoles={['Staff','Admin']}><AllCustomers /></PrivateRoute>} />
          <Route path="/staff/reports" element={<PrivateRoute allowedRoles={['Staff','Admin']}><CustomerReports /></PrivateRoute>} />
          <Route path="/staff/invoices" element={<PrivateRoute allowedRoles={['Staff','Admin']}><SalesInvoices /></PrivateRoute>} />
          <Route path="/staff/profile" element={<PrivateRoute allowedRoles={['Staff']}><UserProfile /></PrivateRoute>} />
          <Route path="/staff/sales-invoices/:id" element={<PrivateRoute allowedRoles={['Staff','Admin']}><InvoiceDetail /></PrivateRoute>} />
          <Route path="/staff/invoice/:id" element={<PrivateRoute allowedRoles={['Staff','Admin']}><InvoiceDetail /></PrivateRoute>} />
          <Route path="/staff/appointments" element={<PrivateRoute allowedRoles={['Staff','Admin']}><StaffAppointments /></PrivateRoute>} />
          <Route path="/staff/part-requests" element={<PrivateRoute allowedRoles={['Staff','Admin']}><StaffPartRequests /></PrivateRoute>} />
          <Route path="/staff/notifications" element={<PrivateRoute allowedRoles={['Staff','Admin']}><Notifications /></PrivateRoute>} />

          {/* Customer Routes */}
          <Route path="/customer/dashboard" element={<PrivateRoute allowedRoles={['Customer']}><CustomerDashboard /></PrivateRoute>} />
          <Route path="/customer/history" element={<PrivateRoute allowedRoles={['Customer']}><PurchaseHistory /></PrivateRoute>} />
          <Route path="/customer/profile" element={<PrivateRoute allowedRoles={['Customer']}><CustomerProfile /></PrivateRoute>} />
          <Route path="/customer/appointments" element={<PrivateRoute allowedRoles={['Customer']}><CustomerAppointments /></PrivateRoute>} />
          <Route path="/customer/part-requests" element={<PrivateRoute allowedRoles={['Customer']}><PartRequests /></PrivateRoute>} />
          <Route path="/customer/predictions" element={<PrivateRoute allowedRoles={['Customer']}><PredictionsPage /></PrivateRoute>} />
          <Route path="/customer/reviews" element={<PrivateRoute allowedRoles={['Customer']}><Reviews /></PrivateRoute>} />
          <Route path="/customer/notifications" element={<PrivateRoute allowedRoles={['Customer']}><Notifications /></PrivateRoute>} />
          
          <Route path="/support" element={<PrivateRoute allowedRoles={['Admin', 'Staff', 'Customer']}><HelpSupport /></PrivateRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
)

export default App
