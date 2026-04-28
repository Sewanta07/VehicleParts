using AutoMapper;
using VehicleParts.Models;
using VehicleParts.DTOs.Auth;
using VehicleParts.DTOs.Customer;
using VehicleParts.DTOs.Invoices;
using VehicleParts.DTOs.Parts;
using VehicleParts.DTOs.Vendors;
using VehicleParts.DTOs.Notifications;
using VehicleParts.DTOs.PartRequests;
using VehicleParts.DTOs.Reviews;

namespace VehicleParts.Helpers
{
    /// <summary>AutoMapper profile mapping all entities to their DTOs.</summary>
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // User mappings
            CreateMap<User, RegisterDto>().ReverseMap();

            // Customer mappings
            CreateMap<Customer, CustomerDto>().ReverseMap();
            CreateMap<Customer, CustomerWithVehicleDto>().ReverseMap();
            CreateMap<Customer, CreateCustomerDto>().ReverseMap();
            CreateMap<Customer, UpdateCustomerDto>().ReverseMap();

            // Vehicle mappings
            CreateMap<Vehicle, VehicleDto>().ReverseMap();
            CreateMap<Vehicle, CreateVehicleDto>().ReverseMap();

            // Part mappings
            CreateMap<Part, PartDto>()
                .ForMember(dest => dest.VendorName, opt => opt.MapFrom(src => src.Vendor != null ? src.Vendor.Name : string.Empty));
            CreateMap<Part, CreatePartDto>().ReverseMap();
            CreateMap<Part, UpdatePartDto>().ReverseMap();

            // Vendor mappings
            CreateMap<Vendor, VendorDto>().ReverseMap();
            CreateMap<Vendor, CreateVendorDto>().ReverseMap();
            CreateMap<Vendor, UpdateVendorDto>().ReverseMap();

            // Invoice (Sales) mappings
            CreateMap<Invoice, InvoiceDto>()
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty));
            CreateMap<InvoiceItem, InvoiceItemDto>()
                .ForMember(dest => dest.PartName, opt => opt.MapFrom(src => src.Part != null ? src.Part.Name : string.Empty));

            // Notification mappings
            CreateMap<Notification, NotificationDto>().ReverseMap();

            // PartRequest mappings
            CreateMap<PartRequest, PartRequestDto>()
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty));

            // Review mappings
            CreateMap<Review, ReviewDto>()
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty));
        }
    }
}
