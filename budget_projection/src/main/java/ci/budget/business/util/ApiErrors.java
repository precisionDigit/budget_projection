package ci.budget.business.util;

import javax.ws.rs.WebApplicationException;
import javax.ws.rs.core.Response;

public final class ApiErrors {

    private ApiErrors() {
    }

    public static WebApplicationException notFound(String message) {
        return new WebApplicationException(message, Response.Status.NOT_FOUND);
    }

    public static WebApplicationException badRequest(String message) {
        return new WebApplicationException(message, Response.Status.BAD_REQUEST);
    }

    public static WebApplicationException conflict(String message) {
        return new WebApplicationException(message, Response.Status.CONFLICT);
    }
}
