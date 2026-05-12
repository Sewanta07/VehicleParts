using FluentValidation;
using VehicleParts.DTOs.Staff;

namespace VehicleParts.Validators.Staff
{
    public class CreateStaffRequestValidator : AbstractValidator<CreateStaffRequest>
    {
        public CreateStaffRequestValidator()
        {
            RuleFor(x => x.FullName)
                .NotEmpty().WithMessage("Full name is required.")
                .MinimumLength(2).WithMessage("Full name must be at least 2 characters.")
                .MaximumLength(100).WithMessage("Full name must be at most 100 characters.");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required.")
                .EmailAddress().WithMessage("Invalid email address.");

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required.")
                .MinimumLength(8).WithMessage("Password must be at least 8 characters.");

            RuleFor(x => x.Phone)
                .NotEmpty().WithMessage("Phone is required.")
                .Matches("^[0-9]{10}$").WithMessage("Phone must be 10 digits.");

            RuleFor(x => x.Department)
                .NotEmpty().WithMessage("Department is required.")
                .Must(d => new[] { "Sales", "Inventory", "Finance", "Support", "Other" }.Contains(d))
                .WithMessage("Department must be one of: Sales, Inventory, Finance, Support, Other.");
        }
    }
}
