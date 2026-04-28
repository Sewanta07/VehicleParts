using System.Text.Json.Serialization;
using VehicleParts.Models;

namespace VehicleParts.DTOs.Auth
{
    public class AuthResponseDto
    {
        public string Token { get; set; }

        [JsonConverter(typeof(JsonStringEnumConverter))]
        public UserRole Role { get; set; }
        public string FullName { get; set; }
        public DateTime ExpiresAt { get; set; }
    }
}