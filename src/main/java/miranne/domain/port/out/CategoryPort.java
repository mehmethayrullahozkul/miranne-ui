package miranne.domain.port.out;

import miranne.domain.model.category.Category;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Kategori verilerinin kalıcı depolanması ve hiyerarşik sorgulanması için çıkış portu. */
public interface CategoryPort {

    /** Kategoriyi kaydeder veya günceller. */
    Category save(Category category);

    /** Kategoriyi ID ile arar. */
    Optional<Category> findById(UUID id);

    /** Kategoriyi slug ile arar. */
    Optional<Category> findBySlug(String slug);

    /** Üst kategorisi olmayan tüm ana kategorileri listeler. */
    List<Category> findMainCategories();

    /** Belirtilen kategorinin alt kategorilerini listeler. */
    List<Category> findByParentId(UUID parentId);

    /** Kategoriye bağlı ürün olup olmadığını kontrol eder. */
    boolean hasProducts(UUID categoryId);

    /** Kategorinin alt kategorileri olup olmadığını kontrol eder. */
    boolean hasSubcategories(UUID categoryId);

    /** Kategoriyi ID ile kalıcı olarak siler. */
    void deleteById(UUID id);

    /** Belirtilen slug'ın mevcut olup olmadığını kontrol eder. */
    boolean existsBySlug(String slug);
}
