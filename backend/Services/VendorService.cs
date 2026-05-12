using System.Collections.Generic;
using System.Threading.Tasks;
using AutoMapper;
using VehicleParts.DTOs.Vendors;
using VehicleParts.Models;
using VehicleParts.Repositories;

namespace VehicleParts.Services {
public class VendorService : IVendorService {
  private readonly IVendorRepository _vendorRepository;
  private readonly IMapper _mapper;

  public VendorService(IVendorRepository vendorRepository, IMapper mapper) {
    _vendorRepository = vendorRepository;
    _mapper = mapper;
  }

  public async Task<List<VendorDto>> GetAllVendorsAsync() {
    var vendors = await _vendorRepository.GetAllAsync();
    return _mapper.Map<List<VendorDto>>(vendors);
  }

  public async Task<VendorDto?> GetVendorByIdAsync(int id) {
    var vendor = await _vendorRepository.GetByIdAsync(id);
    return vendor == null ? null : _mapper.Map<VendorDto>(vendor);
  }

  public async Task<VendorDto> CreateVendorAsync(CreateVendorDto dto) {
    var vendor = _mapper.Map<Vendor>(dto);
    var created = await _vendorRepository.CreateAsync(vendor);
    return _mapper.Map<VendorDto>(created);
  }

  public async Task<VendorDto?> UpdateVendorAsync(int id, UpdateVendorDto dto) {
    var vendor = await _vendorRepository.GetByIdAsync(id);
    if (vendor == null) return null;
    _mapper.Map(dto, vendor);
    var updated = await _vendorRepository.UpdateAsync(vendor);
    return _mapper.Map<VendorDto>(updated);
  }

  public async Task<bool> DeleteVendorAsync(int id) {
    return await _vendorRepository.DeleteAsync(id);
  }
}
}
