using FluentValidation;
using VehicleParts.DTOs.Customer;

namespace VehicleParts.Validators
{
    /// <summary>Validates customer creation input including vehicle data.</summary>
    public class CreateCustomerDtoValidator : AbstractValidator<CreateCustomerDto>
    {
        public CreateCustomerDtoValidator()
        {
            RuleFor(x => x.FullName).NotEmpty().WithMessage("Customer name is required");
            RuleFor(x => x.Phone).NotEmpty().WithMessage("Phone is required");
            RuleFor(x => x.Email).NotEmpty().EmailAddress().WithMessage("Valid email is required");
            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required")
                .MinimumLength(6).WithMessage("Password must be at least 6 characters long");
            RuleFor(x => x.Vehicle).NotNull().WithMessage("Vehicle details are required");
            When(x => x.Vehicle != null, () =>
            {
                RuleFor(x => x.Vehicle.VehicleNumber).NotEmpty().WithMessage("Vehicle number is required");
                RuleFor(x => x.Vehicle.Make).NotEmpty().WithMessage("Vehicle make is required");
                RuleFor(x => x.Vehicle.Model).NotEmpty().WithMessage("Vehicle model is required");
                RuleFor(x => x.Vehicle.Year).InclusiveBetween(1900, 2030).WithMessage("Valid year is required");
            });
        }
    }
}
