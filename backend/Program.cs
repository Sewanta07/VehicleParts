using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;
using FluentValidation;
using FluentValidation.AspNetCore;
using VehicleParts.Data;
using VehicleParts.Helpers;
using VehicleParts.Middleware;
using VehicleParts.Repositories;
using VehicleParts.Services;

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

// FluentValidation
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();

// Repository Pattern
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
builder.Services.AddScoped<IPartRepository, PartRepository>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();

// Dependency Injection for services
builder.Services.AddScoped<CustomerService>();
builder.Services.AddScoped<JwtHelper>();
builder.Services.AddScoped<IAuthService, AuthService>();

// Email Service (F11, F15)
builder.Services.AddSingleton<IEmailService, MailKitEmailService>();

// Background Service for Credit Reminders (F15)
builder.Services.AddHostedService<CreditReminderBackgroundService>();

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
    // Apply pending EF Core migrations automatically
    db.Database.Migrate();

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
