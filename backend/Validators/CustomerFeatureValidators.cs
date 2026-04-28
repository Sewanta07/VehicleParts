using FluentValidation;
using VehicleParts.DTOs.Appointments;
using VehicleParts.DTOs.Reviews;
using VehicleParts.DTOs.PartRequests;

namespace VehicleParts.Validators
{
    /// <summary>Validates appointment booking input.</summary>
    public class CreateAppointmentDtoValidator : AbstractValidator<CreateAppointmentDto>
    {
        public CreateAppointmentDtoValidator()
        {
            RuleFor(x => x.AppointmentDate).GreaterThan(DateTime.UtcNow).WithMessage("Appointment date must be in the future");
            RuleFor(x => x.ServiceType).NotEmpty().WithMessage("Service type is required");
        }
    }

    /// <summary>Validates review submission input.</summary>
    public class CreateReviewDtoValidator : AbstractValidator<CreateReviewDto>
    {
        public CreateReviewDtoValidator()
        {
            RuleFor(x => x.Rating).InclusiveBetween(1, 5).WithMessage("Rating must be between 1 and 5");
            RuleFor(x => x.Comment).NotEmpty().WithMessage("Comment is required")
                .MaximumLength(1000).WithMessage("Comment must not exceed 1000 characters");
        }
    }

    /// <summary>Validates part request input.</summary>
    public class CreatePartRequestDtoValidator : AbstractValidator<CreatePartRequestDto>
    {
        public CreatePartRequestDtoValidator()
        {
            RuleFor(x => x.PartName).NotEmpty().WithMessage("Part name is required");
        }
    }
}
