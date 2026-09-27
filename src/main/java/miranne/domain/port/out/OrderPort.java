package miranne.domain.port.out;

import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.order.Order;

import java.util.Optional;
import java.util.UUID;

/** Sipariş verilerinin kalıcı depolanması ve sorgulanması için çıkış portu. */
public interface OrderPort {

    /** Siparişi kaydeder veya günceller. */
    Order save(Order order);

    /** Siparişi ID ile arar. */
    Optional<Order> findById(UUID id);

    /** Siparişi sipariş numarası ile arar. */
    Optional<Order> findByOrderNumber(String orderNumber);

    /** Kullanıcının siparişlerini sayfalı olarak listeler. */
    PageResult<Order> findByUserId(UUID userId, int page, int size);

    /** Anahtar kelime ve/veya duruma göre sipariş arar. */
    PageResult<Order> search(String keyword, OrderStatus status, int page, int size);

    /** Kullanıcının toplam sipariş sayısını döner. */
    long countByUserId(UUID userId);

    /** Benzersiz sipariş numarası üretir (ALM-YYYYMMDD-XXXXXX formatında). */
    String generateOrderNumber();
}
