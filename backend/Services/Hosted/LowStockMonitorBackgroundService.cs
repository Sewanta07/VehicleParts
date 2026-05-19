using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.DependencyInjection;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services.Hosted
{
    /// <summary>
    /// Periodically scans parts inventory and creates low-stock notifications for Admin/Staff.
    /// </summary>
    public class LowStockMonitorBackgroundService : BackgroundService
    {
        private readonly IServiceProvider _provider;
        private readonly ILogger<LowStockMonitorBackgroundService> _logger;
        private readonly TimeSpan _interval = TimeSpan.FromMinutes(60);

        public LowStockMonitorBackgroundService(IServiceProvider provider, ILogger<LowStockMonitorBackgroundService> logger)
        {
            _provider = provider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("LowStockMonitorBackgroundService started.");
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    using var scope = _provider.CreateScope();
                    var partService = scope.ServiceProvider.GetRequiredService<IPartService>();
                    var notificationService = scope.ServiceProvider.GetRequiredService<INotificationService>();

                    var lowStockParts = await partService.GetLowStockPartsAsync();
                    if (lowStockParts != null && lowStockParts.Any())
                    {
                        foreach (var part in lowStockParts)
                        {
                            var message = $"Low stock alert: {part.Name} only has {part.StockQuantity} units left.";
                            // Create deduped notification (don't spam if one exists in last 24 hours)
                            await notificationService.CreateNotificationIfNotExistsAsync("LowStock", message, "Admin", null, withinMinutes: 60 * 24);
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error checking low stock parts");
                }

                await Task.Delay(_interval, stoppingToken);
            }
            _logger.LogInformation("LowStockMonitorBackgroundService stopping.");
        }
    }
}
