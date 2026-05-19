using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Npgsql;
using System.Text;

using VehicleParts.Data;
using VehicleParts.Filters;
using VehicleParts.Helpers;
using VehicleParts.Middleware;
using VehicleParts.Repositories;
using VehicleParts.Repositories.Interfaces;
using VehicleParts.Services;
using VehicleParts.Services.Interfaces;
using FluentValidation.AspNetCore;
using FluentValidation;

var builder = WebApplication.CreateBuilder(args);

// Register AI Prediction Service
builder.Services.AddScoped<VehicleParts.Services.AI.IVehiclePredictionService, VehicleParts.Services.AI.VehiclePredictionService>();

// Add services to the container.
builder.Services.AddControllers(options =>
{
    options.Filters.Add<ApiResponseWrapperFilter>();
}).AddJsonOptions(options =>
{
    options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

// FluentValidation
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();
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
var jwtSigningKey = jwtSettings["SecretKey"] ?? jwtSettings["Secret"] ?? jwtSettings["Key"] ?? string.Empty;
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    var expiryMinutes = int.TryParse(jwtSettings["ExpiryMinutes"], out var parsedExpiry) ? parsedExpiry : 1440;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSigningKey)),
        ClockSkew = TimeSpan.FromMinutes(Math.Min(5, expiryMinutes))
    };
});


// Repository Pattern
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IPartRepository, PartRepository>();
builder.Services.AddScoped<IVendorRepository, VendorRepository>();
builder.Services.AddScoped<IInvoiceRepository, InvoiceRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IPurchaseInvoiceRepository, PurchaseInvoiceRepository>();
builder.Services.AddScoped<IAppointmentRepository, AppointmentRepository>();
builder.Services.AddScoped<IPartRequestRepository, PartRequestRepository>();
builder.Services.AddScoped<IReviewRepository, ReviewRepository>();
builder.Services.AddScoped<INotificationRepository, NotificationRepository>();

// Application Services
builder.Services.AddScoped<JwtHelper>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<CustomerService>();
builder.Services.AddScoped<IPartService, PartService>();
builder.Services.AddScoped<IVendorService, VendorService>();
builder.Services.AddScoped<IInvoiceService, InvoiceService>();
builder.Services.AddScoped<IPurchaseInvoiceService, PurchaseInvoiceService>();
builder.Services.AddScoped<IReportService, ReportService>();
builder.Services.AddScoped<IFinancialReportService, FinancialReportService>();
builder.Services.AddScoped<ICustomerReportService, CustomerReportService>();
builder.Services.AddScoped<VehicleParts.Validators.Reports.FinancialReportQueryValidator>();
builder.Services.AddScoped<IAppointmentService, AppointmentService>();
builder.Services.AddScoped<IPartRequestService, PartRequestService>();
builder.Services.AddScoped<IReviewService, ReviewService>();
builder.Services.AddScoped<INotificationService, NotificationService>();

// Email Service (F11, F15)
builder.Services.Configure<VehicleParts.Helpers.EmailSettings>(
    builder.Configuration.GetSection("EmailSettings"));
builder.Services.AddScoped<IEmailService, EmailService>();

// Background Service for Credit Reminders (F15)
builder.Services.AddHostedService<CreditReminderBackgroundService>();
// Background Service for Low Stock monitoring
builder.Services.AddHostedService<VehicleParts.Services.Hosted.LowStockMonitorBackgroundService>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy => policy.WithOrigins(
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:5175",
            "http://localhost:3000",
            "http://localhost:4173",
            "http://localhost:5004",
            "https://localhost:5005",
            "http://localhost:5006",
            "http://localhost:5007",
            "https://localhost:5007",
            "http://localhost:5002",
            "https://localhost:5002"
        ).AllowAnyHeader().AllowAnyMethod().AllowCredentials());
});

var app = builder.Build();

