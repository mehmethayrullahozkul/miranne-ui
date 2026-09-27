package miranne.domain.exception;

public class MiranneException extends RuntimeException {

    private final ErrorResponse errorResponse;
    private final Object[] args;

    public MiranneException(ErrorResponse errorResponse) {
        super(errorResponse.getMessageKey());
        this.errorResponse = errorResponse;
        this.args = new Object[0];
    }

    public MiranneException(ErrorResponse errorResponse, Object... args) {
        super(errorResponse.getMessageKey());
        this.errorResponse = errorResponse;
        this.args = args;
    }

    public MiranneException(ErrorResponse errorResponse, Throwable cause, Object... args) {
        super(errorResponse.getMessageKey(), cause);
        this.errorResponse = errorResponse;
        this.args = args;
    }

    public ErrorResponse getErrorResponse() {
        return errorResponse;
    }

    public Object[] getArgs() {
        return args;
    }

    public int getHttpStatus() {
        return errorResponse.getHttpStatus();
    }
}
