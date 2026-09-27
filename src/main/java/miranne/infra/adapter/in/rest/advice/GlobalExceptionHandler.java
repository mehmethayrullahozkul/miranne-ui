package miranne.infra.adapter.in.rest.advice;

import jakarta.validation.ConstraintViolation;
import miranne.domain.exception.ErrorDetail;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.usecase.validation.ValidationMessageResolver;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Locale;
import java.util.stream.Collectors;

@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class GlobalExceptionHandler {

    private final MessageSource messageSource;
    private final ValidationMessageResolver validationMessageResolver;

    @ExceptionHandler(MiranneException.class)
    public ResponseEntity<ApiResponse<Void>> handleMiranneException(MiranneException ex) {
        ErrorResponse error = ex.getErrorResponse();
        Locale locale = LocaleContextHolder.getLocale();
        String message = messageSource.getMessage(error.getMessageKey(), ex.getArgs(), locale);
        log.warn("Business exception: code={}, message={}", error.getCode(), message);
        return ResponseEntity
                .status(error.getHttpStatus())
                .body(ApiResponse.error(new ErrorDetail(error.getCode(), message)));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationException(MethodArgumentNotValidException ex) {
        Locale locale = LocaleContextHolder.getLocale();
        String details = ex.getBindingResult().getFieldErrors().stream()
                .map(fieldError -> resolveFieldErrorMessage(fieldError, locale))
                .collect(Collectors.joining(", "));
        String message = messageSource.getMessage(
                ErrorResponse.VALIDATION_ERROR.getMessageKey(), new Object[]{details}, locale);
        log.warn("Validation error: {}", details);
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(new ErrorDetail(ErrorResponse.VALIDATION_ERROR.getCode(), message)));
    }

    private String resolveFieldErrorMessage(FieldError fieldError, Locale locale) {
        ConstraintViolation<?> violation = fieldError.unwrap(ConstraintViolation.class);
        if (violation == null) {
            return fieldError.getField() + ": " + fieldError.getDefaultMessage();
        }
        return validationMessageResolver.resolveViolation(violation, locale);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgument(IllegalArgumentException ex) {
        Locale locale = LocaleContextHolder.getLocale();
        String message = messageSource.getMessage(
                ErrorResponse.INVALID_ARGUMENT.getMessageKey(), new Object[]{ex.getMessage()}, locale);
        log.warn("Illegal argument: {}", ex.getMessage());
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(new ErrorDetail(ErrorResponse.INVALID_ARGUMENT.getCode(), message)));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception ex) {
        Locale locale = LocaleContextHolder.getLocale();
        String message = messageSource.getMessage(
                ErrorResponse.INTERNAL_ERROR.getMessageKey(), null, locale);
        log.error("Unexpected error", ex);
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error(new ErrorDetail(ErrorResponse.INTERNAL_ERROR.getCode(), message)));
    }
}
