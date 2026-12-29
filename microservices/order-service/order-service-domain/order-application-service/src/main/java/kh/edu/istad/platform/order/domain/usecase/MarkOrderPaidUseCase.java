package kh.edu.istad.platform.order.domain.usecase;

import kh.edu.istad.common.domain.valueobject.OrderId;
import kh.edu.istad.platform.order.domain.dto.MarkOrderPaidRequest;
import kh.edu.istad.platform.order.domain.port.out.OrderRepository;
import kh.edu.istad.platform.order.domain.valueobject.OrderStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class MarkOrderPaidUseCase {

    private final OrderRepository orderRepository;

    public Mono<Void> execute(UUID orderId, MarkOrderPaidRequest request) {
        return orderRepository.findById(new OrderId(orderId))
                .flatMap(order -> {
                    if (order.getOrderStatus() == OrderStatus.PAID) {
                        log.info("Order {} is already PAID (idempotent skip)", orderId);
                        return Mono.empty();
                    }
                    order.pay(); // Domain rule: PENDING -> PAID + OrderPaidEvent
                    log.info(
                            "Marking order {} PAID via {} (paymentId={}, txRef={})",
                            orderId, request.paymentMethod(), request.paymentId(), request.transactionRef()
                    );
                    return orderRepository.updateOrderStatus(order.getId(), order.getOrderStatus());
                });
    }
}
