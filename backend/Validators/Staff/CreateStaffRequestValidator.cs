using FluentValidation;
using VehicleParts.DTOs.Auth;

namespace VehicleParts.Validators.Staff
{
    public class CreateStaffRequestValidator : AbstractValidator<RegisterDto>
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
                .MinimumLength(6).WithMessage("Password must be at least 6 characters.");

            RuleFor(x => x.Phone)
                .NotEmpty().WithMessage("Phone is required.");
        }
    }
}
