package dz.campustravail.dto;

import dz.campustravail.model.UserRole;

public final class AuthDtos {
    private AuthDtos() { }
    public record CurrentUser(String email, UserRole role) { }
    public record AccountView(Long id, String email, UserRole role, boolean active) { }
}
