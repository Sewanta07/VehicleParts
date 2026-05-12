import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5004/api'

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
    if (response?.data && Object.prototype.hasOwnProperty.call(response.data, 'success') && Object.prototype.hasOwnProperty.call(response.data, 'data')) {
      return { ...response, data: response.data.data }
    }
    return response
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
/** Updates current admin/staff profile. */
export const updateMyUserProfile = (payload) => api.put('/auth/me', payload)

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

// ===== Reports =====
/** Fetches financial reports by period. */
export const getReport = (type, params) => api.get(`/reports/${type}`, { params })
/** Fetches basic dashboard summary report. */
export const getSummaryReport = () => api.get('/reports/summary')
/** Fetches financial report via unified endpoint (F1). */
export const getFinancialReport = (params) => {
  const { type = 'daily', ...rest } = params || {}
  return api.get(`/reports/${type}`, { params: rest })
}
/** Fetches customer reports - regulars, highSpenders, pendingCredits (F9). */
export const getCustomerReport = (type) => api.get(`/reports/customers?type=${type}`)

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
export const getMyHistory = () => api.get('/customers/me/purchase-history')
/** Fetches all customers. */
export const getCustomers = () => api.get('/customers')
/** Fetches logged in customer profile. */
export const getMyProfile = () => api.get('/customers/me')
/** Updates logged in customer profile. */
export const updateMyProfile = (payload) => api.put('/customers/me', payload)
/** Adds vehicle for logged-in customer. */
export const addMyVehicle = (payload) => api.post('/customers/me/vehicles', payload)
/** Removes logged-in customer's vehicle. */
export const removeMyVehicle = (vehicleId) => api.delete(`/customers/me/vehicles/${vehicleId}`)
/** Gets logged-in customer appointment history. */
export const getMyAppointmentsHistory = () => api.get('/customers/me/appointments')

// ===== Invoices (Sales) =====
/** Creates a new invoice. */
export const createInvoice = (payload) => api.post('/invoices', payload)
/** Fetches all invoices. */
export const getInvoices = () => api.get('/invoices')
/** Fetches a single invoice by id. */
export const getInvoiceById = (id) => api.get(`/invoices/${id}`)
/** Fetches invoices for a single customer. */
export const getInvoicesByCustomer = (customerId) => api.get(`/invoices/customer/${customerId}`)
/** Sends invoice email to customer (F11). */
export const sendInvoiceEmail = (id) => api.post(`/invoices/${id}/send-email`)
/** Marks invoice as paid via required endpoint. */
export const markInvoicePaid = (id) => api.patch(`/sales-invoices/${id}/mark-paid`)

// ===== Purchase Invoices =====
/** Creates purchase invoice and updates stock. */
export const createPurchaseInvoice = (payload) => api.post('/purchase-invoices', payload)
/** Gets all purchase invoices. */
export const getPurchaseInvoices = () => api.get('/purchase-invoices')
/** Gets a purchase invoice by id. */
export const getPurchaseInvoiceById = (id) => api.get(`/purchase-invoices/${id}`)

// ===== Appointments =====
/** Fetches my appointments. */
export const getMyAppointments = () => api.get('/appointments/my')
/** Books service appointment. */
export const bookAppointment = (payload) => api.post('/appointments', payload)
/** Cancels an appointment (F13). */
export const cancelAppointment = (id) => api.put(`/appointments/${id}/cancel`)

// ===== Notifications (F15) =====
/** Fetches all notifications for admin. */
export const getNotifications = () => api.get('/notifications')
/** Gets unread notification count. */
export const getUnreadNotificationCount = () => api.get('/notifications/unread-count')
/** Marks a notification as read. */
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`)
/** Marks all notifications as read. */
export const markAllNotificationsRead = () => api.put('/notifications/read-all')

// ===== Part Requests (F13) =====
/** Creates a part request from customer. */
export const createPartRequest = (payload) => api.post('/partrequests', payload)
/** Gets customer's own part requests. */
export const getMyPartRequests = () => api.get('/partrequests/me')

// ===== Reviews (F13) =====
/** Submits a new review. */
export const createReview = (payload) => api.post('/reviews', payload)
/** Gets all reviews. */
export const getReviews = () => api.get('/reviews')

export default api
