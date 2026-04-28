# Vehicle Parts Selling and Inventory Management System
## Milestone 1 Report

**Course:** CS6004 — Software Engineering  
**Date:** April 29, 2026  
**Team Members:** Sewanta, Sahil, Rounak, Ganesh, Aryan

---

## a) Project Overview

### Purpose
The Vehicle Parts Selling and Inventory Management System is a full-stack web application designed to streamline the operations of a vehicle parts retail business. It enables staff to manage inventory, process sales, and track customer relationships, while providing customers with self-service capabilities for profile management, appointment booking, and purchase history viewing.

### Scope
The system covers:
- **Inventory Management:** Parts cataloging, stock tracking, vendor management, and purchase invoicing
- **Sales Processing:** Invoice generation, loyalty discounts, credit tracking, and email notifications
- **Customer Relationship:** Registration, vehicle tracking, purchase history, and appointment scheduling
- **Administrative Oversight:** Financial reporting, staff management, notifications, and analytics
- **Customer Self-Service:** Profile management, appointment booking, part requests, reviews

### Objectives
1. Implement a role-based access control system with three roles: Admin, Staff, and Customer
2. Develop comprehensive inventory management with real-time stock tracking and low-stock alerts
3. Create a sales invoicing system with automatic loyalty discounts and credit management
4. Build customer reporting tools for business intelligence (regulars, high spenders, pending credits)
5. Enable automated email notifications for invoices and credit reminders
6. Provide a responsive web interface accessible to all user roles

---

## b) Technology Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| ASP.NET Core 8.0 Web API | Backend framework |
| Entity Framework Core 8.0 | ORM / Database access |
| PostgreSQL | Relational database |
| JWT Bearer Authentication | Secure role-based auth |
| AutoMapper | Entity ↔ DTO mapping |
| FluentValidation | Input validation |
| MailKit | Email sending (SMTP) |
| BCrypt.Net | Password hashing |
| Swagger / OpenAPI | API documentation |

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 | UI framework |
| Vite 5 | Build tool / dev server |
| React Router DOM 6 | Client-side routing |
| Axios | HTTP client for API calls |
| Tailwind CSS | Utility-first CSS framework |

### Architecture
- **Pattern:** Clean Architecture (Controllers → Services → Repositories → EF Core)
- **Repository Pattern:** Generic `IRepository<T>` with specialized implementations
- **Database Migrations:** EF Core Code-First approach with `dotnet ef migrations`

---

## c) Features and Functionalities

### Feature Completion Status

| # | Feature | Owner | Status |
|---|---------|-------|--------|
| F1 | Financial Reports (daily/monthly/yearly) | Sewanta | ✅ Completed |
| F2 | Staff Registration & Role Management | Sewanta | ✅ Completed |
| F3 | Parts Management (CRUD) | Sahil | ✅ Completed |
| F4 | Purchase Invoices for stock updates | Sahil | ✅ Completed |
| F5 | Vendor Management (CRUD) | Sahil | ✅ Completed |
| F6 | Register customers with vehicle details | Rounak | ✅ Completed |
| F7 | Sell parts and create sales invoices | Rounak | ✅ Completed |
| F8 | View customer details, history, vehicle info | Rounak | ✅ Completed |
| F9 | Customer reports (regulars, high spenders, credits) | Ganesh | ✅ Completed |
| F10 | Search customers (name, phone, ID, vehicle) | Ganesh | ✅ Completed |
| F11 | Send invoices via email to customers | Ganesh | ✅ Completed |
| F12 | Self-register and manage profile & vehicles | Aryan | ✅ Completed |
| F13 | Book appointments, request parts, submit reviews | Aryan | ✅ Completed |
| F14 | View purchase and service history | Aryan | ✅ Completed |
| F15 | Low stock notifications + credit email reminders | Sewanta | ✅ Completed |
| F16 | Loyalty program (10% discount if purchase > 5000) | Sewanta | ✅ Completed |

### API Endpoints

#### Authentication (F2, F12)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/login` | User login, returns JWT token | Public |
| POST | `/api/auth/register` | Customer self-registration | Public |
| GET | `/api/auth/staff` | List all staff users | Admin |
| POST | `/api/auth/staff` | Create new staff user | Admin |
| PUT | `/api/auth/staff/{id}` | Update staff role | Admin |
| DELETE | `/api/auth/staff/{id}` | Deactivate staff user | Admin |

