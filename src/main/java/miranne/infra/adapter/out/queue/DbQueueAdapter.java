package miranne.infra.adapter.out.queue;

import miranne.domain.port.out.QueuePort;
import miranne.infra.adapter.out.persistence.entity.OutboxEventEntity;
import miranne.infra.adapter.out.persistence.repository.OutboxEventJpaRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DbQueueAdapter implements QueuePort {

    private static final String STATUS_PENDING = "PENDING";

    private final OutboxEventJpaRepository outboxEventRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void enqueue(String queueName, Object payload) {
        try {
            String payloadJson = objectMapper.writeValueAsString(payload);
            OutboxEventEntity event = new OutboxEventEntity();
            event.setQueueName(queueName);
            event.setPayload(payloadJson);
            event.setStatus(STATUS_PENDING);
            event.setRetryCount(0);
            event.setMaxRetries(3);
            outboxEventRepository.save(event);
            log.debug("Event enqueued: queue={}", queueName);
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize payload for queue: {}", queueName, e);
        }
    }
}