// Auto-migrate database and seed default users on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

    // Apply pending EF Core migrations with retry for transient DB startup issues.
    var connected = false;
    for (var attempt = 1; attempt <= 5; attempt++)
    {
        try
        {
            db.Database.Migrate();
            connected = true;
            break;
        }
        catch (NpgsqlException ex) when (attempt < 5)
        {
            logger.LogWarning(ex, "Database connection failed on attempt {Attempt}. Retrying...", attempt);
            Thread.Sleep(TimeSpan.FromSeconds(2));
        }
    }

    if (!connected)
    {
        throw new InvalidOperationException("Could not connect to PostgreSQL. Verify host/port/credentials in backend/appsettings.json.");
    }

    // Repair older databases that may have migration history recorded without the actual column.
    db.Database.ExecuteSqlRaw("ALTER TABLE \"Users\" ADD COLUMN IF NOT EXISTS \"EmailVerified\" boolean NOT NULL DEFAULT true;");
    db.Database.ExecuteSqlRaw("ALTER TABLE \"Users\" ADD COLUMN IF NOT EXISTS \"ImageUrl\" text NOT NULL DEFAULT '';");

    // Upsert Admin user with known dev credentials.
    var adminUser = db.Users.FirstOrDefault(u => u.Email == "admin@vehicleparts.com");
    if (adminUser == null)
    {
        db.Users.Add(new VehicleParts.Models.User
        {
            FullName = "Admin User",
            Email = "admin@vehicleparts.com",
            ImageUrl = string.Empty,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role = VehicleParts.Models.UserRole.Admin,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });
    }
    else
    {
        adminUser.FullName = "Admin User";
        adminUser.PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
        adminUser.Role = VehicleParts.Models.UserRole.Admin;
        adminUser.IsActive = true;
    }

    // Upsert Staff user with known dev credentials.
    var staffUser = db.Users.FirstOrDefault(u => u.Email == "staff@vehicleparts.com");
    if (staffUser == null)
    {
        db.Users.Add(new VehicleParts.Models.User
        {
            FullName = "Staff User",
            Email = "staff@vehicleparts.com",
            ImageUrl = string.Empty,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123"),
            Role = VehicleParts.Models.UserRole.Staff,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });
    }
    else
    {
        staffUser.FullName = "Staff User";
        staffUser.PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123");
        staffUser.Role = VehicleParts.Models.UserRole.Staff;
        staffUser.IsActive = true;
    }

    // Additional seeded staff accounts for coursework credentials.
    var staffUser1 = db.Users.FirstOrDefault(u => u.Email == "staff1@vehicleparts.com");
    if (staffUser1 == null)
    {
        db.Users.Add(new VehicleParts.Models.User
        {
            FullName = "Staff One",
            Email = "staff1@vehicleparts.com",
            ImageUrl = string.Empty,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123"),
            Role = VehicleParts.Models.UserRole.Staff,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });
    }
    else
    {
        staffUser1.FullName = "Staff One";
        staffUser1.PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123");
        staffUser1.Role = VehicleParts.Models.UserRole.Staff;
        staffUser1.IsActive = true;
    }

    var staffUser2 = db.Users.FirstOrDefault(u => u.Email == "staff2@vehicleparts.com");
    if (staffUser2 == null)
    {
        db.Users.Add(new VehicleParts.Models.User
        {
            FullName = "Staff Two",
            Email = "staff2@vehicleparts.com",
            ImageUrl = string.Empty,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123"),
            Role = VehicleParts.Models.UserRole.Staff,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });
    }
    else
    {
        staffUser2.FullName = "Staff Two";
        staffUser2.PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123");
        staffUser2.Role = VehicleParts.Models.UserRole.Staff;
        staffUser2.IsActive = true;
    }

    // Upsert Customer user with known dev credentials.
    var customerUser = db.Users.FirstOrDefault(u => u.Email == "customer@vehicleparts.com");
    if (customerUser == null)
    {
        customerUser = new VehicleParts.Models.User
        {
            FullName = "Customer User",
            Email = "customer@vehicleparts.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123"),
            Role = VehicleParts.Models.UserRole.Customer,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };
        db.Users.Add(customerUser);
    }
    else
    {
        customerUser.FullName = "Customer User";
        customerUser.PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123");
        customerUser.Role = VehicleParts.Models.UserRole.Customer;
        customerUser.IsActive = true;
    }

    var customerProfile = db.Customers.FirstOrDefault(c => c.Email == "customer@vehicleparts.com");
    if (customerProfile == null)
    {
        db.Customers.Add(new VehicleParts.Models.Customer
        {
            FullName = "Customer User",
            Email = "customer@vehicleparts.com",
            Phone = "9800000000",
            Address = "Kathmandu",
            CreditBalance = 0,
            CreatedAt = DateTime.UtcNow
        });
    }
    else
    {
        customerProfile.FullName = "Customer User";
        customerProfile.Phone = "9800000000";
        customerProfile.Address = "Kathmandu";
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

// Serve files saved under backend/wwwroot, including uploaded profile images.
app.UseStaticFiles();

// Serve React frontend from ../frontend/dist
var frontendPath = Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "frontend", "dist"));
if (Directory.Exists(frontendPath))
{
    app.UseDefaultFiles(new DefaultFilesOptions
    {
        FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(frontendPath),
        RequestPath = ""
    });
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(frontendPath),
        RequestPath = ""
    });
}

app.MapControllers();

// SPA fallback: serve index.html for all non-API routes (React Router handles them)
app.MapFallback(async context =>
{
    // Don't intercept API calls or swagger
    var path = context.Request.Path.Value ?? "";
    if (path.StartsWith("/api", StringComparison.OrdinalIgnoreCase) ||
        path.StartsWith("/swagger", StringComparison.OrdinalIgnoreCase))
    {
        context.Response.StatusCode = 404;
        return;
    }

    var indexPath = Path.Combine(frontendPath, "index.html");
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

