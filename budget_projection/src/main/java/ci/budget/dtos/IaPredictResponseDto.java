package ci.budget.dtos;

import java.util.List;

public class IaPredictResponseDto {
    public List<ForecastPoint> forecast;

    public static class ForecastPoint {
        public String ds;
        public Double yhat;

        // 🔹 fiabilité estimée en %
        public Double fiabilite;

        public String observations;

    }
}
