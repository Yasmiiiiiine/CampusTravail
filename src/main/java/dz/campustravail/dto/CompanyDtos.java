package dz.campustravail.dto;
import jakarta.validation.constraints.*;
public final class CompanyDtos { private CompanyDtos(){} public record CompanyView(Long id,String name,String sector,String city,String description){} public record CompanyUpdateRequest(@NotBlank @Size(max=160) String name,@NotBlank @Size(max=120) String sector,@NotBlank @Size(max=100) String city,@Size(max=3000) String description){} }
