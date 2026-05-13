namespace VehicleParts.DTOs.Reviews
{
    /// <summary>DTO for submitting a review.</summary>
    public class CreateReviewDto
    {
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
    }

    /// <summary>DTO for review response.</summary>
    public class ReviewDto
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
        public bool IsVisible { get; set; } = true;
        public DateTime CreatedAt { get; set; }
    }
}
