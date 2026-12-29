package kh.edu.istad.platform.order.persistence.repository;

import kh.edu.istad.platform.order.persistence.entity.OrderEntity;
import org.springframework.data.r2dbc.repository.R2dbcRepository;
import org.springframework.data.r2dbc.repository.Modifying;
import org.springframework.data.r2dbc.repository.Query;
import reactor.core.publisher.Mono;

import java.util.UUID;

public interface OrderReactiveRepository extends R2dbcRepository<OrderEntity, UUID> {
    @Modifying
    @Query("UPDATE orders SET order_status = :status WHERE id = :id")
    Mono<Integer> updateStatusById(UUID id, String status);
}
