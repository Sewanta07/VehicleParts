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
/** Fetches all vendors from the API. */
export const getVendors = () => api.get('/vendors')
/** Creates a new vendor. */
export const createVendor = (payload) => api.post('/vendors', payload)
/** Updates an existing vendor. */
export const updateVendor = (id, payload) => api.put(`/vendors/${id}`, payload)
/** Deletes a vendor. */
export const deleteVendor = (id) => api.delete(`/vendors/${id}`)
/** Fetches financial reports by period. */
export const getReport = (type, params) => api.get(`/reports/${type}`, { params })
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
/** Creates a new invoice. */
export const createInvoice = (payload) => api.post('/invoices', payload)
/** Fetches invoices for a single customer. */
export const getInvoicesByCustomer = (customerId) => api.get(`/invoices/customer/${customerId}`)

export default api
