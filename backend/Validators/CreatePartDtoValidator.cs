using FluentValidation;
using VehicleParts.DTOs.Parts;

namespace VehicleParts.Validators
{
    /// <summary>Validates part creation input fields.</summary>
    public class CreatePartDtoValidator : AbstractValidator<CreatePartDto>
    {
        public CreatePartDtoValidator()
        {
            RuleFor(x => x.Name).NotEmpty().WithMessage("Part name is required")
                .MaximumLength(200).WithMessage("Name must not exceed 200 characters");
            RuleFor(x => x.Category).NotEmpty().WithMessage("Category is required");
            RuleFor(x => x.Price).GreaterThan(0).WithMessage("Price must be greater than 0");
            RuleFor(x => x.StockQuantity).GreaterThanOrEqualTo(0).WithMessage("Stock cannot be negative");
            RuleFor(x => x.VendorId).GreaterThan(0).WithMessage("Vendor is required");
        }
    }
}
