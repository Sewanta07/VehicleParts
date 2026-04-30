import api from './api'

/** Fetches regular customers (more than 2 invoices). */
export const getRegularCustomers = () => api.get('/customer-reports/regulars')

/** Fetches top 20 high spending customers. */
export const getHighSpenders = () => api.get('/customer-reports/high-spenders')

/** Fetches customers with unpaid credit > 1 month. */
export const getPendingCredits = () => api.get('/customer-reports/pending-credits')
