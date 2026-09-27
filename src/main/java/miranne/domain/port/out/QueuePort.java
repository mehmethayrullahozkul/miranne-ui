package miranne.domain.port.out;

/** Mesaj kuyruğuna gönderi ekleme işlemleri için çıkış portu. */
public interface QueuePort {

    /** Belirtilen kuyruğa yeni gönderi ekler. */
    void enqueue(String queueName, Object payload);
}
