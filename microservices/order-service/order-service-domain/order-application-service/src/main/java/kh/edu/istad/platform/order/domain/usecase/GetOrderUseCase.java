package kh.edu.istad.platform.order.domain.usecase;

import kh.edu.istad.common.domain.valueobject.OrderId;
import kh.edu.istad.platform.order.domain.dto.OrderDetailResponse;
import kh.edu.istad.platform.order.domain.port.out.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class GetOrderUseCase {

    private final OrderRepository orderRepository;

    public Mono<OrderDetailResponse> execute(UUID orderId) {
        return orderRepository.findById(new OrderId(orderId))
                .map(order -> new OrderDetailResponse(
                        order.getId().value(),
                        "ORD-" + order.getTrackingId().value().toString().substring(0, 8).toUpperCase(),
                        order.getTrackingId().value(),
                        order.getCustomerId().value(),
                        order.getBusinessId().value(),
                        order.getPrice().amount(),
                        "USD",
                        order.getOrderStatus().name(),
                        order.getCreatedAt(),
                        order.getItems().stream()
                                .map(item -> new OrderDetailResponse.OrderItemResponse(
                                        item.getProduct().productId(),
                                        item.getProduct().name(),
                                        item.getQuantity(),
                                        item.getPrice().amount(),
                                        item.getSubTotal().amount()
                                ))
                                .toList()
                ));
    }
}
