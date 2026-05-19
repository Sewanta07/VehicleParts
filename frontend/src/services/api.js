import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: apiBaseUrl
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => {
    // Standard unwrap if the response is wrapped in ApiResponse<T>
    const data = response?.data;
    if (data && typeof data === 'object') {
      const hasSuccess = Object.prototype.hasOwnProperty.call(data, 'success') || Object.prototype.hasOwnProperty.call(data, 'Success');
      const hasData = Object.prototype.hasOwnProperty.call(data, 'data') || Object.prototype.hasOwnProperty.call(data, 'Data');
      
      if (hasSuccess && hasData) {
        return { ...response, data: data.data || data.Data };
      }
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ===== Auth =====
/** Authenticates a user and returns token details. */
export const loginUser = (payload) => api.post('/auth/login', payload)
/** Registers a new customer account. */
export const registerCustomerUser = (payload) => api.post('/auth/register', payload)
/** Requests a password reset link. */
export const requestPasswordReset = (payload) => api.post('/auth/forgot-password', payload)
/** Resets password using recovery token. */
export const resetPassword = (payload) => api.post('/auth/reset-password', payload)
/** Verifies customer email using signed token. */
export const verifyEmail = (token) => api.get('/auth/verify-email', { params: { token } })
/** Resends the verification email for an existing account. */
export const resendVerificationEmail = (payload) => api.post('/auth/resend-verification', payload)
/** Fetches all staff users for admin management. */
export const getStaffUsers = () => api.get('/auth/staff')
/** Creates a new staff user account. */
export const createStaffUser = (payload) => api.post('/auth/staff', payload)
/** Updates role of a staff user. */
export const updateStaffRole = (id, role) => api.put(`/auth/staff/${id}`, role, { headers: { 'Content-Type': 'application/json' } })
/** Deactivates a staff user account. */
export const deactivateStaffUser = (id) => api.delete(`/auth/staff/${id}`)
/** Reactivates a staff user account. */
export const activateStaffUser = (id) => api.patch(`/auth/staff/${id}/activate`)
/** Gets current admin/staff profile. */
export const getMyUserProfile = () => api.get('/auth/me')
/** Updates current admin/staff profile (JSON payload). */
export const updateMyUserProfile = (payload) => api.put('/auth/me', payload)
/** Updates current admin/staff profile (multipart form with image). */
export const updateMyUserProfileForm = (formData) => api.put('/auth/me', formData)

// ===== Parts =====
/** Fetches all parts from the API. */
export const getParts = () => api.get('/parts')
/** Fetches low stock parts from the API. */
export const getLowStockParts = () => api.get('/parts/low-stock')
/** Creates a new inventory part. */
export const createPart = (payload) => api.post('/parts', payload)
/** Updates an existing inventory part. */
export const updatePart = (id, payload) => api.put(`/parts/${id}`, payload)
/** Deletes a part from inventory. */
export const deletePart = (id) => api.delete(`/parts/${id}`)

// ===== Vendors =====
/** Fetches all vendors from the API. */
export const getVendors = () => api.get('/vendors')
/** Creates a new vendor. */
export const createVendor = (payload) => api.post('/vendors', payload)
/** Updates an existing vendor. */
export const updateVendor = (id, payload) => api.put(`/vendors/${id}`, payload)
/** Deletes a vendor. */
export const deleteVendor = (id) => api.delete(`/vendors/${id}`)
/** Gets a single vendor by id. */
export const getVendorById = (id) => api.get(`/vendors/${id}`)

// ===== Reports =====
/** Fetches financial reports by period. */
export const getReport = (type, params) => api.get(`/reports/${type}`, { params })
/** Fetches basic dashboard summary report. */
export const getSummaryReport = () => api.get('/reports/summary')
/** Fetches financial report via unified endpoint (F1). */
/** Fetches financial report via unified endpoint (F1). */
export const getFinancialReport = (params) => {
  return api.get('/reports/financial', { params });
}
/** Fetches customer reports - regulars, highSpenders, pendingCredits (F9). */
export const getCustomerReports = (type) => {
  const map = {
    regulars: 'regulars',
    highSpenders: 'high-spenders',
    pendingCredits: 'pending-credits'
  };
  return api.get(`/customer-reports/${map[type]}`);
}

// ===== Customers =====
/** Registers customer with vehicle details in one request. */
export const registerCustomerWithVehicle = (payload) => api.post('/customers', payload)
/** Searches customers by query. */
export const searchCustomers = (query) => api.get('/customers/search', { params: { query } })
/** Searches customers using explicit mode-specific parameters. */
export const searchCustomersByMode = (params) => api.get('/customers/search', { params })
/** Fetches customer history by id. */
export const getCustomerHistory = (id) => api.get(`/customers/${id}/history`)
/** Fetches logged-in customer purchase history. */
export const getMyHistory = () => api.get('/customers/my-history')
/** Fetches all customers. */
export const getCustomers = () => api.get('/customers')
/** Fetches logged in customer profile. */
export const getMyProfile = () => api.get('/customers/me')
/** Updates logged in customer profile. */
export const updateMyProfile = (payload) => api.put('/customers/me', payload)
/** Updates logged in customer profile image. */
export const updateMyProfileImage = (formData) => api.put('/customers/me/profile-image', formData)
/** Adds vehicle for logged-in customer. */
export const addMyVehicle = (payload) => api.post('/customers/me/vehicles', payload)
/** Removes logged-in customer's vehicle. */
export const removeMyVehicle = (vehicleId) => api.delete(`/customers/me/vehicles/${vehicleId}`)
/** Updates a logged-in customer's vehicle. */
export const updateMyVehicle = (vehicleId, payload) => api.put(`/customers/me/vehicles/${vehicleId}`, payload)
/** Gets logged-in customer appointment history. */
export const getMyAppointmentsHistory = () => api.get('/customers/me/appointments')
/** Gets logged-in customer purchase history with items. */
export const getMyPurchaseHistory = () => api.get('/customers/me/purchase-history')

// ===== Invoices (Sales) =====
/** Creates a new invoice. */
export const createInvoice = (payload) => api.post('/invoices', payload)
/** Fetches all invoices. */
export const getInvoices = () => api.get('/invoices')
/** Fetches a single invoice by id. */
export const getInvoiceById = (id) => api.get(`/invoices/${id}`)
/** Downloads a PDF copy of an invoice. */
export const downloadInvoicePdf = (id) => api.get(`/invoices/${id}/pdf`, { responseType: 'blob' })
/** Fetches invoices for a single customer. */
export const getInvoicesByCustomer = (customerId) => api.get(`/invoices/customer/${customerId}`)
/** Sends invoice email to customer (F11). */
export const sendInvoiceEmail = (id) => api.post(`/invoices/${id}/send-email`)
/** Marks invoice as paid. */
export const markInvoicePaid = (id) => api.put(`/invoices/${id}/pay`)

// ===== Purchase Invoices =====
/** Creates purchase invoice and updates stock. */
export const createPurchaseInvoice = (payload) => api.post('/purchase-invoices', payload)
/** Gets all purchase invoices. */
export const getPurchaseInvoices = () => api.get('/purchase-invoices')
/** Gets a purchase invoice by id. */
export const getPurchaseInvoiceById = (id) => api.get(`/purchase-invoices/${id}`)

// ===== Appointments =====
/** Fetches my appointments (customer). */
export const getMyAppointments = () => api.get('/appointments/my')
/** Fetches all appointments (admin/staff). */
export const getAllAppointments = () => api.get('/appointments')
/** Books service appointment. */
export const bookAppointment = (payload) => api.post('/appointments', payload)
/** Cancels an appointment. */
export const cancelAppointment = (id) => api.put(`/appointments/${id}/cancel`)
/** Updates appointment status (admin/staff). */
export const updateAppointmentStatus = (id, status) => api.put(`/appointments/${id}/status`, JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } })
/** Adds remarks to appointment (admin/staff). */
export const addAppointmentRemarks = (id, remarks) => api.put(`/appointments/${id}/remarks`, JSON.stringify(remarks), { headers: { 'Content-Type': 'application/json' } })

