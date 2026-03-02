package ci.budget.dtos;

public class UserDto {
    public String id;
    public String nom;
    public String prenoms;
    public String email;
    public String role;
    public RegieDto regie;

    public static class RegieDto {
        public String id;
        public String code;
        public String libelle;
    }

    public static UserDto from(ci.budget.entities.Utilisateur u) {
        UserDto dto = new UserDto();
        dto.id = u.id;
        dto.nom = u.nom;
        dto.prenoms = u.prenoms;
        dto.email = u.email;
        dto.role = u.role;
        if (u.regie != null) {
            dto.regie = new RegieDto();
            dto.regie.id = u.regie.id;
            dto.regie.code = u.regie.code;
            dto.regie.libelle = u.regie.libelle;
        }
        return dto;
    }
}
