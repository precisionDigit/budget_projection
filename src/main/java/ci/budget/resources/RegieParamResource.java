package ci.budget.resources;

import ci.budget.business.RegieParamService;
import ci.budget.dtos.FacteurCreateDto;
import ci.budget.dtos.RubriqueCreateDto;
import ci.budget.entities.Facteur;
import ci.budget.entities.Rubrique;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import java.util.List;

@Path("/api/regie/param")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class RegieParamResource {

    @Inject
    RegieParamService service;

    @POST
    @Path("/rubriques")
    public Rubrique createRubrique(RubriqueCreateDto dto) {
        return service.createRubrique(dto);
    }

    @GET
    @Path("/rubriques")
    public List<Rubrique> listRubriques(@QueryParam("cadrageId") String cadrageId,
                                        @QueryParam("regieId") String regieId) {
        if (cadrageId != null && regieId != null && !cadrageId.trim().isEmpty() && !regieId.trim().isEmpty()) {
            return Rubrique.list("cadrage.id=?1 and regie.id=?2", cadrageId, regieId);
        }
        if (cadrageId != null && !cadrageId.trim().isEmpty()) {
            return Rubrique.list("cadrage.id=?1", cadrageId);
        }
        if (regieId != null && !regieId.trim().isEmpty()) {
            return Rubrique.list("regie.id=?1", regieId);
        }
        return Rubrique.listAll();
    }

    @POST
    @Path("/facteurs")
    public Facteur createFacteur(FacteurCreateDto dto) {
        return service.createFacteur(dto);
    }

    @GET
    @Path("/facteurs")
    public List<Facteur> listFacteurs(@QueryParam("rubriqueId") String rubriqueId) {
        if (rubriqueId == null || rubriqueId.trim().isEmpty()) {
            return Facteur.listAll();
        }
        return Facteur.list("rubrique.id=?1", rubriqueId);
    }
}
