package ci.budget.resources;

import ci.budget.business.DataLoadService;
import ci.budget.business.util.ApiErrors;
import ci.budget.dtos.FacteurValeurDto;
import ci.budget.dtos.RecetteHistoriqueDto;
import ci.budget.entities.FacteurValeur;
import ci.budget.entities.RecetteHistorique;

import javax.inject.Inject;
import javax.transaction.Transactional;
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

@Path("/api/regie/data")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class DataLoadResource {

    @Inject
    DataLoadService service;

    // ==================== RECETTES HISTORIQUES ====================
    @POST
    @Path("/recettes")
    public RecetteHistorique saveRecette(RecetteHistoriqueDto dto) {
        return service.saveRecette(dto);
    }

    @GET
    @Path("/recettes")
    public List<RecetteHistorique> listRecettes(@QueryParam("rubriqueId") String rubriqueId) {
        if (rubriqueId == null || rubriqueId.trim().isEmpty()) {
            return RecetteHistorique.listAll();
        }
        return RecetteHistorique.list("rubrique.id=?1 order by annee asc", rubriqueId);
    }

    @PUT
    @Path("/recettes/{id}")
    @Transactional
    public RecetteHistorique updateRecette(@PathParam("id") String id, RecetteHistoriqueDto dto) {
        return service.updateRecette(id, dto);
    }

    @DELETE
    @Path("/recettes/{id}")
    @Transactional
    public Response deleteRecette(@PathParam("id") String id) {
        RecetteHistorique existing = RecetteHistorique.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Recette introuvable");
        }
        existing.delete();
        return Response.noContent().build();
    }

    // ==================== FACTEURS VALEURS ====================
    @POST
    @Path("/facteurs/valeurs")
    public FacteurValeur saveFacteurValeur(FacteurValeurDto dto) {
        return service.saveFacteurValeur(dto);
    }

    @GET
    @Path("/facteurs/valeurs")
    public List<FacteurValeur> listFacteurValeurs(@QueryParam("facteurId") String facteurId) {
        if (facteurId == null || facteurId.trim().isEmpty()) {
            return FacteurValeur.listAll();
        }
        return FacteurValeur.list("facteur.id=?1 order by annee.libelle asc", facteurId);
    }

    @PUT
    @Path("/facteurs/valeurs/{id}")
    @Transactional
    public FacteurValeur updateFacteurValeur(@PathParam("id") String id, FacteurValeurDto dto) {
        return service.updateFacteurValeur(id, dto);
    }

    @DELETE
    @Path("/facteurs/valeurs/{id}")
    @Transactional
    public Response deleteFacteurValeur(@PathParam("id") String id) {
        FacteurValeur existing = FacteurValeur.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Valeur de facteur introuvable");
        }
        existing.delete();
        return Response.noContent().build();
    }
}
