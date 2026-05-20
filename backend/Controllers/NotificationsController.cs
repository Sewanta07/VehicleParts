using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using VehicleParts.Services.Interfaces;

using System.Security.Claims;

namespace VehicleParts.Controllers;

/// <summary>Manages system notifications for the users.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Staff,Customer")]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationsController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    /// <summary>Returns all notifications for admin, ordered by newest first.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value ?? "Customer";
            int? targetId = role == "Customer" 
                ? (int.TryParse(User.FindFirst("customerId")?.Value, out var cid) ? cid : null)
                : (int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var uid) ? uid : null);
            var notifications = await _notificationService.GetNotificationsByRoleAsync(role, targetId);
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
            var role = User.FindFirst(ClaimTypes.Role)?.Value ?? "Customer";
            int? targetId = role == "Customer" 
                ? (int.TryParse(User.FindFirst("customerId")?.Value, out var cid) ? cid : null)
                : (int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var uid) ? uid : null);
            var count = await _notificationService.GetUnreadCountByRoleAsync(role, targetId);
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
            var notification = await _notificationService.MarkAsReadAsync(id);
            if (notification == null) return NotFound();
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
            var role = User.FindFirst(ClaimTypes.Role)?.Value ?? "Customer";
            int? targetId = role == "Customer" 
                ? (int.TryParse(User.FindFirst("customerId")?.Value, out var cid) ? cid : null)
                : (int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var uid) ? uid : null);
            var marked = await _notificationService.MarkAllAsReadByRoleAsync(role, targetId);
            return Ok(new { marked });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