// ===== Notifications (F15) =====
/** Fetches all notifications for admin. */
export const getNotifications = () => api.get('/notifications')
/** Gets unread notification count. */
export const getUnreadNotificationCount = () => api.get('/notifications/unread-count')
/** Marks a notification as read. */
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`)
/** Marks all notifications as read. */
export const markAllNotificationsRead = () => api.put('/notifications/read-all')

// ===== Part Requests =====
/** Creates a part request from customer. */
export const createPartRequest = (payload) => api.post('/partrequests', payload)
/** Gets customer's own part requests. */
export const getMyPartRequests = () => api.get('/partrequests/me')
/** Gets all part requests (admin/staff). */
export const getAllPartRequests = () => api.get('/partrequests')
/** Updates part request status (admin/staff). */
export const updatePartRequestStatus = (id, payload) => api.put(`/partrequests/${id}/status`, payload)

// ===== Reviews =====
/** Submits a new review. */
export const createReview = (payload) => api.post('/reviews', payload)
/** Gets all reviews. */
export const getReviews = () => api.get('/reviews')
/** Toggles review visibility (admin). */
export const toggleReviewVisibility = (id) => api.put(`/reviews/${id}/visibility`)
/** Deletes a review (admin). */
export const deleteReview = (id) => api.delete(`/reviews/${id}`)

// ===== Credits / Payments =====
/** Gets unpaid invoices for credit management. */
export const getUnpaidInvoices = () => api.get('/invoices?unpaid=true')

export default api
