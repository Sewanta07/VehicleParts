using FluentValidation;
using VehicleParts.DTOs.Parts;
using VehicleParts.Data;
using System.Linq;

namespace VehicleParts.Validators.Parts
{
    public class UpdatePartRequestValidator : AbstractValidator<UpdatePartDto>
    {
        public UpdatePartRequestValidator(AppDbContext db)
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Name is required.")
                .MaximumLength(200).WithMessage("Name must be at most 200 characters.");
            RuleFor(x => x.Description)
                .NotEmpty().WithMessage("Description is required.");
            RuleFor(x => x.Category)
                .NotEmpty().WithMessage("Category is required.");
            RuleFor(x => x.Price)
                .GreaterThan(0).WithMessage("Price must be greater than 0.");
            RuleFor(x => x.UnitCost)
                .GreaterThanOrEqualTo(0).WithMessage("Unit cost cannot be negative.");
            RuleFor(x => x.StockQuantity)
                .GreaterThanOrEqualTo(0).WithMessage("Stock quantity cannot be negative.");
            RuleFor(x => x.VendorId)
                .GreaterThan(0).WithMessage("Vendor is required.")
                .Must((model, vendorId) => db.Vendors.Any(v => v.Id == vendorId))
                .WithMessage("Vendor does not exist.");
        }
    }
}
