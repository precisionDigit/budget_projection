package ci.budget.resources;

import ci.budget.business.DataLoadService;
import ci.budget.dtos.FacteurValeurDto;
import ci.budget.dtos.RecetteHistoriqueDto;
import ci.budget.entities.FacteurValeur;
import ci.budget.entities.RecetteHistorique;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import java.util.List;

@Path("/api/regie/data")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class DataLoadResource {

    @Inject
    DataLoadService service;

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
        return FacteurValeur.list("facteur.id=?1 order by annee asc", facteurId);
    }
}
