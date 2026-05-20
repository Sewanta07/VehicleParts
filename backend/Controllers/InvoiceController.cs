using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using VehicleParts.DTOs.Invoices;
using VehicleParts.Services;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Controllers
{
    [ApiController]
    [Route("api/invoices")]
    public class InvoiceController : ControllerBase
    {
        private readonly IInvoiceService _invoiceService;
        private readonly IEmailService _emailService;
        private readonly CustomerService _customerService;

        public InvoiceController(IInvoiceService invoiceService, IEmailService emailService, CustomerService customerService)
        {
            _invoiceService = invoiceService;
            _emailService = emailService;
            _customerService = customerService;
        }

        /// <summary>Returns all invoices based on users role.</summary>
        [HttpGet]
        [Authorize(Roles = "Admin,Staff,Customer")]
        public async Task<IActionResult> GetAllInvoices()
        {
            try
            {
                var role = User.FindFirst(ClaimTypes.Role)?.Value;
                if (role == "Customer")
                {
                    var customerIdString = User.FindFirst("CustomerId")?.Value;
                    if (string.IsNullOrEmpty(customerIdString) || !int.TryParse(customerIdString, out int customerId))
                        return BadRequest(new { message = "Invalid customer token" });
                    var customerInvoices = await _invoiceService.GetInvoicesByCustomerAsync(customerId);
                    return Ok(customerInvoices);
                }
                var invoices = await _invoiceService.GetAllInvoicesAsync();
                return Ok(invoices);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Returns a specific invoice by the id.</summary>
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,Staff,Customer")]
        public async Task<IActionResult> GetInvoice(int id)
        {
            try
            {
                var invoice = await _invoiceService.GetInvoiceByIdAsync(id);
                if (invoice == null) return NotFound(new { message = "Invoice not found" });
                
                var role = User.FindFirst(ClaimTypes.Role)?.Value;
                if (role == "Customer")
                {
                    var customerIdString = User.FindFirst("CustomerId")?.Value;
                    if (string.IsNullOrEmpty(customerIdString) || !int.TryParse(customerIdString, out int customerId))
                        return BadRequest(new { message = "Invalid customer token" });
                    
                    if (invoice.CustomerId != customerId)
                        return Forbid();
                }

                return Ok(invoice);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Returns a printable PDF copy of an invoice.</summary>
        [HttpGet("{id}/pdf")]
        [Authorize(Roles = "Admin,Staff,Customer")]
        public async Task<IActionResult> DownloadInvoicePdf(int id)
        {
            try
            {
                var invoice = await _invoiceService.GetInvoiceByIdAsync(id);
                if (invoice == null) return NotFound(new { message = "Invoice not found" });

                var role = User.FindFirst(ClaimTypes.Role)?.Value;
                if (role == "Customer")
                {
                    var customerIdString = User.FindFirst("CustomerId")?.Value;
                    if (string.IsNullOrEmpty(customerIdString) || !int.TryParse(customerIdString, out int customerId))
                        return BadRequest(new { message = "Invalid customer token" });

                    if (invoice.CustomerId != customerId)
                        return Forbid();
                }

                var customer = await _customerService.GetCustomerById(invoice.CustomerId);
                if (customer == null)
                    return BadRequest(new { message = "Customer has no profile record" });

                var pdf = _emailService.GenerateInvoicePdf(customer.FullName, invoice);
                return File(pdf, "application/pdf", $"Invoice_{invoice.Id}.pdf");
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Creates a new invoice.</summary>
        [HttpPost]
        [Authorize(Roles = "Staff")]
        public async Task<IActionResult> CreateInvoice([FromBody] CreateInvoiceDto dto)
        {
            try
            {
                var staffIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrWhiteSpace(staffIdClaim) || !int.TryParse(staffIdClaim, out var staffId))
                    return BadRequest(new { message = "Invalid staff token" });
                var invoice = await _invoiceService.CreateInvoiceAsync(dto, staffId);
                return CreatedAtAction(nameof(GetInvoice), new { id = invoice.Id }, invoice);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Marks an invoice as paid.</summary>
        [HttpPut("{id}/pay")]
        [Authorize(Roles = "Staff,Admin")]
        public async Task<IActionResult> MarkAsPaid(int id)
        {
            try
            {
                var result = await _invoiceService.MarkAsPaidAsync(id);
                if (!result) return NotFound(new { message = "Invoice not found" });
                return Ok(new { message = "Invoice marked as paid" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
        // POST /api/invoices/{id}/send-email
        /// <summary>Sends invoice to customer email</summary>
        [HttpPost("{id}/send-email")]
        [Authorize(Roles = "Staff,Admin")]
        public async Task<IActionResult> SendInvoiceEmail(int id)
        {
            try
            {
                var invoice = await _invoiceService.GetInvoiceByIdAsync(id);
                if (invoice == null) return NotFound(new { message = "Invoice not found" });
                
                var customer = await _customerService.GetCustomerById(invoice.CustomerId);
                if (customer == null || string.IsNullOrEmpty(customer.Email))
                    return BadRequest(new { message = "Customer has no email address" });
                
                await _emailService.SendInvoiceEmailAsync(customer.Email, customer.FullName, invoice);
                return Ok(new { message = "Invoice sent successfully to " + customer.Email });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to send email: " + ex.Message });
            }
        }
    }
}
