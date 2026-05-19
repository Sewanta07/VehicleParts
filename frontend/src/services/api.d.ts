import { AxiosResponse } from 'axios';

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
}

// Auth
export function loginUser(payload: any): Promise<AxiosResponse<any>>;
export function registerCustomerUser(payload: any): Promise<AxiosResponse<any>>;
export function requestPasswordReset(payload: any): Promise<AxiosResponse<any>>;
export function resetPassword(payload: any): Promise<AxiosResponse<any>>;
export function verifyEmail(token: string): Promise<AxiosResponse<any>>;
export function resendVerificationEmail(payload: any): Promise<AxiosResponse<any>>;
export function getStaffUsers(): Promise<AxiosResponse<any[]>>;
export function createStaffUser(payload: any): Promise<AxiosResponse<any>>;
export function updateStaffRole(id: number | string, role: string): Promise<AxiosResponse<any>>;
export function deactivateStaffUser(id: number | string): Promise<AxiosResponse<any>>;
export function activateStaffUser(id: number | string): Promise<AxiosResponse<any>>;
export function getMyUserProfile(): Promise<AxiosResponse<any>>;
export function updateMyUserProfile(payload: any): Promise<AxiosResponse<any>>;
export function updateMyUserProfileForm(formData: FormData): Promise<AxiosResponse<any>>;

// Parts
export function getParts(): Promise<AxiosResponse<any[]>>;
export function getLowStockParts(): Promise<AxiosResponse<any[]>>;
export function createPart(payload: any): Promise<AxiosResponse<any>>;
export function updatePart(id: number | string, payload: any): Promise<AxiosResponse<any>>;
export function deletePart(id: number | string): Promise<AxiosResponse<any>>;

// Vendors
export function getVendors(): Promise<AxiosResponse<any[]>>;
export function createVendor(payload: any): Promise<AxiosResponse<any>>;
export function updateVendor(id: number | string, payload: any): Promise<AxiosResponse<any>>;
export function deleteVendor(id: number | string): Promise<AxiosResponse<any>>;

// Reports
export function getReport(type: string, params?: any): Promise<AxiosResponse<any>>;
export function getSummaryReport(): Promise<AxiosResponse<any>>;
export function getFinancialReport(params?: any): Promise<AxiosResponse<any>>;
export function getCustomerReports(type: string): Promise<AxiosResponse<any>>;

// Customers
export function registerCustomerWithVehicle(payload: any): Promise<AxiosResponse<any>>;
export function searchCustomers(query: string): Promise<AxiosResponse<any[]>>;
export function searchCustomersByMode(params: any): Promise<AxiosResponse<any[]>>;
export function getCustomerHistory(id: number | string): Promise<AxiosResponse<any>>;
export function getMyHistory(): Promise<AxiosResponse<any>>;
export function getCustomers(): Promise<AxiosResponse<any[]>>;
export function getMyProfile(): Promise<AxiosResponse<any>>;
export function updateMyProfile(payload: any): Promise<AxiosResponse<any>>;
export function updateMyProfileImage(formData: FormData): Promise<AxiosResponse<any>>;
export function addMyVehicle(payload: any): Promise<AxiosResponse<any>>;
export function removeMyVehicle(vehicleId: number | string): Promise<AxiosResponse<any>>;
export function updateMyVehicle(vehicleId: number | string, payload: any): Promise<AxiosResponse<any>>;
export function getMyAppointmentsHistory(): Promise<AxiosResponse<any>>;
export function getMyPurchaseHistory(): Promise<AxiosResponse<any>>;

// Invoices
export function createInvoice(payload: any): Promise<AxiosResponse<any>>;
export function getInvoices(): Promise<AxiosResponse<any[]>>;
export function getInvoiceById(id: number | string): Promise<AxiosResponse<any>>;
export function downloadInvoicePdf(id: number | string): Promise<AxiosResponse<Blob>>;
export function getInvoicesByCustomer(customerId: number | string): Promise<AxiosResponse<any[]>>;
export function sendInvoiceEmail(id: number | string): Promise<AxiosResponse<any>>;
export function markInvoicePaid(id: number | string): Promise<AxiosResponse<any>>;

// Purchase Invoices
export function createPurchaseInvoice(payload: any): Promise<AxiosResponse<any>>;
export function getPurchaseInvoices(): Promise<AxiosResponse<any[]>>;
export function getPurchaseInvoiceById(id: number | string): Promise<AxiosResponse<any>>;

// Appointments
export function getMyAppointments(): Promise<AxiosResponse<any[]>>;
export function getAllAppointments(): Promise<AxiosResponse<any[]>>;
export function bookAppointment(payload: any): Promise<AxiosResponse<any>>;
export function cancelAppointment(id: number | string): Promise<AxiosResponse<any>>;
export function updateAppointmentStatus(id: number | string, status: string): Promise<AxiosResponse<any>>;
export function addAppointmentRemarks(id: number | string, remarks: string): Promise<AxiosResponse<any>>;

// Notifications
export function getNotifications(): Promise<AxiosResponse<any[]>>;
export function getUnreadNotificationCount(): Promise<AxiosResponse<any>>;
export function markNotificationRead(id: number | string): Promise<AxiosResponse<any>>;
export function markAllNotificationsRead(): Promise<AxiosResponse<any>>;

// Part Requests
export function createPartRequest(payload: any): Promise<AxiosResponse<any>>;
export function getMyPartRequests(): Promise<AxiosResponse<any[]>>;
export function getAllPartRequests(): Promise<AxiosResponse<any[]>>;
export function updatePartRequestStatus(id: number | string, payload: any): Promise<AxiosResponse<any>>;

// Reviews
export function createReview(payload: any): Promise<AxiosResponse<any>>;
export function getReviews(): Promise<AxiosResponse<any[]>>;
export function toggleReviewVisibility(id: number | string): Promise<AxiosResponse<any>>;
export function deleteReview(id: number | string): Promise<AxiosResponse<any>>;

// Credits
export function getUnpaidInvoices(): Promise<AxiosResponse<any[]>>;

import { AxiosInstance } from 'axios';
declare const api: AxiosInstance;
export default api;
