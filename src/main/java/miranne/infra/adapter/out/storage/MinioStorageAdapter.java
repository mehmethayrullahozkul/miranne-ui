package miranne.infra.adapter.out.storage;

import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.port.out.FileStorage;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.ByteArrayInputStream;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
@RequiredArgsConstructor
public class MinioStorageAdapter implements FileStorage {

    private final MinioClient minioClient;

    @Value("${minio.endpoint}")
    private String endpoint;

    @Override
    public FileUploadResult upload(String bucket, String key, byte[] content, String contentType) {
        try {
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucket)
                    .object(key)
                    .stream(new ByteArrayInputStream(content), content.length, -1)
                    .contentType(contentType)
                    .build());
            String url = endpoint + "/" + bucket + "/" + key;
            log.info("File uploaded: bucket={}, key={}", bucket, key);
            return new FileUploadResult(url, key);
        } catch (Exception e) {
            log.error("File upload failed: bucket={}, key={}", bucket, key, e);
            throw new MiranneException(ErrorResponse.FILE_UPLOAD_FAILED, e, "Failed to upload file to " + bucket + "/" + key);
        }
    }

    @Override
    public void delete(String bucket, String key) {
        try {
            minioClient.removeObject(RemoveObjectArgs.builder()
                    .bucket(bucket)
                    .object(key)
                    .build());
            log.info("File deleted: bucket={}, key={}", bucket, key);
        } catch (Exception e) {
            log.error("File delete failed: bucket={}, key={}", bucket, key, e);
            throw new MiranneException(ErrorResponse.FILE_UPLOAD_FAILED, e, "Failed to delete file " + bucket + "/" + key);
        }
    }

    @Override
    public String getPresignedUrl(String bucket, String key, long expirySeconds) {
        try {
            return minioClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.GET)
                    .bucket(bucket)
                    .object(key)
                    .expiry((int) expirySeconds, TimeUnit.SECONDS)
                    .build());
        } catch (Exception e) {
            log.error("Presigned URL generation failed: bucket={}, key={}", bucket, key, e);
            throw new MiranneException(ErrorResponse.FILE_UPLOAD_FAILED, e, "Failed to generate presigned URL");
        }
    }
}
