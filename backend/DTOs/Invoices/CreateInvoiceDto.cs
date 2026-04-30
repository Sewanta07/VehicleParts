using System;
using System.Collections.Generic;

namespace VehicleParts.DTOs.Invoices
{
    public class CreateInvoiceDto
    {
        public int CustomerId { get; set; }
        public bool IsCredit { get; set; }
        public int CreatedByStaffId { get; set; }
        public List<CreateInvoiceItemDto> Items { get; set; } = new List<CreateInvoiceItemDto>();
    }

    public class CreateInvoiceItemDto
    {
        public int PartId { get; set; }
        public int Quantity { get; set; }
    }
}

