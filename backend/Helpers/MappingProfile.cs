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
            CreateMap<Customer, CustomerSearchResultDto>()
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.FullName))
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.Email))
                .ForMember(dest => dest.Phone, opt => opt.MapFrom(src => src.Phone))
                .ForMember(dest => dest.RegisteredAt, opt => opt.MapFrom(src => src.CreatedAt));
            CreateMap<Vehicle, VehicleSummaryDto>();

            // Vehicle mappings
            CreateMap<Vehicle, VehicleDto>().ReverseMap();
            CreateMap<Vehicle, CreateVehicleDto>().ReverseMap();

            // Part mappings
            CreateMap<Part, PartDto>()
                .ForMember(dest => dest.VendorName, opt => opt.MapFrom(src => src.Vendor != null ? src.Vendor.Name : string.Empty));
            CreateMap<Part, CreatePartDto>().ReverseMap();
            CreateMap<Part, UpdatePartDto>().ReverseMap();
            CreateMap<CreatePartRequest, Part>();

            // Vendor mappings
            CreateMap<Vendor, VendorDto>();
            CreateMap<Vendor, VendorDto>().ReverseMap();
            CreateMap<Vendor, CreateVendorDto>().ReverseMap();
            CreateMap<Vendor, UpdateVendorDto>().ReverseMap();
            CreateMap<CreateVendorRequest, Vendor>();

            // Invoice (Sales) mappings
            CreateMap<Invoice, InvoiceDto>()
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty));
            CreateMap<InvoiceItem, InvoiceItemDto>()
                .ForMember(dest => dest.PartName, opt => opt.MapFrom(src => src.Part != null ? src.Part.Name : string.Empty));

            // Purchase Invoice mappings
            CreateMap<PurchaseInvoice, DTOs.Purchases.PurchaseInvoiceDto>()
                .ForMember(dest => dest.VendorName, opt => opt.MapFrom(src => src.Vendor != null ? src.Vendor.Name : string.Empty));
            CreateMap<PurchaseInvoiceItem, DTOs.Purchases.PurchaseInvoiceItemDto>()
                .ForMember(dest => dest.PartName, opt => opt.MapFrom(src => src.Part != null ? src.Part.Name : string.Empty));
            CreateMap<DTOs.Purchases.CreatePurchaseInvoiceRequest, PurchaseInvoice>();
            CreateMap<DTOs.Purchases.PurchaseItemRequest, PurchaseInvoiceItem>();

            // Notification mappings
            CreateMap<Notification, NotificationDto>().ReverseMap();

            // PartRequest mappings
            CreateMap<PartRequest, PartRequestDto>()
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty));

            // Review mappings
            CreateMap<Review, ReviewDto>()
                .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer != null ? src.Customer.FullName : string.Empty));

            // Staff mappings
            CreateMap<Staff, DTOs.Staff.StaffDto>()
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.User.FullName))
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.User.Email))
                .ForMember(dest => dest.Phone, opt => opt.MapFrom(src => src.User.Email))
                .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => src.User.IsActive));

            // Financial Report mappings
            CreateMap<Invoice, DTOs.Reports.FinancialReportDto>();
            CreateMap<InvoiceItem, DTOs.Reports.TopPartDto>()
                .ForMember(dest => dest.PartId, opt => opt.MapFrom(src => src.PartId))
                .ForMember(dest => dest.PartName, opt => opt.MapFrom(src => src.Part != null ? src.Part.Name : string.Empty))
                .ForMember(dest => dest.QuantitySold, opt => opt.MapFrom(src => src.Quantity))
                .ForMember(dest => dest.Revenue, opt => opt.MapFrom(src => src.Quantity * src.UnitPrice));
            // RevenueBreakdownDto is mapped manually in service
        }
    }
}
