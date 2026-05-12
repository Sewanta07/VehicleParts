using System;
using FluentValidation;

namespace VehicleParts.Validators.Reports
{
    public class FinancialReportQueryValidator : AbstractValidator<FinancialReportQuery>
    {
        public FinancialReportQueryValidator()
        {
            RuleFor(x => x.Type)
                .NotEmpty().WithMessage("Type is required.")
                .Must(t => t == "daily" || t == "monthly" || t == "yearly")
                .WithMessage("Type must be 'daily', 'monthly', or 'yearly'.");

            RuleFor(x => x.Year)
                .Cascade(CascadeMode.Stop)
                .Must((x, year) => x.Type == "yearly" || x.Type == "monthly" ? year.HasValue : true)
                .WithMessage("Year is required for monthly and yearly reports.")
                .InclusiveBetween(2000, DateTime.UtcNow.Year)
                .When(x => x.Year.HasValue)
                .WithMessage($"Year must be between 2000 and {DateTime.UtcNow.Year}.");

            RuleFor(x => x.Month)
                .Must(month => !month.HasValue || (month.Value >= 1 && month.Value <= 12))
                .WithMessage("Month must be between 1 and 12.");

            RuleFor(x => x.Month)
                .NotNull().WithMessage("Month is required for monthly reports.")
                .When(x => x.Type == "monthly");

            RuleFor(x => x.Date)
                .NotNull().WithMessage("Date is required for daily reports.")
                .When(x => x.Type == "daily");
        }
    }

    public class FinancialReportQuery
    {
        public string Type { get; set; } = string.Empty;
        public DateTime? Date { get; set; }
        public int? Month { get; set; }
        public int? Year { get; set; }
    }
}
