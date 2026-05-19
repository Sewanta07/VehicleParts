using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.Data;
using VehicleParts.DTOs.CustomerReports;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    public class CustomerReportService : ICustomerReportService
    {
        private readonly AppDbContext _db;

        public CustomerReportService(AppDbContext db)
        {
            _db = db;
        }

        public async Task<List<RegularCustomerDto>> GetRegularCustomersAsync()
        {
            return await _db.Customers
                .Where(c => c.Invoices.Count > 2)
                .OrderByDescending(c => c.Invoices.Count)
                .Select(c => new RegularCustomerDto
                {
                    CustomerId = c.Id,
                    FullName = c.FullName,
                    Phone = c.Phone,
                    TotalVisits = c.Invoices.Count,
                    LastVisit = c.Invoices.Max(i => i.Date)
                }).ToListAsync();
        }

        public async Task<List<HighSpenderDto>> GetHighSpendersAsync()
        {
            var customers = await _db.Customers.Include(c => c.Invoices).ToListAsync();
            return customers
                .OrderByDescending(c => c.Invoices.Sum(i => i.FinalAmount))
                .Take(20)
                .Select(c => new HighSpenderDto
                {
                    CustomerId = c.Id,
                    FullName = c.FullName,
                    Phone = c.Phone,
                    TotalSpent = c.Invoices.Sum(i => i.FinalAmount),
                    TotalInvoices = c.Invoices.Count
                }).ToList();
        }

        public async Task<List<PendingCreditDto>> GetPendingCreditsAsync()
        {
            var oneMonthAgo = DateTime.UtcNow.AddMonths(-1);
            var customers = await _db.Customers.Include(c => c.Invoices).Where(c => c.CreditBalance > 0).ToListAsync();
            
            return customers
                .Where(c => c.Invoices.Any(i => i.IsCredit && !i.IsPaid && i.Date < oneMonthAgo))
                .Select(c => new PendingCreditDto
                {
                    CustomerId = c.Id,
                    FullName = c.FullName,
                    Phone = c.Phone,
                    Email = c.Email,
                    CreditBalance = c.CreditBalance,
                    OldestUnpaidInvoiceDate = c.Invoices.Where(i => i.IsCredit && !i.IsPaid).Min(i => i.Date),
                    DaysOverdue = (int)(DateTime.UtcNow - c.Invoices.Where(i => i.IsCredit && !i.IsPaid).Min(i => i.Date)).TotalDays
                }).ToList();
        }
    }
}