#### Parts Management (F3)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/parts` | List all parts | Admin |
| GET | `/api/parts/low-stock` | List parts with stock < 10 | Admin |
| POST | `/api/parts` | Create a new part | Admin |
| PUT | `/api/parts/{id}` | Update a part | Admin |
| DELETE | `/api/parts/{id}` | Delete a part | Admin |

#### Vendor Management (F5)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/vendors` | List all vendors | Admin |
| POST | `/api/vendors` | Create a vendor | Admin |
| PUT | `/api/vendors/{id}` | Update a vendor | Admin |
| DELETE | `/api/vendors/{id}` | Delete a vendor | Admin |

#### Purchase Invoices (F4)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/purchaseinvoices` | List all purchase invoices | Admin |
| GET | `/api/purchaseinvoices/{id}` | Get purchase invoice details | Admin |
| POST | `/api/purchaseinvoices` | Create purchase invoice (updates stock) | Admin |

#### Customer Management (F6, F8, F10, F12)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/customer` | List all customers | Staff |
| POST | `/api/customer` | Register customer with vehicle | Staff |
| GET | `/api/customer/search?q=` | Search by name/phone/email/vehicle | Staff |
| GET | `/api/customer/{id}/history` | Get customer purchase history | Staff |
| GET | `/api/customer/me` | Get logged-in customer profile | Customer |
| PUT | `/api/customer/me` | Update customer profile | Customer |
| GET | `/api/customer/my-history` | Get own purchase history | Customer |

#### Sales Invoices (F7, F11, F16)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/invoices` | List all sales invoices | Staff/Admin |
| GET | `/api/invoices/{id}` | Get invoice with items | Staff/Admin |
| POST | `/api/invoices` | Create invoice (auto-discount F16, low-stock alert F15) | Staff |
| PUT | `/api/invoices/{id}/pay` | Mark invoice as paid | Staff |
| POST | `/api/invoices/{id}/send-email` | Send invoice email to customer (F11) | Staff |

#### Financial Reports (F1, F9)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reports/financial?type=daily` | Daily revenue report | Admin |
| GET | `/api/reports/daily?date=` | Daily report by date | Admin |
| GET | `/api/reports/monthly?year=&month=` | Monthly report | Admin |
| GET | `/api/reports/yearly?year=` | Yearly report with breakdown | Admin |
| GET | `/api/reports/summary` | Dashboard summary stats | Admin |
| GET | `/api/reports/customers?type=regulars` | Regular customers (5+ purchases) | Staff |
| GET | `/api/reports/customers?type=highSpenders` | Top 10 spenders | Staff |
| GET | `/api/reports/customers?type=pendingCredits` | Customers with outstanding credit | Staff |

#### Appointments (F13)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/appointments` | List all appointments | Staff/Admin |
| GET | `/api/appointments/my` | Get my appointments | Customer |
| POST | `/api/appointments` | Book appointment | Customer |
| PUT | `/api/appointments/{id}/cancel` | Cancel appointment | Customer |

#### Part Requests (F13)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/partrequests` | Submit part request | Customer |
| GET | `/api/partrequests/me` | Get my part requests | Customer |
| GET | `/api/partrequests` | List all requests | Staff/Admin |

#### Reviews (F13)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/reviews` | Submit review (1-5 stars) | Customer |
| GET | `/api/reviews` | List all reviews | Public |

#### Notifications (F15)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/notifications` | Get all notifications | Admin |
| GET | `/api/notifications/unread-count` | Get unread count | Admin |
| PUT | `/api/notifications/{id}/read` | Mark notification as read | Admin |
| PUT | `/api/notifications/read-all` | Mark all as read | Admin |

---

## d) Proof of Work — ER Diagram

