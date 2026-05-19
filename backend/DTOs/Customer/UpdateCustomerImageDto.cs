using Microsoft.AspNetCore.Http;

namespace VehicleParts.DTOs.Customer
{
    public class UpdateCustomerImageDto
    {
        public IFormFile? ProfileImage { get; set; }
    }
}
