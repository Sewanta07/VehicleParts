using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System.Collections.Generic;
using System.IO;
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
            // QuestPDF License - Required for latest versions
            QuestPDF.Settings.License = LicenseType.Community;
        }

        private async Task SendEmailWithAttachmentAsync(string toEmail, string subject, string htmlBody, byte[]? attachmentData, string? fileName)
        {
            try
            {
                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(_settings.FromName, _settings.Username));
                message.To.Add(new MailboxAddress("", toEmail));
                message.Subject = subject;

                var bodyBuilder = new BodyBuilder { HtmlBody = htmlBody };
                if (attachmentData != null)
                {
                    bodyBuilder.Attachments.Add(fileName ?? "attachment.pdf", attachmentData, new ContentType("application", "pdf"));
                }
                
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

        public byte[] GenerateInvoicePdf(string customerName, InvoiceDto invoice)
        {
            return Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(28);
                    page.DefaultTextStyle(x => x.FontSize(10).FontFamily("Arial"));

                    page.Header().Row(row =>
                    {
                        row.RelativeItem().Column(col =>
                        {
                            col.Item().Text("VehicleParts").FontSize(22).Bold().FontColor(Colors.Grey.Darken4);
                            col.Item().Text("Invoice Document").FontSize(10).SemiBold().FontColor(Colors.Grey.Medium);
                        });

                        row.ConstantItem(150).AlignRight().Column(col =>
                        {
                            col.Item().AlignRight().Text($"INV-{invoice.Id}").FontSize(20).Bold().FontColor(Colors.Orange.Darken2);
                            col.Item().AlignRight().Text($"Issued {invoice.Date:dd MMM yyyy}").FontSize(9).FontColor(Colors.Grey.Darken1);
                        });
                    });

                    page.Content().PaddingTop(18).Column(col =>
                    {
                        col.Item().PaddingBottom(10).Row(row =>
                        {
                            row.RelativeItem().Background(Colors.Grey.Lighten4).Padding(14).Column(box =>
                            {
                                box.Item().Text("Billed To").FontSize(9).Bold().FontColor(Colors.Grey.Medium);
                                box.Item().Text(customerName).FontSize(13).Bold().FontColor(Colors.Grey.Darken4);
                                box.Item().Text(invoice.CustomerEmail).FontSize(9).FontColor(Colors.Grey.Darken2);
                            });

                            row.ConstantItem(170).Background(Colors.Orange.Lighten4).Padding(14).Column(box =>
                            {
                                box.Item().Text("Status").FontSize(9).Bold().FontColor(Colors.Orange.Darken3);
                                box.Item().Text(invoice.IsPaid ? "PAID" : "PENDING").FontSize(16).Bold().FontColor(Colors.Orange.Darken4);
                                box.Item().Text(invoice.IsCredit ? "Credit sale" : "Cash sale").FontSize(9).FontColor(Colors.Orange.Darken2);
                            });
                        });

                        col.Item().PaddingTop(14).Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.RelativeColumn(3);
                                columns.RelativeColumn();
                                columns.RelativeColumn();
                                columns.RelativeColumn();
                            });

                            table.Header(header =>
                            {
                                header.Cell().Background(Colors.Grey.Darken4).Padding(8).Text("Item").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Grey.Darken4).Padding(8).AlignRight().Text("Qty").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Grey.Darken4).Padding(8).AlignRight().Text("Unit Price").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Grey.Darken4).Padding(8).AlignRight().Text("Subtotal").FontColor(Colors.White).Bold();
                            });

                            foreach (var item in invoice.Items)
                            {
                                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).Text(item.PartName);
                                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).AlignRight().Text(item.Quantity.ToString());
                                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).AlignRight().Text($"Rs {item.UnitPrice:N0}");
                                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(8).AlignRight().Text($"Rs {item.SubTotal:N0}").Bold();
                            }
                        });

                        col.Item().PaddingTop(18).AlignRight().Width(220).Column(summary =>
                        {
                            summary.Item().Row(r =>
                            {
                                r.RelativeItem().Text("Subtotal").FontColor(Colors.Grey.Darken2);
                                r.ConstantItem(100).AlignRight().Text($"Rs {invoice.TotalAmount:N0}").Bold();
                            });

                            if (invoice.DiscountApplied)
                            {
                                summary.Item().PaddingTop(4).Row(r =>
                                {
                                    r.RelativeItem().Text($"Discount ({VehicleParts.Helpers.Constants.DISCOUNT_RATE:P0})").FontColor(Colors.Green.Darken2);
                                    r.ConstantItem(100).AlignRight().Text($"- Rs {invoice.DiscountAmount:N0}").Bold().FontColor(Colors.Green.Darken2);
                                });
                            }

                            summary.Item().PaddingTop(8).BorderTop(1).BorderColor(Colors.Grey.Darken4).Row(r =>
                            {
                                r.RelativeItem().Text("Total").FontSize(12).Bold();
                                r.ConstantItem(100).AlignRight().Text($"Rs {invoice.FinalAmount:N0}").FontSize(16).Bold().FontColor(Colors.Orange.Darken3);
                            });
                        });
                    });

                    page.Footer().PaddingTop(10).AlignCenter().Text("Thank you for choosing VehicleParts.").FontSize(9).FontColor(Colors.Grey.Medium);
                });
            }).GeneratePdf();
        }

        public async Task SendInvoiceEmailAsync(string toEmail, string customerName, InvoiceDto invoice)
        {
            var pdfData = GenerateInvoicePdf(customerName, invoice);

            var itemsHtml = string.Join("", invoice.Items.Select(i =>
                $"<tr><td>{i.PartName}</td><td>{i.Quantity}</td><td>Rs. {i.UnitPrice}</td><td>Rs. {i.SubTotal}</td></tr>"));
            var discountRow = invoice.DiscountApplied
                ? $"<tr><td colspan='3'>Loyalty Discount ({VehicleParts.Helpers.Constants.DISCOUNT_RATE * 100}%)</td><td>- Rs. {invoice.DiscountAmount}</td></tr>" : "";

            var html = $@"
                <div style='font-family:Arial,sans-serif;background:#f8fafc;padding:24px'>
                  <div style='max-width:720px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden'>
                    <div style='padding:24px 28px;background:linear-gradient(135deg,#ff5a1f 0%,#f97316 100%);color:#fff'>
                      <div style='font-size:12px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;opacity:.9'>VehicleParts</div>
                      <div style='font-size:30px;font-weight:800;margin-top:6px'>Invoice INV-{invoice.Id}</div>
                      <div style='font-size:13px;opacity:.95'>Issued {invoice.Date:dd MMM yyyy}</div>
                    </div>
                    <div style='padding:28px'>
                      <p style='margin:0 0 12px 0;color:#111827;font-size:15px'>Dear {customerName},</p>
                      <p style='margin:0 0 20px 0;color:#4b5563;font-size:14px;line-height:1.6'>Please find your invoice summary below. A formatted PDF copy is attached for download or printing.</p>
                      <table style='width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px'>
                        <thead>
                          <tr>
                            <th style='text-align:left;padding:10px;background:#111827;color:#fff'>Part</th>
                            <th style='text-align:left;padding:10px;background:#111827;color:#fff'>Qty</th>
                            <th style='text-align:left;padding:10px;background:#111827;color:#fff'>Unit Price</th>
                            <th style='text-align:left;padding:10px;background:#111827;color:#fff'>Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {itemsHtml}
                          {discountRow}
                          <tr><td colspan='3' style='padding:12px 10px;border-top:1px solid #e5e7eb'><strong>Total</strong></td><td style='padding:12px 10px;border-top:1px solid #e5e7eb'><strong>Rs. {invoice.FinalAmount}</strong></td></tr>
                        </tbody>
                      </table>
                      <div style='display:flex;gap:16px;flex-wrap:wrap'>
                        <div style='background:#f3f4f6;padding:14px 16px;border-radius:12px;min-width:180px'>
                          <div style='font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#6b7280'>Payment Status</div>
                          <div style='font-size:16px;font-weight:800;color:#111827;margin-top:4px'>{(invoice.IsPaid ? "Paid" : "Credit - Pending")}</div>
                        </div>
                        <div style='background:#f3f4f6;padding:14px 16px;border-radius:12px;min-width:180px'>
                          <div style='font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#6b7280'>Invoice Date</div>
                          <div style='font-size:16px;font-weight:800;color:#111827;margin-top:4px'>{invoice.Date:dd MMM yyyy}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>";

            await SendEmailWithAttachmentAsync(toEmail, "Your Invoice - Vehicle Parts System", html, pdfData, $"Invoice_{invoice.Id}.pdf");
        }

        private async Task SendEmailAsync(string toEmail, string subject, string htmlBody)
        {
            await SendEmailWithAttachmentAsync(toEmail, subject, htmlBody, null, null);
        }

        public async Task SendPasswordResetEmailAsync(string toEmail, string customerName, string resetUrl)
        {
            var html = $@"
                <h2>Password Recovery - Vehicle Parts System</h2>
                <p>Dear {customerName},</p>
                <p>We received a request to reset your account password. Use the secure link below to set a new password:</p>
                <p><a href='{resetUrl}'>Reset your password</a></p>
                <p>This link expires shortly for your security.</p>
                <br/><p>Vehicle Parts System</p>";

            await SendEmailAsync(toEmail, "Reset Your Vehicle Parts System Password", html);
        }

        public async Task SendEmailVerificationAsync(string toEmail, string customerName, string verificationUrl)
        {
            var html = $@"
                <h2>Verify Your Email - Vehicle Parts System</h2>
                <p>Dear {customerName},</p>
                <p>Please verify your email address to complete account setup:</p>
                <p><a href='{verificationUrl}'>Verify email address</a></p>
                <p>This verification link will expire shortly.</p>
                <br/><p>Vehicle Parts System</p>";

            await SendEmailAsync(toEmail, "Verify Your Vehicle Parts System Email", html);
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
