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

        public static ApiResponse<T> Success(T? data, string message = "") => new()
        {
            Success = true,
            Data = data,
            Message = message,
            Errors = []
        };

        public static ApiResponse<T> Fail(string message)
            => new() { Success = false, Message = message, Errors = [] };

        public static ApiResponse<T> Fail(string message, string[] errors)
            => new() { Success = false, Message = message, Errors = errors };

        public static ApiResponse<T> Fail(System.Collections.Generic.IDictionary<string, string[]> errors)
            => new() { Success = false, Message = "Validation failed.", Errors = errors.SelectMany(e => e.Value.Select(v => $"{e.Key}: {v}")).ToArray() };
    }
}
