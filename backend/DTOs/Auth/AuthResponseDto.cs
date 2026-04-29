using System.Text.Json.Serialization;
using VehicleParts.Models;

namespace VehicleParts.DTOs.Auth
{
    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public int UserId { get; set; }
        public int? CustomerId { get; set; }

        [JsonConverter(typeof(JsonStringEnumConverter))]
        public UserRole Role { get; set; }
        public string FullName { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
    }
}