using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.DTOs.Notifications;

namespace VehicleParts.Controllers;

/// <summary>Manages system notifications for admin users.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class NotificationsController : ControllerBase
{
    private readonly AppDbContext _db;

    public NotificationsController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Returns all notifications for admin, ordered by newest first.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var notifications = await _db.Notifications
                .Where(n => n.TargetRole == "Admin")
                .OrderByDescending(n => n.CreatedAt)
                .Select(n => new NotificationDto
                {
                    Id = n.Id,
                    Type = n.Type,
                    Message = n.Message,
                    IsRead = n.IsRead,
                    CreatedAt = n.CreatedAt,
                    TargetRole = n.TargetRole
                })
                .ToListAsync();
            return Ok(notifications);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns count of unread notifications.</summary>
    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        try
        {
            var count = await _db.Notifications
                .Where(n => n.TargetRole == "Admin" && !n.IsRead)
                .CountAsync();
            return Ok(new { count });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Marks a single notification as read.</summary>
    [HttpPut("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        try
        {
            var notification = await _db.Notifications.FirstOrDefaultAsync(n => n.Id == id);
            if (notification == null) return NotFound();
            notification.IsRead = true;
            await _db.SaveChangesAsync();
            return Ok(notification);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Marks all notifications as read.</summary>
    [HttpPut("read-all")]
    public async Task<IActionResult> MarkAllAsRead()
    {
        try
        {
            var unread = await _db.Notifications
                .Where(n => n.TargetRole == "Admin" && !n.IsRead)
                .ToListAsync();
            unread.ForEach(n => n.IsRead = true);
            await _db.SaveChangesAsync();
            return Ok(new { marked = unread.Count });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
