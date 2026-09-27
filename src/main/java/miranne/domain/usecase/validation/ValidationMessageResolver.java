package miranne.domain.usecase.validation;

import jakarta.validation.ConstraintViolation;
import org.springframework.context.MessageSource;
import org.springframework.context.NoSuchMessageException;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Map;

/**
 * Bir ConstraintViolation'ı, alan adı ve constraint parametreleri (min/max vb.)
 * dinamik olarak enjekte edilmiş, aktif locale'e göre bir mesaja çevirir.
 * Hem {@link miranne.domain.usecase.UseCaseHandler} (manuel validator.validate() çağrısı)
 * hem de REST katmanındaki @Valid @RequestBody akışı (MethodArgumentNotValidException)
 * aynı çözümleme mantığını kullanır.
 */
@Component
public class ValidationMessageResolver {

    private final MessageSource messageSource;

    public ValidationMessageResolver(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    public String resolveViolation(ConstraintViolation<?> violation, Locale locale) {
        String key = violation.getMessageTemplate().replace("{", "").replace("}", "");
        String fieldName = violation.getPropertyPath().toString();
        String translatedFieldName = resolveFieldName(fieldName, locale);

        Object[] extraArgs = extractOrderedAttributes(violation);
        Object[] args = new Object[extraArgs.length + 1];
        args[0] = translatedFieldName;
        System.arraycopy(extraArgs, 0, args, 1, extraArgs.length);

        try {
            return messageSource.getMessage(key, args, locale);
        } catch (NoSuchMessageException ex) {
            return translatedFieldName + ": " + violation.getMessage();
        }
    }

    private String resolveFieldName(String fieldName, Locale locale) {
        try {
            return messageSource.getMessage(fieldName, null, locale);
        } catch (NoSuchMessageException ex) {
            return fieldName;
        }
    }

    /**
     * @Size gibi min/max, @DecimalMin gibi value taşıyan constraint'lerin parametrelerini
     * messages.properties'teki {1}, {2}... sırasına (min önce, max sonra) uygun şekilde döndürür.
     * Map sırasız olduğu için sıralama attribute adına göre burada manuel sabitlenir.
     */
    private Object[] extractOrderedAttributes(ConstraintViolation<?> violation) {
        Map<String, Object> attrs = violation.getConstraintDescriptor().getAttributes();
        String annotationName = violation.getConstraintDescriptor()
                .getAnnotation().annotationType().getSimpleName();

        return switch (annotationName) {
            case "Size" -> new Object[]{attrs.get("min"), attrs.get("max")};
            case "Min" -> new Object[]{attrs.get("value")};
            case "Max" -> new Object[]{attrs.get("value")};
            case "DecimalMin" -> new Object[]{attrs.get("value")};
            case "DecimalMax" -> new Object[]{attrs.get("value")};
            default -> new Object[0];
        };
    }
}
