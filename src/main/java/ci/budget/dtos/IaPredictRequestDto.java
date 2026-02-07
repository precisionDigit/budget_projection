package ci.budget.dtos;

import java.util.List;
import java.util.Map;

public class IaPredictRequestDto {
    public String modelType;
    public List<SeriePoint> y;
    public Map<String, List<SeriePoint>> exogenous;

    public static class SeriePoint {
        public String ds;
        public Double y;
    }
}
