using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.DTOs.Purchases;
using VehicleParts.Models;
using VehicleParts.Repositories;

namespace VehicleParts.Services
{
    public class PurchaseInvoiceService : IPurchaseInvoiceService
    {
        private readonly IPurchaseInvoiceRepository _purchaseInvoiceRepository;
        private readonly IPartRepository _partRepository;
        private readonly IVendorRepository _vendorRepository;
        private readonly VehicleParts.Data.AppDbContext _db;

        public PurchaseInvoiceService(IPurchaseInvoiceRepository purchaseInvoiceRepository, IPartRepository partRepository, IVendorRepository vendorRepository, VehicleParts.Data.AppDbContext db)
        {
            _purchaseInvoiceRepository = purchaseInvoiceRepository;
            _partRepository = partRepository;
            _vendorRepository = vendorRepository;
            _db = db;
        }

        public async Task<List<PurchaseInvoiceDto>> GetAllAsync()
        {
            var invoices = await _purchaseInvoiceRepository.GetAllAsync();
            return invoices.Select(MapToDto).ToList();
        }

        public async Task<PurchaseInvoiceDto?> GetByIdAsync(int id)
        {
            var invoice = await _purchaseInvoiceRepository.GetByIdAsync(id);
            if (invoice == null) return null;
            return MapToDto(invoice);
        }

        public async Task<PurchaseInvoiceDto> CreateAsync(CreatePurchaseInvoiceDto dto, int adminId)
        {
            if (dto.Items == null || !dto.Items.Any())
                throw new Exception("Purchase items are required");

            var vendor = await _vendorRepository.GetByIdAsync(dto.VendorId);
            if (vendor == null)
                throw new Exception("Vendor not found");

            await using var transaction = await _db.Database.BeginTransactionAsync();
            try
            {
                decimal total = 0;
                var invoiceItems = new List<PurchaseInvoiceItem>();

                foreach (var item in dto.Items)
                {
                    var part = await _partRepository.GetByIdAsync(item.PartId);
                    if (part == null)
                        throw new Exception($"Part {item.PartId} not found");

                    part.StockQuantity += item.Quantity;
                    part.UnitCost = item.UnitCost; // Update latest unit cost
                    part.UpdatedAt = DateTime.UtcNow;
                    _partRepository.Update(part);
                    
                    var subTotal = item.Quantity * item.UnitCost;
                    total += subTotal;

                    invoiceItems.Add(new PurchaseInvoiceItem
                    {
                        PartId = item.PartId,
                        Quantity = item.Quantity,
                        UnitCost = item.UnitCost
                    });
                }

                var invoice = new PurchaseInvoice
                {
                    VendorId = dto.VendorId,
                    AdminId = adminId,
                    Date = DateTime.UtcNow,
                    PurchaseDate = DateTime.UtcNow,
                    TotalAmount = total,
                    Notes = dto.Notes ?? string.Empty,
                    Items = invoiceItems
                };

                await _purchaseInvoiceRepository.AddAsync(invoice);
                await _db.SaveChangesAsync();
                await transaction.CommitAsync();

                var createdInvoice = await _purchaseInvoiceRepository.GetByIdAsync(invoice.Id);
                if (createdInvoice == null)
                    throw new Exception("Failed to load created purchase invoice.");
                return MapToDto(createdInvoice);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        private PurchaseInvoiceDto MapToDto(PurchaseInvoice invoice)
        {
            return new PurchaseInvoiceDto
            {
                Id = invoice.Id,
                VendorName = invoice.Vendor?.Name ?? "Unknown Vendor",
                Date = invoice.Date,
                TotalAmount = invoice.TotalAmount,
                Notes = invoice.Notes,
                Items = invoice.Items?.Select(i => new PurchaseInvoiceItemDto
                {
                    PartName = i.Part?.Name ?? "Unknown Part",
                    Quantity = i.Quantity,
                    UnitCost = i.UnitCost,
                    SubTotal = i.SubTotal
                }).ToList() ?? new List<PurchaseInvoiceItemDto>()
            };
        }
    }
}
