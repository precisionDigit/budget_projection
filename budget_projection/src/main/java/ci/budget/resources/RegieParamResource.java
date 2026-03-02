package ci.budget.resources;

import ci.budget.business.RegieParamService;
import ci.budget.dtos.FacteurCreateDto;
import ci.budget.dtos.RubriqueCreateDto;
import ci.budget.entities.Facteur;
import ci.budget.entities.Rubrique;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.DELETE;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.PUT;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.List;

@Path("/api/regie/param")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class RegieParamResource {

    @Inject
    RegieParamService service;

    // ==================== RUBRIQUE ====================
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

    @PUT
    @Path("/rubriques/{id}")
    public Rubrique updateRubrique(@PathParam("id") String id, RubriqueCreateDto dto) {
        return service.updateRubrique(id, dto);
    }

    @DELETE
    @Path("/rubriques/{id}")
    public Response deleteRubrique(@PathParam("id") String id) {
        service.deleteRubrique(id);
        return Response.noContent().build();
    }

    // ==================== FACTEUR ====================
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
        // Facteur n'a plus de relation directe avec Rubrique,
        // on passe par FacteurValeur pour trouver les facteurs liés
        return Facteur.list("id in (select fv.facteur.id from FacteurValeur fv where fv.rubrique.id = ?1)", rubriqueId);
    }

    @PUT
    @Path("/facteurs/{id}")
    public Facteur updateFacteur(@PathParam("id") String id, FacteurCreateDto dto) {
        return service.updateFacteur(id, dto);
    }

    @DELETE
    @Path("/facteurs/{id}")
    public Response deleteFacteur(@PathParam("id") String id) {
        service.deleteFacteur(id);
        return Response.noContent().build();
    }
}
