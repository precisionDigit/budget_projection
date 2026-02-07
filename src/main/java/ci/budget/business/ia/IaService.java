package ci.budget.business.ia;

import ci.budget.dtos.IaPredictRequestDto;
import ci.budget.dtos.IaPredictResponseDto;
import org.eclipse.microprofile.rest.client.inject.RestClient;

import javax.enterprise.context.ApplicationScoped;
import javax.inject.Inject;

@ApplicationScoped
public class IaService {

    @Inject
    @RestClient
    IaClient client;

    public IaPredictResponseDto predict(IaPredictRequestDto request) {
        return client.predict(request);
    }
}
