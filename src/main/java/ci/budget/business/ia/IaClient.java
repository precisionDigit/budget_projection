package ci.budget.business.ia;

import ci.budget.dtos.IaPredictRequestDto;
import ci.budget.dtos.IaPredictResponseDto;
import org.eclipse.microprofile.rest.client.inject.RegisterRestClient;

import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;

@Path("/predict")
@RegisterRestClient(configKey = "ia-api")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public interface IaClient {
    @POST
    IaPredictResponseDto predict(IaPredictRequestDto request);
}
