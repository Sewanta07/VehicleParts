import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5002/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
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
export const getFinancialReport = (params) => api.get('/reports/financial', { params })
/** Fetches customer reports - regulars, highSpenders, pendingCredits (F9). */
export const getCustomerReport = (type) => api.get(`/reports/customers?type=${type}`)

// ===== Customers =====
/** Registers customer with vehicle details in one request. */
export const registerCustomerWithVehicle = (payload) => api.post('/customer', payload)
/** Searches customers by query. */
export const searchCustomers = (query) => api.get('/customer/search', { params: { q: query } })
/** Fetches customer history by id. */
export const getCustomerHistory = (id) => api.get(`/customer/${id}/history`)
/** Fetches logged-in customer purchase history. */
export const getMyHistory = () => api.get('/customer/my-history')
/** Fetches all customers. */
export const getCustomers = () => api.get('/customer')
/** Fetches logged in customer profile. */
export const getMyProfile = () => api.get('/customer/me')
/** Updates logged in customer profile. */
export const updateMyProfile = (payload) => api.put('/customer/me', payload)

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

// ===== Purchase Invoices =====
/** Creates purchase invoice and updates stock. */
export const createPurchaseInvoice = (payload) => api.post('/purchaseinvoices', payload)
/** Gets all purchase invoices. */
export const getPurchaseInvoices = () => api.get('/purchaseinvoices')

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
