using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using AutoMapper;
using VehicleParts.DTOs.Parts;
using VehicleParts.Models;
using VehicleParts.Repositories;

namespace VehicleParts.Services {
public class PartService : IPartService {
  private readonly IPartRepository _partRepository;
  private readonly IMapper _mapper;

  public PartService(IPartRepository partRepository, IMapper mapper) {
    _partRepository = partRepository;
    _mapper = mapper;
  }

  public async Task<List<PartDto>> GetAllPartsAsync() {
    var parts = await _partRepository.GetAllAsync();
    return _mapper.Map<List<PartDto>>(parts);
  }

  public async Task<PartDto?> GetPartByIdAsync(int id) {
    var part = await _partRepository.GetByIdAsync(id);
    return part == null ? null : _mapper.Map<PartDto>(part);
  }

  public async Task<List<PartDto>> GetLowStockPartsAsync() {
    var parts = await _partRepository.GetWithFiltersAsync(null, null, true);
    return _mapper.Map<List<PartDto>>(parts);
  }

  public async Task<PartDto> CreatePartAsync(CreatePartDto dto) {
    var part = _mapper.Map<Part>(dto);
    await _partRepository.AddAsync(part);
    await _partRepository.SaveChangesAsync();
    return _mapper.Map<PartDto>(part);
  }

  public async Task<PartDto?> UpdatePartAsync(int id, UpdatePartDto dto) {
    var part = await _partRepository.GetByIdAsync(id);
    if (part == null) return null;
    _mapper.Map(dto, part);
    part.UpdatedAt = DateTime.UtcNow;
    _partRepository.Update(part);
    await _partRepository.SaveChangesAsync();
    return _mapper.Map<PartDto>(part);
  }

  public async Task<bool> DeletePartAsync(int id) {
    var part = await _partRepository.GetByIdAsync(id);
    if (part == null) return false;
    _partRepository.Delete(part);
    await _partRepository.SaveChangesAsync();
    return true;
  }
}
}
