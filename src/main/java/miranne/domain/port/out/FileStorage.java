package miranne.domain.port.out;

/** Dosya depolama (MinIO) işlemleri için çıkış portu. */
public interface FileStorage {

    /** Dosyayı belirtilen bucket'a yükler. */
    FileUploadResult upload(String bucket, String key, byte[] content, String contentType);

    /** Dosyayı depolamadan kalıcı olarak siler. */
    void delete(String bucket, String key);

    /** Süreli erişim URL'i üretir (presigned URL). */
    String getPresignedUrl(String bucket, String key, long expirySeconds);

    record FileUploadResult(String url, String key) {
    }
}
