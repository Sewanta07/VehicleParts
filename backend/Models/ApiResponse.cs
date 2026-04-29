namespace VehicleParts.Models
{
    /// <summary>
    /// Standard API response wrapper used across all endpoints.
    /// </summary>
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public T? Data { get; set; }
        public string[] Errors { get; set; } = [];
    }
}
