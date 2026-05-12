using FluentValidation;
using VehicleParts.DTOs.Purchases;

namespace VehicleParts.Validators.Purchases
{
    public class CreatePurchaseInvoiceRequestValidator : AbstractValidator<CreatePurchaseInvoiceRequest>
    {
        public CreatePurchaseInvoiceRequestValidator()
        {
            RuleFor(x => x.VendorId)
                .GreaterThan(0).WithMessage("Vendor is required.");
            RuleFor(x => x.Items)
                .NotEmpty().WithMessage("At least one item is required.");
            RuleForEach(x => x.Items).SetValidator(new PurchaseItemRequestValidator());
        }
    }

    public class PurchaseItemRequestValidator : AbstractValidator<PurchaseItemRequest>
    {
        public PurchaseItemRequestValidator()
        {
            RuleFor(x => x.PartId)
                .GreaterThan(0).WithMessage("Part is required.");
            RuleFor(x => x.Quantity)
                .GreaterThan(0).WithMessage("Quantity must be greater than 0.");
            RuleFor(x => x.UnitPrice)
                .GreaterThan(0).WithMessage("Unit price must be greater than 0.");
        }
    }
}
