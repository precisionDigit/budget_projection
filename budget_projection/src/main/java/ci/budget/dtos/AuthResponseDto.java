package ci.budget.dtos;

public class AuthResponseDto {
    public boolean success;
    public UserDto user;
    public String error;

    public static AuthResponseDto success(UserDto user) {
        AuthResponseDto dto = new AuthResponseDto();
        dto.success = true;
        dto.user = user;
        return dto;
    }

    public static AuthResponseDto error(String message) {
        AuthResponseDto dto = new AuthResponseDto();
        dto.success = false;
        dto.error = message;
        return dto;
    }
}
