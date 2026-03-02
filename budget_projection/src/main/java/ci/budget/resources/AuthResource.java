package ci.budget.resources;

import ci.budget.business.AuthService;
import ci.budget.dtos.AuthResponseDto;
import ci.budget.dtos.LoginDto;
import ci.budget.dtos.RegisterDto;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

@Path("/api/auth")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AuthResource {

    @Inject
    AuthService authService;

    @POST
    @Path("/register")
    public Response register(RegisterDto dto) {
        AuthResponseDto result = authService.register(dto);
        if (!result.success) {
            return Response.status(Response.Status.BAD_REQUEST).entity(result).build();
        }
        return Response.ok(result).build();
    }

    @POST
    @Path("/login")
    public Response login(LoginDto dto) {
        AuthResponseDto result = authService.login(dto);
        if (!result.success) {
            return Response.status(Response.Status.UNAUTHORIZED).entity(result).build();
        }
        return Response.ok(result).build();
    }
}
