using MailKit.Net.Smtp;
using MimeKit;

namespace VehicleParts.Services
{
    /// <summary>MailKit-based email service reading SMTP config from appsettings.json.</summary>
    public class MailKitEmailService : IEmailService
    {
        private readonly IConfiguration _config;
        private readonly ILogger<MailKitEmailService> _logger;

        public MailKitEmailService(IConfiguration config, ILogger<MailKitEmailService> logger)
        {
            _config = config;
            _logger = logger;
        }

        /// <summary>Sends an HTML email using MailKit SMTP client.</summary>
        public async Task SendEmailAsync(string to, string subject, string htmlBody)
        {
            await SendEmailAsync(to, to, subject, htmlBody);
        }

        /// <summary>Sends an HTML email using MailKit SMTP client with receiver name.</summary>
        public async Task SendEmailAsync(string toEmail, string toName, string subject, string htmlBody)
        {
            var emailSettings = _config.GetSection("EmailSettings");
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(
                emailSettings["FromName"] ?? "Vehicle Parts System",
                emailSettings["Username"] ?? "noreply@example.com"));
            message.To.Add(new MailboxAddress(toName, toEmail));
            message.Subject = subject;
            message.Body = new TextPart("html") { Text = htmlBody };

            try
            {
                using var smtp = new SmtpClient();
                await smtp.ConnectAsync(
                    emailSettings["Host"] ?? "smtp.gmail.com",
                    int.Parse(emailSettings["Port"] ?? "587"),
                    MailKit.Security.SecureSocketOptions.StartTls);
                await smtp.AuthenticateAsync(
                    emailSettings["Username"] ?? "",
                    emailSettings["Password"] ?? "");
                await smtp.SendAsync(message);
                await smtp.DisconnectAsync(true);
                _logger.LogInformation("Email sent to {To} with subject '{Subject}'", toEmail, subject);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {To}", toEmail);
                throw;
            }
        }
    }
}
