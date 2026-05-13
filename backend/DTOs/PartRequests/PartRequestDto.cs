namespace VehicleParts.DTOs.PartRequests
{
    /// <summary>DTO for creating a part request.</summary>
    public class CreatePartRequestDto
    {
        public string PartName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    /// <summary>DTO for updating part request status (admin/staff).</summary>
    public class UpdatePartRequestStatusDto
    {
        public string Status { get; set; } = string.Empty;
        public string AdminNotes { get; set; } = string.Empty;
    }

    /// <summary>DTO for part request response.</summary>
    public class PartRequestDto
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string PartName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime RequestedAt { get; set; }
        public string Status { get; set; } = string.Empty;
        public string AdminNotes { get; set; } = string.Empty;
    }
}
