using FluentValidation;
using VehicleParts.DTOs.Vendors;

namespace VehicleParts.Validators
{
    /// <summary>Validates vendor creation input fields.</summary>
    public class CreateVendorDtoValidator : AbstractValidator<CreateVendorDto>
    {
        public CreateVendorDtoValidator()
        {
            RuleFor(x => x.Name).NotEmpty().WithMessage("Vendor name is required")
                .MaximumLength(200).WithMessage("Name must not exceed 200 characters");
            RuleFor(x => x.Email).NotEmpty().EmailAddress().WithMessage("Valid email is required");
            RuleFor(x => x.Phone).NotEmpty().WithMessage("Phone is required");
        }
    }

    /// <summary>Validates vendor update input fields.</summary>
    public class UpdateVendorDtoValidator : AbstractValidator<UpdateVendorDto>
    {
        public UpdateVendorDtoValidator()
        {
            RuleFor(x => x.Name).NotEmpty().WithMessage("Vendor name is required");
            RuleFor(x => x.Email).NotEmpty().EmailAddress().WithMessage("Valid email is required");
            RuleFor(x => x.Phone).NotEmpty().WithMessage("Phone is required");
        }
    }
}
