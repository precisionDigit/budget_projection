package ci.budget.resources;

import ci.budget.business.ProjectionService;
import ci.budget.dtos.ConsolidationGlobaleDto;
import ci.budget.dtos.HypotheseSaisieDto;
import ci.budget.dtos.IaPredictResponseDto;
import ci.budget.dtos.IaPredictResponseDto.ForecastPoint;
import ci.budget.dtos.ProjectionRequestDto;
import ci.budget.entities.Hypothese;

import javax.inject.Inject;
import javax.ws.rs.BadRequestException;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.PUT;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import java.util.List;

@Path("/api/projection")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ProjectionResource {

    @Inject
    ProjectionService service;

    @POST
    @Path("/generer")
    public IaPredictResponseDto generer(ProjectionRequestDto dto) {
        return service.genererPourRubrique(dto);
    }

    @PUT
    @Path("/saisie")
    public Hypothese saisir(HypotheseSaisieDto dto) {
        return service.saisir(dto);
    }

    @GET
    @Path("/hypotheses")
    public List<Hypothese> listHypotheses(@QueryParam("rubriqueId") String rubriqueId) {
        if (rubriqueId == null || rubriqueId.trim().isEmpty()) {
            return Hypothese.listAll();
        }
        return Hypothese.list("rubrique.id=?1 order by indexAnnee asc", rubriqueId);
    }

    /**
     * CONSOLIDATION GLOBALE (CENTRALE)
     * - détails + totaux globaux des projections de toutes les régies
     */
    @GET
    @Path("/consolidation-globale")
    public ConsolidationGlobaleDto consolidationGlobale(@QueryParam("cadrageId") String cadrageId) {
        if (cadrageId == null || cadrageId.trim().isEmpty()) {
            throw new BadRequestException("cadrageId requis");
        }
        return service.consoliderCadrage(cadrageId);
    }
}
