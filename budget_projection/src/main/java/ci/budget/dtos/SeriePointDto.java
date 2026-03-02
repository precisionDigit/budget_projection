package ci.budget.dtos;

public class SeriePointDto {
    public String ds;
    public Double y;

    public SeriePointDto() {
    }

    public SeriePointDto(String ds, Double y) {
        this.ds = ds;
        this.y = y;
    }
}
