package miranne.domain.port.out;

/** Domain event'lerin uygulama içinde yayınlanması için çıkış portu. */
public interface DomainEventPublisher {

    /** Domain event'i dinleyicilere yayınlar. */
    void publish(Object event);
}
