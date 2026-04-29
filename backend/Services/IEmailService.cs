namespace VehicleParts.Services
{
    /// <summary>Abstraction for sending emails. Used by F11 (invoice emails) and F15 (credit reminders).</summary>
    public interface IEmailService
    {
        /// <summary>Sends an HTML email to the specified recipient with a display name.</summary>
        Task SendEmailAsync(string toEmail, string toName, string subject, string htmlBody);

        /// <summary>Sends an HTML email to the specified recipient.</summary>
        Task SendEmailAsync(string to, string subject, string htmlBody);
    }
}