```mermaid
erDiagram
    User {
        int Id PK
        string FullName
        string Email UK
        string PasswordHash
        UserRole Role
        DateTime CreatedAt
        bool IsActive
    }

    Customer {
        int Id PK
        string FullName
        string Phone
        string Email
        string Address
        decimal CreditBalance
        int RegisteredByStaffId
        DateTime CreatedAt
    }

    Vehicle {
        int Id PK
        int CustomerId FK
        string VehicleNumber UK
        string Make
        string Model
        int Year
        string Color
    }

    Vendor {
        int Id PK
        string Name
        string ContactPerson
        string Phone
        string Email
        string Address
        DateTime CreatedAt
    }

    Part {
        int Id PK
        string Name
        string Description
        string Category
        decimal Price
        int StockQuantity
        int VendorId FK
        DateTime CreatedAt
        DateTime UpdatedAt
    }

    Invoice {
        int Id PK
        int CustomerId FK
        DateTime Date
        decimal TotalAmount
        bool DiscountApplied
        decimal DiscountAmount
        decimal FinalAmount
        bool IsCredit
        bool IsPaid
        bool EmailSent
        int CreatedByStaffId
        DateTime CreatedAt
    }

    InvoiceItem {
        int Id PK
        int InvoiceId FK
        int PartId FK
        int Quantity
        decimal UnitPrice
        decimal SubTotal
    }

    PurchaseInvoice {
        int Id PK
        int VendorId FK
        int AdminId
        decimal TotalAmount
        DateTime PurchaseDate
        string Notes
    }

    PurchaseInvoiceItem {
        int Id PK
        int PurchaseInvoiceId FK
        int PartId FK
        int Quantity
        decimal UnitPrice
    }

    Appointment {
        int Id PK
        int CustomerId FK
        DateTime AppointmentDate
        string ServiceType
        string Notes
        string Status
        DateTime CreatedAt
    }

    PartRequest {
        int Id PK
        int CustomerId FK
        string PartName
        string Description
        DateTime RequestedAt
        string Status
    }

    Review {
        int Id PK
        int CustomerId FK
        int Rating
        string Comment
        DateTime CreatedAt
    }

    Notification {
        int Id PK
        string Type
        string Message
        bool IsRead
        DateTime CreatedAt
        string TargetRole
    }

    CreditReminder {
        int Id PK
        int CustomerId FK
        DateTime SentAt
        int OverdueDays
    }

    CreditPayment {
        int Id PK
        int CustomerId FK
        int InvoiceId FK
        decimal Amount
        DateTime PaidAt
    }

    Customer ||--o{ Vehicle : "has"
    Customer ||--o{ Invoice : "purchases"
    Customer ||--o{ Appointment : "books"
    Customer ||--o{ PartRequest : "submits"
    Customer ||--o{ Review : "writes"
    Customer ||--o{ CreditReminder : "receives"
    Customer ||--o{ CreditPayment : "makes"
    Vendor ||--o{ Part : "supplies"
    Vendor ||--o{ PurchaseInvoice : "sells to"
    Invoice ||--o{ InvoiceItem : "contains"
    InvoiceItem }o--|| Part : "references"
    PurchaseInvoice ||--o{ PurchaseInvoiceItem : "contains"
    PurchaseInvoiceItem }o--|| Part : "references"
    CreditPayment }o--|| Invoice : "settles"
```

---

## e) Individual Reflection & Task Division

### Task Division Table

| Member | Features Assigned | Min Required | Delivered |
|--------|------------------|-------------|-----------|
| **Sewanta** | F1 (Financial Reports), F2 (Staff Management), F15 (Notifications), F16 (Loyalty Program) | 2 | 4 ✅ |
| **Sahil** | F3 (Parts Management), F4 (Purchase Invoices), F5 (Vendor Management) | 2 | 3 ✅ |
| **Rounak** | F6 (Customer Registration), F7 (Sales Invoices), F8 (Customer Details) | 2 | 3 ✅ |
| **Ganesh** | F9 (Customer Reports), F10 (Customer Search), F11 (Email Invoices) | 2 | 3 ✅ |
| **Aryan** | F12 (Self-Registration), F13 (Appointments/Reviews), F14 (Purchase History) | 2 | 3 ✅ |

### Shared Infrastructure
- **JWT Authentication** — Configured by Sewanta, used by all members
- **IEmailService** — Shared between Ganesh (F11) and Sewanta (F15), no duplication
- **Repository Pattern** — Generic `IRepository<T>` used across all features
- **FluentValidation** — Validators created for all major DTOs
- **AutoMapper** — Centralized mapping profile for all entity-DTO conversions

---

## GitHub Repository

- **Repository:** https://github.com/Sewanta07/VehicleParts
- **Branching Strategy:** Feature branches per member, merged into `dev`, then `master`
- **Tag:** `milestone-1`
- **Branches:** `master`, `dev`, `feature/f1-financial-reports` through `feature/f14-purchase-history`
