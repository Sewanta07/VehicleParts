using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Invoices;
using VehicleParts.DTOs.Parts;

namespace VehicleParts.Services.Interfaces
{
    public interface IEmailService
    {
        byte[] GenerateInvoicePdf(string customerName, InvoiceDto invoice);
        Task SendInvoiceEmailAsync(string toEmail, string customerName, InvoiceDto invoice);
        Task SendCreditReminderEmailAsync(string toEmail, string customerName, decimal creditBalance);
        Task SendLowStockAlertAsync(string adminEmail, List<PartDto> lowStockParts);
        Task SendPasswordResetEmailAsync(string toEmail, string customerName, string resetUrl);
        Task SendEmailVerificationAsync(string toEmail, string customerName, string verificationUrl);
    }
}
