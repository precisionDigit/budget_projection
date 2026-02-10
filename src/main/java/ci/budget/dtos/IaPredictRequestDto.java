package ci.budget.dtos;

import java.util.List;
import java.util.Map;

public class IaPredictRequestDto {
    public String modelType;
    public List<SeriePointDto> y;
    public Map<String, List<SeriePointDto>> exogenous;
    public Integer horizon;
    public Map<String, List<SeriePointDto>> futureExogenous;

//    public static class SeriePoint {
//        public String ds;
//        public Double y;
//    }
}
