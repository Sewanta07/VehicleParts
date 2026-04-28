using FluentValidation;
using VehicleParts.DTOs.Invoices;

namespace VehicleParts.Validators
{
    /// <summary>Validates sales invoice creation input.</summary>
    public class CreateInvoiceDtoValidator : AbstractValidator<CreateInvoiceDto>
    {
        public CreateInvoiceDtoValidator()
        {
            RuleFor(x => x.CustomerId).GreaterThan(0).WithMessage("Customer is required");
            RuleFor(x => x.Items).NotEmpty().WithMessage("At least one item is required");
            RuleForEach(x => x.Items).ChildRules(item =>
            {
                item.RuleFor(i => i.PartId).GreaterThan(0).WithMessage("Part is required");
                item.RuleFor(i => i.Quantity).GreaterThan(0).WithMessage("Quantity must be at least 1");
            });
        }
    }
}
