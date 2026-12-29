package kh.edu.istad.platform.order.domain.port.out;

import kh.edu.istad.common.domain.valueobject.OrderId;
import kh.edu.istad.platform.order.domain.entity.Order;
import kh.edu.istad.platform.order.domain.valueobject.OrderStatus;
import reactor.core.publisher.Mono;

public interface OrderRepository {

    Mono<Order> save(Order order);

    Mono<Order> findById(OrderId orderId);

    Mono<Void> updateOrderStatus(OrderId orderId, OrderStatus status);
}
