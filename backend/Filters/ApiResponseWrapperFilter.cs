using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using VehicleParts.Models;

namespace VehicleParts.Filters
{
    /// <summary>
    /// Wraps successful controller outputs in ApiResponse{T}.
    /// </summary>
    public class ApiResponseWrapperFilter : IAsyncResultFilter
    {
        /// <summary>
        /// Wraps non-wrapped object results before writing response.
        /// </summary>
        public async Task OnResultExecutionAsync(ResultExecutingContext context, ResultExecutionDelegate next)
        {
            if (context.Result is ObjectResult objectResult)
            {
                var statusCode = objectResult.StatusCode ?? StatusCodes.Status200OK;
                if (statusCode < 200 || statusCode >= 300)
                {
                    await next();
                    return;
                }

                var value = objectResult.Value;
                if (value != null)
                {
                    var type = value.GetType();
                    if (!(type.IsGenericType && type.GetGenericTypeDefinition() == typeof(ApiResponse<>)))
                    {
                        var wrappedType = typeof(ApiResponse<>).MakeGenericType(type);
                        var wrapped = Activator.CreateInstance(wrappedType);
                        wrappedType.GetProperty(nameof(ApiResponse<object>.Success))?.SetValue(wrapped, objectResult.StatusCode is null or >= 200 and < 300);
                        wrappedType.GetProperty(nameof(ApiResponse<object>.Message))?.SetValue(wrapped, "Request completed successfully.");
                        wrappedType.GetProperty(nameof(ApiResponse<object>.Data))?.SetValue(wrapped, value);
                        wrappedType.GetProperty(nameof(ApiResponse<object>.Errors))?.SetValue(wrapped, Array.Empty<string>());
                        objectResult.Value = wrapped;
                    }
                }
            }

            await next();
        }
    }
}
