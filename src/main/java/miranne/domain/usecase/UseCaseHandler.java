package miranne.domain.usecase;

import jakarta.annotation.PostConstruct;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.usecase.validation.ValidationMessageResolver;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@RequiredArgsConstructor
public abstract class UseCaseHandler<O, I extends UseCase> {

    @Autowired
    private Validator validator;

    @Autowired
    private ValidationMessageResolver validationMessageResolver;

    @PostConstruct
    public void init() {
        if (validator == null) {
            throw new MiranneException(ErrorResponse.INTERNAL_ERROR);
        }
    }

    @Transactional
    public O handle(I input) {
        validate(input);
        return execute(input);
    }

    protected void validate(I input) {
        Set<ConstraintViolation<I>> violations = validator.validate(input);
        if (!violations.isEmpty()) {
            Locale locale = LocaleContextHolder.getLocale();
            String details = violations.stream()
                    .map(v -> validationMessageResolver.resolveViolation(v, locale))
                    .collect(Collectors.joining(", "));
            throw new MiranneException(ErrorResponse.VALIDATION_ERROR, details);
        }
    }

    protected abstract O execute(I input);
}
