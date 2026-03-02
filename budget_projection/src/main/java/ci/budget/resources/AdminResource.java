package ci.budget.resources;

import ci.budget.business.AdminService;
import ci.budget.entities.Cadrage;
import ci.budget.entities.ExerciceBudgetaire;
import ci.budget.entities.Regie;
import ci.budget.entities.TypeRubrique;
import ci.budget.entities.Utilisateur;
import ci.budget.dtos.UserDto;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.DELETE;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.PUT;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.List;
import java.util.stream.Collectors;

@Path("/api/admin")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AdminResource {

    @Inject
    AdminService service;

    // ==================== EXERCICE BUDGETAIRE ====================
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

    @PUT
    @Path("/exercices/{id}")
    public ExerciceBudgetaire updateExercice(@PathParam("id") String id, ExerciceBudgetaire e) {
        return service.updateExercice(id, e);
    }

    @DELETE
    @Path("/exercices/{id}")
    public Response deleteExercice(@PathParam("id") String id) {
        service.deleteExercice(id);
        return Response.noContent().build();
    }

    // ==================== CADRAGE ====================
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

    @PUT
    @Path("/cadrages/{id}")
    public Cadrage updateCadrage(@PathParam("id") String id, Cadrage c) {
        return service.updateCadrage(id, c);
    }

    @DELETE
    @Path("/cadrages/{id}")
    public Response deleteCadrage(@PathParam("id") String id) {
        service.deleteCadrage(id);
        return Response.noContent().build();
    }

    // ==================== REGIE ====================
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

    @PUT
    @Path("/regies/{id}")
    public Regie updateRegie(@PathParam("id") String id, Regie r) {
        return service.updateRegie(id, r);
    }

    @DELETE
    @Path("/regies/{id}")
    public Response deleteRegie(@PathParam("id") String id) {
        service.deleteRegie(id);
        return Response.noContent().build();
    }

    // ==================== TYPE RUBRIQUE ====================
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

    @PUT
    @Path("/types-rubriques/{id}")
    public TypeRubrique updateTypeRubrique(@PathParam("id") String id, TypeRubrique t) {
        return service.updateTypeRubrique(id, t);
    }

    @DELETE
    @Path("/types-rubriques/{id}")
    public Response deleteTypeRubrique(@PathParam("id") String id) {
        service.deleteTypeRubrique(id);
        return Response.noContent().build();
    }

    // ==================== UTILISATEURS ====================
    @GET
    @Path("/utilisateurs")
    public List<UserDto> listUtilisateurs() {
        return Utilisateur.<Utilisateur>listAll().stream()
                .map(UserDto::from)
                .collect(Collectors.toList());
    }

    @POST
    @Path("/utilisateurs")
    public UserDto createUtilisateur(Utilisateur u) {
        return service.createUtilisateur(u);
    }

    @PUT
    @Path("/utilisateurs/{id}")
    public UserDto updateUtilisateur(@PathParam("id") String id, Utilisateur u) {
        return service.updateUtilisateur(id, u);
    }

    @DELETE
    @Path("/utilisateurs/{id}")
    public Response deleteUtilisateur(@PathParam("id") String id) {
        service.deleteUtilisateur(id);
        return Response.noContent().build();
    }
}
