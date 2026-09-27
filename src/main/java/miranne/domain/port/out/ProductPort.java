package miranne.domain.port.out;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Ürün verilerinin kalıcı depolanması ve sorgulanması için çıkış portu. */
public interface ProductPort {

    /** Ürünü kaydeder veya günceller. */
    Product save(Product product);

    /** Ürünü ID ile arar. */
    Optional<Product> findById(UUID id);

    /** Ürünü slug ile arar. */
    Optional<Product> findBySlug(String slug);

    /** Anahtar kelime ve/veya kategoriye göre ürün arar. */
    PageResult<Product> search(String keyword, UUID categoryId, int page, int size);

    /** Ürünü ID ile kalıcı olarak siler. */
    void deleteById(UUID id);

    /** Birden fazla ürünü ID listesi ile toplu getirir. */
    List<Product> findByIdIn(List<UUID> ids);

    /** Belirtilen slug'ın mevcut olup olmadığını kontrol eder. */
    boolean existsBySlug(String slug);
}
