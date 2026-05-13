using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.DTOs.Reviews;
using VehicleParts.Models;
using VehicleParts.Repositories.Interfaces;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    public class ReviewService : IReviewService
    {
        private readonly IReviewRepository _reviewRepository;

        public ReviewService(IReviewRepository reviewRepository)
        {
            _reviewRepository = reviewRepository;
        }

        public async Task<List<ReviewDto>> GetAllAsync()
        {
            var reviews = await _reviewRepository.GetAllAsync();
            return reviews.Select(r => new ReviewDto
            {
                Id = r.Id,
                CustomerId = r.CustomerId,
                CustomerName = r.Customer?.FullName ?? "Unknown",
                Rating = r.Rating,
                Comment = r.Comment,
                IsVisible = r.IsVisible,
                CreatedAt = r.CreatedAt
            }).ToList();
        }

        public async Task<ReviewDto> CreateAsync(CreateReviewDto dto, int customerId)
        {
            if (dto.Rating < 1 || dto.Rating > 5)
                throw new Exception("Rating must be between 1 and 5");
            if (string.IsNullOrWhiteSpace(dto.Comment))
                throw new Exception("Review comment is required");

            var review = new Review
            {
                CustomerId = customerId,
                Rating = dto.Rating,
                Comment = dto.Comment.Trim(),
                IsVisible = true,
                CreatedAt = DateTime.UtcNow
            };

            await _reviewRepository.AddAsync(review);
            await _reviewRepository.SaveChangesAsync();

            return new ReviewDto
            {
                Id = review.Id,
                CustomerId = review.CustomerId,
                CustomerName = "",
                Rating = review.Rating,
                Comment = review.Comment,
                IsVisible = review.IsVisible,
                CreatedAt = review.CreatedAt
            };
        }

        public async Task<ReviewDto?> ToggleVisibilityAsync(int id)
        {
            var review = await _reviewRepository.GetByIdAsync(id);
            if (review == null) return null;

            review.IsVisible = !review.IsVisible;
            await _reviewRepository.SaveChangesAsync();

            return new ReviewDto
            {
                Id = review.Id,
                CustomerId = review.CustomerId,
                CustomerName = review.Customer?.FullName ?? "Unknown",
                Rating = review.Rating,
                Comment = review.Comment,
                IsVisible = review.IsVisible,
                CreatedAt = review.CreatedAt
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var review = await _reviewRepository.GetByIdAsync(id);
            if (review == null) return false;

            _reviewRepository.Remove(review);
            await _reviewRepository.SaveChangesAsync();
            return true;
        }
    }
}
