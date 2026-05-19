using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace VehicleParts.Helpers
{
    public class JwtHelper
    {
        private readonly IConfiguration _config;
        public JwtHelper(IConfiguration config) => _config = config;

        private static string BuildSigningKey(IConfigurationSection jwtSettings)
        {
            return jwtSettings["SecretKey"] ?? jwtSettings["Secret"] ?? jwtSettings["Key"] ?? string.Empty;
        }

        public string GenerateToken(VehicleParts.Models.User user, int? customerId = null)
        {
            var jwtSettings = _config.GetSection("JwtSettings");
            var signingKey = BuildSigningKey(jwtSettings);
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expiresInMinutes = double.Parse(jwtSettings["ExpiryMinutes"] ?? jwtSettings["ExpiresInMinutes"] ?? "1440");
            var expires = DateTime.UtcNow.AddMinutes(expiresInMinutes);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim("userId", user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim("FullName", user.FullName)
            };
            if (customerId.HasValue)
            {
                claims.Add(new Claim("customerId", customerId.Value.ToString()));
            }

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: expires,
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public string GenerateActionToken(string purpose, int userId, string email, TimeSpan? lifetime = null)
        {
            var jwtSettings = _config.GetSection("JwtSettings");
            var signingKey = BuildSigningKey(jwtSettings);
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(ClaimTypes.Email, email),
                new Claim("purpose", purpose),
                new Claim("action", purpose)
            };

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.Add(lifetime ?? TimeSpan.FromHours(2)),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public ClaimsPrincipal? ValidateToken(string token)
        {
            var jwtSettings = _config.GetSection("JwtSettings");
            var signingKey = BuildSigningKey(jwtSettings);
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey));
            var tokenHandler = new JwtSecurityTokenHandler();
            try
            {
                var principal = tokenHandler.ValidateToken(token, new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = jwtSettings["Issuer"],
                    ValidAudience = jwtSettings["Audience"],
                    IssuerSigningKey = key
                }, out _);
                return principal;
            }
            catch
            {
                return null;
            }
        }
    }
}
