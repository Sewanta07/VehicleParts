using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.DTOs.AI;
using VehicleParts.Repositories;

namespace VehicleParts.Services.AI
{
    public class VehiclePredictionService : IVehiclePredictionService
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly AppDbContext _dbContext;
        private readonly ILogger<VehiclePredictionService> _logger;

        public VehiclePredictionService(ICustomerRepository customerRepository, AppDbContext dbContext, ILogger<VehiclePredictionService> logger)
        {
            _customerRepository = customerRepository;
            _dbContext = dbContext;
            _logger = logger;
        }

        public async Task<List<VehiclePredictionDto>> GetPredictionsAsync(int customerId)
        {
            try
            {
                var currentYear = DateTime.UtcNow.Year;
                var sixMonthsAgo = DateTime.UtcNow.AddMonths(-6);
                var result = new List<VehiclePredictionDto>();

                // Get customer with vehicles, invoices, appointments
                var customer = await _customerRepository.GetCustomerWithFullDetailsAsync(customerId);
                if (customer == null)
                    throw new Exception("Customer not found");

                foreach (var vehicle in customer.Vehicles)
                {
                    var alerts = new List<PredictionAlertDto>();
                    var vehicleAge = currentYear - vehicle.Year;

                    // All part categories bought by this customer
                    var boughtCategories = customer.Invoices
                        .SelectMany(i => i.Items)
                        .Select(i => i.Part.Category)
                        .ToList();

                    var enginePurchases = boughtCategories.Count(c => c == "Engine");
                    var brakePurchases = boughtCategories.Count(c => c == "Brakes");

                    var lastPurchase = customer.Invoices
                        .OrderByDescending(i => i.CreatedAt)
                        .FirstOrDefault()?.CreatedAt;

                    var lastService = await _dbContext.Appointments
                        .Where(a => a.CustomerId == customer.Id)
                        .Where(a => a.Status == "Completed")
                        .OrderByDescending(a => a.AppointmentDate)
                        .Select(a => (DateTime?)a.AppointmentDate)
                        .FirstOrDefaultAsync();

                    // Rule 1: Engine inspection (10+ years)
                    if (vehicleAge >= 10)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "HIGH",
                            Title = "Engine Inspection Recommended",
                            Message = $"Your {vehicle.Make} {vehicle.Model} is over 10 years old. Engine components may be wearing out. We recommend a full engine inspection.",
                            Icon = "engine",
                            Category = "Engine"
                        });

                    // Rule 2: Brake check (8+ years)
                    if (vehicleAge >= 8)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "MEDIUM",
                            Title = "Brake System Check Advised",
                            Message = "Vehicles over 8 years old often need brake pad replacement. Schedule a brake inspection soon.",
                            Icon = "brake",
                            Category = "Brakes"
                        });

                    // Rule 3: No recent purchase (6+ months)
                    if (lastPurchase == null || lastPurchase < sixMonthsAgo)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "LOW",
                            Title = "Maintenance May Be Due",
                            Message = "You haven't purchased any parts or services in over 6 months. Regular maintenance keeps your vehicle running safely.",
                            Icon = "calendar",
                            Category = "General"
                        });

                    // Rule 4: No recent service (6+ months)
                    if (lastService == null || lastService < sixMonthsAgo)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "MEDIUM",
                            Title = "Service Overdue",
                            Message = "Your last recorded service was over 6 months ago. Book a service appointment to keep your vehicle in top condition.",
                            Icon = "wrench",
                            Category = "Service"
                        });

                    // Rule 5: Battery check (3+ years)
                    if (vehicleAge >= 3)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "LOW",
                            Title = "Battery Health Check",
                            Message = "Car batteries typically last 3-5 years. We recommend a quick voltage check to avoid unexpected failures.",
                            Icon = "battery",
                            Category = "Electrical"
                        });

                    // Rule 6: Suspension check (12+ years)
                    if (vehicleAge >= 12)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "HIGH",
                            Title = "Suspension & Steering Audit",
                            Message = "At 12+ years, suspension bushings and shocks often require replacement for safety and comfort.",
                            Icon = "truck",
                            Category = "Suspension"
                        });

                    // Rule 7: Predictive based on category purchase
                    if (boughtCategories.Contains("Brakes") && (lastPurchase == null || lastPurchase < DateTime.UtcNow.AddYears(-2)))
                        alerts.Add(new PredictionAlertDto {
                            Severity = "MEDIUM",
                            Title = "Brake Wear Re-evaluation",
                            Message = "It's been over 2 years since your last brake-related purchase. We suggest a check-up for pad wear.",
                            Icon = "brake",
                            Category = "Brakes"
                        });

                    // Rule 5: Repeated engine purchases
                    if (enginePurchases >= 2)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "HIGH",
                            Title = "Recurring Engine Part Replacements Detected",
                            Message = "You have replaced engine parts multiple times. This may indicate an underlying engine issue. A full diagnostic is recommended.",
                            Icon = "alert",
                            Category = "Engine"
                        });

                    // Rule 6: Diesel + 7+ years
                    if (string.Equals(vehicle.EngineType, "Diesel", StringComparison.OrdinalIgnoreCase) && vehicleAge >= 7)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "MEDIUM",
                            Title = "Diesel Filter Replacement Likely Needed",
                            Message = "Diesel engines older than 7 years typically need fuel filter and injector servicing. Consider scheduling a diesel service check.",
                            Icon = "fuel",
                            Category = "Engine"
                        });

                    // Rule 7: Electric battery (5+ years)
                    if (string.Equals(vehicle.EngineType, "Electric", StringComparison.OrdinalIgnoreCase) && vehicleAge >= 5)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "MEDIUM",
                            Title = "Battery Health Check Recommended",
                            Message = "Electric vehicle batteries may degrade after 5 years. Have your battery health checked to ensure optimal range and performance.",
                            Icon = "battery",
                            Category = "Electrical"
                        });

                    // Rule 8: Repeated brake purchases
                    if (brakePurchases >= 2)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "HIGH",
                            Title = "Frequent Brake Part Replacements",
                            Message = "You have replaced brake components multiple times. This could indicate a deeper braking system issue. A full brake diagnostic is recommended.",
                            Icon = "alert",
                            Category = "Brakes"
                        });

                    // Rule 9: Very old vehicle (15+ years)
                    if (vehicleAge >= 15)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "HIGH",
                            Title = "Comprehensive Vehicle Check Needed",
                            Message = $"Your {vehicle.Make} {vehicle.Model} is over 15 years old. Multiple systems including suspension, cooling, and electrical components should be inspected regularly.",
                            Icon = "car",
                            Category = "General"
                        });

                    // Rule 10: All good — no predictions
                    if (alerts.Count == 0)
                        alerts.Add(new PredictionAlertDto {
                            Severity = "SUCCESS",
                            Title = "Your Vehicle Looks Good!",
                            Message = "Based on your vehicle's age and service history, no immediate issues are predicted. Keep up with regular maintenance to stay safe.",
                            Icon = "check",
                            Category = "General"
                        });

                    result.Add(new VehiclePredictionDto {
                        VehicleId = vehicle.Id,
                        VehicleNumber = vehicle.VehicleNumber,
                        Make = vehicle.Make,
                        Model = vehicle.Model,
                        Year = vehicle.Year,
                        EngineType = vehicle.EngineType,
                        Predictions = alerts.OrderBy(a => a.Severity switch {
                            "HIGH" => 1,
                            "MEDIUM" => 2,
                            "LOW" => 3,
                            "SUCCESS" => 4,
                            _ => 5
                        }).ToList()
                    });
                }

                _logger.LogInformation("Generated predictions for customer {Id}", customerId);
                return result;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating predictions for customer {Id}", customerId);
                throw;
            }
        }
    }
}
