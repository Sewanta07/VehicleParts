using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Services
{
    /// <summary>Background service that runs daily to send credit reminder emails to customers with outstanding balances.</summary>
    public class CreditReminderBackgroundService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<CreditReminderBackgroundService> _logger;

        public CreditReminderBackgroundService(IServiceProvider serviceProvider, ILogger<CreditReminderBackgroundService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        /// <summary>Executes the daily credit reminder check loop.</summary>
        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await SendCreditReminders();
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error in CreditReminderBackgroundService");
                }
                // Run once every 24 hours
                await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
            }
        }

        /// <summary>Queries customers with outstanding credit and sends reminder emails.</summary>
        private async Task SendCreditReminders()
        {
            using var scope = _serviceProvider.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var emailService = scope.ServiceProvider.GetRequiredService<IEmailService>();

            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);

            var customersWithCredit = await db.Customers
                .Where(c => c.CreditBalance > 0)
                .ToListAsync();

            foreach (var customer in customersWithCredit)
            {
                // Check if reminder was sent in the last 30 days
                var lastReminder = await db.CreditReminders
                    .Where(cr => cr.CustomerId == customer.Id)
                    .OrderByDescending(cr => cr.SentAt)
                    .FirstOrDefaultAsync();

                if (lastReminder != null && lastReminder.SentAt > thirtyDaysAgo)
                    continue;

                try
                {
                    var overdueDays = lastReminder != null
                        ? (int)(DateTime.UtcNow - lastReminder.SentAt).TotalDays
                        : 30;

                    await emailService.SendEmailAsync(
                        customer.Email,
                        "Credit Balance Reminder - Vehicle Parts System",
                        $@"<h2>Credit Balance Reminder</h2>
                        <p>Dear {customer.FullName},</p>
                        <p>This is a friendly reminder that you have an outstanding credit balance of <strong>Rs. {customer.CreditBalance:N2}</strong>.</p>
                        <p>Please visit our store or contact us to settle your balance.</p>
                        <p>Thank you,<br/>Vehicle Parts System</p>");

                    db.CreditReminders.Add(new CreditReminder
                    {
                        CustomerId = customer.Id,
                        SentAt = DateTime.UtcNow,
                        OverdueDays = overdueDays
                    });

                    _logger.LogInformation("Credit reminder sent to {Email}, balance: {Balance}", customer.Email, customer.CreditBalance);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Failed to send credit reminder to {Email}", customer.Email);
                }
            }

            await db.SaveChangesAsync();
        }
    }
}
