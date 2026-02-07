package ci.budget.resources;

import ci.budget.business.AdminService;
import ci.budget.entities.Cadrage;
import ci.budget.entities.ExerciceBudgetaire;
import ci.budget.entities.Regie;
import ci.budget.entities.TypeRubrique;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import java.util.List;

@Path("/api/admin")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AdminResource {

    @Inject
    AdminService service;

    @POST
    @Path("/exercices")
    public ExerciceBudgetaire createExercice(ExerciceBudgetaire e) {
        return service.createExercice(e);
    }

    @GET
    @Path("/exercices")
    public List<ExerciceBudgetaire> listExercices() {
        return service.listExercices();
    }

    @POST
    @Path("/cadrages")
    public Cadrage createCadrage(Cadrage c) {
        return service.createCadrage(c);
    }

    @GET
    @Path("/cadrages")
    public List<Cadrage> listCadrages() {
        return service.listCadrages();
    }

    @POST
    @Path("/regies")
    public Regie createRegie(Regie r) {
        return service.createRegie(r);
    }

    @GET
    @Path("/regies")
    public List<Regie> listRegies() {
        return service.listRegies();
    }

    @POST
    @Path("/types-rubriques")
    public TypeRubrique createTypeRubrique(TypeRubrique t) {
        return service.createTypeRubrique(t);
    }

    @GET
    @Path("/types-rubriques")
    public List<TypeRubrique> listTypeRubriques() {
        return service.listTypeRubriques();
    }
}
