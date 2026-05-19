using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using AutoMapper;
using VehicleParts.Data;
using VehicleParts.DTOs.Invoices;
using VehicleParts.Models;
using VehicleParts.Repositories;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services {
public class InvoiceService : IInvoiceService {
  private readonly IInvoiceRepository _invoiceRepository;
  private readonly IPartRepository _partRepository;
  private readonly ICustomerRepository _customerRepository;
  private readonly INotificationService _notificationService;
  private readonly IEmailService _emailService;
  private readonly IMapper _mapper;
  private readonly AppDbContext _db;

  public InvoiceService(IInvoiceRepository invoiceRepository, IPartRepository partRepository,
    ICustomerRepository customerRepository, INotificationService notificationService, 
    IEmailService emailService, IMapper mapper, AppDbContext db) {
    _invoiceRepository = invoiceRepository;
    _partRepository = partRepository;
    _customerRepository = customerRepository;
    _notificationService = notificationService;
    _emailService = emailService;
    _mapper = mapper;
    _db = db;
  }

  public async Task<List<InvoiceDto>> GetAllInvoicesAsync() {
    var invoices = await _invoiceRepository.GetAllAsync();
    return _mapper.Map<List<InvoiceDto>>(invoices);
  }

  public async Task<InvoiceDto?> GetInvoiceByIdAsync(int id) {
    var invoice = await _invoiceRepository.GetByIdAsync(id);
    return invoice == null ? null : _mapper.Map<InvoiceDto>(invoice);
  }

  public async Task<List<InvoiceDto>> GetInvoicesByCustomerAsync(int customerId) {
    var invoices = await _invoiceRepository.GetByCustomerIdAsync(customerId);
    return _mapper.Map<List<InvoiceDto>>(invoices);
  }

  public async Task<InvoiceDto> CreateInvoiceAsync(CreateInvoiceDto dto, int staffId) {
    using var transaction = await _db.Database.BeginTransactionAsync();
    try {
      decimal totalAmount = 0;
      var items = new List<InvoiceItem>();

      foreach (var item in dto.Items) {
        var part = await _partRepository.GetByIdAsync(item.PartId);
        if (part == null) throw new Exception($"Part with ID {item.PartId} not found");
        if (part.StockQuantity < item.Quantity)
          throw new Exception($"Insufficient stock for part: {part.Name}");
        part.StockQuantity -= item.Quantity;
        _partRepository.Update(part);
        
        // F15 — Notifications: Create LowStock alert if stock < 10
        if (part.StockQuantity < VehicleParts.Helpers.Constants.LOW_STOCK_THRESHOLD) {
          await _notificationService.CreateNotificationAsync(
            "LowStock", 
            $"Low stock alert: {part.Name} only has {part.StockQuantity} units left.", 
            "Admin"
          );
          
          // Also send email alert to admin
          var adminEmail = "admin@vehicleparts.com"; // In production this would come from settings or DB
          await _emailService.SendLowStockAlertAsync(adminEmail, new List<VehicleParts.DTOs.Parts.PartDto> {
            _mapper.Map<VehicleParts.DTOs.Parts.PartDto>(part)
          });
        }

        var subTotal = part.Price * item.Quantity;
        totalAmount += subTotal;
        items.Add(new InvoiceItem {
          PartId = item.PartId, Quantity = item.Quantity,
          UnitPrice = part.Price, UnitCost = part.UnitCost, SubTotal = subTotal
        });
      }

      // F16 — Loyalty Program: 10% discount if total > Constants.LOYALTY_THRESHOLD
      bool discountApplied = false;
      decimal discountAmount = 0;
      decimal finalAmount = totalAmount;
      if (totalAmount > VehicleParts.Helpers.Constants.LOYALTY_THRESHOLD) {
        discountAmount = totalAmount * VehicleParts.Helpers.Constants.DISCOUNT_RATE;
        finalAmount = totalAmount - discountAmount;
        discountApplied = true;
      }

      var invoice = new Invoice {
        CustomerId = dto.CustomerId,
        CreatedByStaffId = staffId,
        Date = DateTime.UtcNow,
        TotalAmount = totalAmount,
        DiscountApplied = discountApplied,
        DiscountAmount = discountAmount,
        FinalAmount = finalAmount,
        IsCredit = dto.IsCredit,
        IsPaid = !dto.IsCredit,
        Items = items
      };

      if (dto.IsCredit) {
        var customer = await _customerRepository.GetByIdAsync(dto.CustomerId);
        if (customer == null)
          throw new Exception("Customer not found");
        customer.CreditBalance += finalAmount;
        _customerRepository.Update(customer);
      }

      var created = await _invoiceRepository.CreateAsync(invoice);
      await _db.SaveChangesAsync();
      await transaction.CommitAsync();

      var invoiceDto = _mapper.Map<InvoiceDto>(created);
      
      // F11 — Send Invoice Email to customer
      try {
        var customer = await _customerRepository.GetByIdAsync(dto.CustomerId);
        if (customer != null && !string.IsNullOrEmpty(customer.Email)) {
          await _emailService.SendInvoiceEmailAsync(customer.Email, customer.FullName, invoiceDto);
          await _notificationService.CreateNotificationAsync("Email", $"Invoice INV-{invoiceDto.Id} has been successfully emailed to you.", "Customer", dto.CustomerId);
        }
      } catch (Exception ex) {
        // Log but don't fail the transaction if email fails
        System.Console.WriteLine($"Failed to send invoice email: {ex.Message}");
      }
      
      await _notificationService.CreateNotificationAsync("Invoice", $"New invoice INV-{invoiceDto.Id} generated for customer {dto.CustomerId}.", "Admin");
      await _notificationService.CreateNotificationAsync("Invoice", $"New invoice INV-{invoiceDto.Id} generated for customer {dto.CustomerId}.", "Staff");
      await _notificationService.CreateNotificationAsync("Invoice", $"A new invoice INV-{invoiceDto.Id} has been generated for your recent purchase.", "Customer", dto.CustomerId);

      return invoiceDto;
    } catch {
      await transaction.RollbackAsync();
      throw;
    }
  }

  public async Task<bool> MarkAsPaidAsync(int id) {
    var invoice = await _invoiceRepository.GetByIdAsync(id);
    if (invoice == null) return false;
    invoice.IsPaid = true;
    await _invoiceRepository.UpdateAsync(invoice);
    await _db.SaveChangesAsync();
    
    await _notificationService.CreateNotificationAsync("Payment", $"Payment received for invoice INV-{invoice.Id}.", "Admin");
    await _notificationService.CreateNotificationAsync("Payment", $"Payment received for invoice INV-{invoice.Id}.", "Staff");
    await _notificationService.CreateNotificationAsync("Payment", $"Your payment for invoice INV-{invoice.Id} has been successfully recorded.", "Customer", invoice.CustomerId);
    
    return true;
  }
}
}
