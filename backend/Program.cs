using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;
using VehicleParts.Data;
using VehicleParts.Helpers;
using VehicleParts.Middleware;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "VehicleParts API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: 'Bearer {token}'",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement{
        {
            new OpenApiSecurityScheme{
                Reference = new OpenApiReference{
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            }, new string[]{}
        }
    });
});

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddAutoMapper(typeof(MappingProfile));

// JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var jwtSigningKey = jwtSettings["Secret"] ?? jwtSettings["Key"] ?? string.Empty;
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSigningKey))
    };
});

// Dependency Injection for services, repositories, helpers, etc.
builder.Services.AddScoped<VehicleParts.Services.CustomerService>();

builder.Services.AddScoped<JwtHelper>();
builder.Services.AddScoped<VehicleParts.Services.IAuthService, VehicleParts.Services.AuthService>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy => policy.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

// Auto-migrate database and seed default users on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    if (db.Database.GetMigrations().Any())
    {
        db.Database.Migrate();
    }
    else
    {
        // If no EF migrations exist in the project, reset the dev schema and create tables directly.
        db.Database.EnsureDeleted();
        db.Database.EnsureCreated();
    }

    // Seed Admin user if not exists
    if (!db.Users.Any(u => u.Email == "admin@vehicleparts.com"))
    {
        db.Users.Add(new VehicleParts.Models.User
        {
            FullName = "Admin User",
            Email = "admin@vehicleparts.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role = VehicleParts.Models.UserRole.Admin,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });
    }
    // Seed Staff user if not exists
    if (!db.Users.Any(u => u.Email == "staff@vehicleparts.com"))
    {
        db.Users.Add(new VehicleParts.Models.User
        {
            FullName = "Staff User",
            Email = "staff@vehicleparts.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123"),
            Role = VehicleParts.Models.UserRole.Staff,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });
    }
    db.SaveChanges();
}

// Middleware
app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

// Serve React frontend from ../frontend/dist
var frontendPath = Path.Combine(Directory.GetCurrentDirectory(), "..", "frontend", "dist");
if (Directory.Exists(frontendPath))
{
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
            Path.GetFullPath(frontendPath)),
        RequestPath = ""
    });
}

app.MapControllers();

// SPA fallback: serve index.html for all non-API routes (React Router handles them)
app.MapFallback(async context =>
{
    var indexPath = Path.Combine(Path.GetFullPath(frontendPath), "index.html");
    if (File.Exists(indexPath))
    {
        context.Response.ContentType = "text/html";
        await context.Response.SendFileAsync(indexPath);
    }
    else
    {
        context.Response.StatusCode = 404;
    }
});

app.Run();
