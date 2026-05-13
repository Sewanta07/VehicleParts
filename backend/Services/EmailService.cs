using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.DTOs.Invoices;
using VehicleParts.DTOs.Parts;
using VehicleParts.Helpers;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _settings;

        public EmailService(IOptions<EmailSettings> settings)
        {
            _settings = settings.Value;
        }

        private async Task SendEmailAsync(string toEmail, string subject, string htmlBody)
        {
            try
            {
                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(_settings.FromName, _settings.Username));
                message.To.Add(new MailboxAddress("", toEmail));
                message.Subject = subject;
                
                var bodyBuilder = new BodyBuilder { HtmlBody = htmlBody };
                message.Body = bodyBuilder.ToMessageBody();

                using var client = new SmtpClient();
                await client.ConnectAsync(_settings.Host, _settings.Port, SecureSocketOptions.StartTls);
                await client.AuthenticateAsync(_settings.Username, _settings.Password);
                await client.SendAsync(message);
                await client.DisconnectAsync(true);
            }
            catch (System.Exception ex)
            {
                System.Console.WriteLine($"Email Service Warning: Failed to send email to {toEmail}. Error: {ex.Message}");
            }
        }

        public async Task SendInvoiceEmailAsync(string toEmail, string customerName, InvoiceDto invoice)
        {
            var itemsHtml = string.Join("", invoice.Items.Select(i =>
                $"<tr><td>{i.PartName}</td><td>{i.Quantity}</td><td>Rs. {i.UnitPrice}</td><td>Rs. {i.SubTotal}</td></tr>"));
            var discountRow = invoice.DiscountApplied
                ? $"<tr><td colspan='3'>Loyalty Discount ({VehicleParts.Helpers.Constants.DISCOUNT_RATE * 100}%)</td><td>- Rs. {invoice.DiscountAmount}</td></tr>" : "";
            var html = $@"
                <h2>Invoice from Vehicle Parts System</h2>
                <p>Dear {customerName},</p>
                <p>Thank you for your purchase. Please find your invoice details below.</p>
                <table border='1' cellpadding='6' cellspacing='0'>
                    <tr><th>Part</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
                    {itemsHtml}
                    {discountRow}
                    <tr><td colspan='3'><strong>Total</strong></td><td><strong>Rs. {invoice.FinalAmount}</strong></td></tr>
                </table>
                <p>Invoice Date: {invoice.Date:dd MMM yyyy}</p>
                <p>Payment Status: {(invoice.IsPaid ? "Paid" : "Credit - Pending")}</p>
                <br/><p>Vehicle Parts System</p>";
            
            await SendEmailAsync(toEmail, "Your Invoice - Vehicle Parts System", html);
        }

        public async Task SendCreditReminderEmailAsync(string toEmail, string customerName, decimal creditBalance)
        {
            var html = $@"
                <h2>Payment Reminder — Vehicle Parts System</h2>
                <p>Dear {customerName},</p>
                <p>This is a friendly reminder that you have an outstanding credit balance of <strong>Rs. {creditBalance}</strong>
                which has been overdue for more than one month.</p>
                <p>Please visit us or contact us to clear your balance at your earliest convenience.</p>
                <br/><p>Vehicle Parts System</p>";
            await SendEmailAsync(toEmail, "Payment Reminder - Vehicle Parts System", html);
        }

        public async Task SendLowStockAlertAsync(string adminEmail, List<PartDto> lowStockParts)
        {
            var partsHtml = string.Join("", lowStockParts.Select(p =>
                $"<tr><td>{p.Name}</td><td>{p.Category}</td><td style='color:red'>{p.StockQuantity}</td></tr>"));
            var html = $@"
                <h2>Low Stock Alert — Vehicle Parts System</h2>
                <p>The following parts have stock below {VehicleParts.Helpers.Constants.LOW_STOCK_THRESHOLD} units and require immediate restocking:</p>
                <table border='1' cellpadding='6' cellspacing='0'>
                    <tr><th>Part Name</th><th>Category</th><th>Current Stock</th></tr>
                    {partsHtml}
                </table>
                <br/><p>Vehicle Parts System — Automated Alert</p>";
            await SendEmailAsync(adminEmail, "Low Stock Alert - Vehicle Parts System", html);
        }
    }
}
