package kh.edu.istad.platform.order.persistence.adapter;

import kh.edu.istad.common.domain.valueobject.CustomerId;
import kh.edu.istad.common.domain.valueobject.OrderId;
import kh.edu.istad.platform.order.domain.entity.Order;
import kh.edu.istad.platform.order.domain.entity.OrderItem;
import kh.edu.istad.platform.order.domain.entity.Product;
import kh.edu.istad.platform.order.domain.port.out.OrderRepository;
import kh.edu.istad.platform.order.domain.valueobject.*;
import lombok.RequiredArgsConstructor;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Repository
@RequiredArgsConstructor
public class OrderRepositoryAdapter implements OrderRepository {

    private final DatabaseClient databaseClient;

    @Override
    @Transactional
    public Mono<Order> save(Order order) {
        UUID orderId = order.getId().value();
        UUID addressId = UUID.randomUUID();
        StreetAddress address = order.getDeliveryAddress();

        Mono<Long> insertAddress = databaseClient.sql("""
                        INSERT INTO order_addresses (id, street, postal_code, city)
                        VALUES (:id, :street, :postalCode, :city)
                        """)
                .bind("id", addressId)
                .bind("street", address.street() != null ? address.street() : "")
                .bind("postalCode", address.postalCode() != null ? address.postalCode() : "")
                .bind("city", address.city() != null ? address.city() : "")
                .fetch()
                .rowsUpdated();

        Mono<Long> insertOrder = databaseClient.sql("""
                        INSERT INTO orders (id, customer_id, business_id, price, tracking_id, order_status, order_address_id)
                        VALUES (:id, :customerId, :businessId, :price, :trackingId, :orderStatus, :orderAddressId)
                        """)
                .bind("id", orderId)
                .bind("customerId", order.getCustomerId().value())
                .bind("businessId", order.getBusinessId().value())
                .bind("price", order.getPrice().amount())
                .bind("trackingId", order.getTrackingId().value())
                .bind("orderStatus", order.getOrderStatus() != null ? order.getOrderStatus().name() : OrderStatus.PENDING.name())
                .bind("orderAddressId", addressId)
                .fetch()
                .rowsUpdated();

        Flux<Long> insertItems = Flux.fromIterable(order.getItems())
                .concatMap(item -> databaseClient.sql("""
                                INSERT INTO order_items (id, order_id, product_id, quantity, price, sub_total)
                                VALUES (:id, :orderId, :productId, :quantity, :price, :subTotal)
                                """)
                        .bind("id", item.getId().value())
                        .bind("orderId", orderId)
                        .bind("productId", item.getProduct().productId())
                        .bind("quantity", item.getQuantity())
                        .bind("price", item.getPrice().amount())
                        .bind("subTotal", item.getSubTotal().amount())
                        .fetch()
                        .rowsUpdated()
                );

        return insertAddress
                .then(insertOrder)
                .thenMany(insertItems)
                .then(Mono.just(order));
    }

    @Override
    public Mono<Order> findById(OrderId orderId) {
        return databaseClient.sql("""
                        SELECT o.id, o.customer_id, o.business_id, o.price, o.tracking_id, o.order_status,
                               a.street, a.postal_code, a.city
                        FROM orders o
                        LEFT JOIN order_addresses a ON a.id = o.order_address_id
                        WHERE o.id = :orderId
                        """)
                .bind("orderId", orderId.value())
                .map((row, meta) -> new OrderRow(
                        row.get("id", UUID.class),
                        row.get("customer_id", UUID.class),
                        row.get("business_id", UUID.class),
                        row.get("price", BigDecimal.class),
                        row.get("tracking_id", UUID.class),
                        row.get("order_status", String.class),
                        row.get("street", String.class),
                        row.get("postal_code", String.class),
                        row.get("city", String.class)
                ))
                .one()
                .flatMap(orderRow -> findItemsByOrderId(orderRow.id())
                        .collectList()
                        .map(items -> toDomain(orderRow, items))
                );
    }

    @Override
    public Mono<Void> updateOrderStatus(OrderId orderId, OrderStatus status) {
        return databaseClient.sql("UPDATE orders SET order_status = :status WHERE id = :id")
                .bind("status", status.name())
                .bind("id", orderId.value())
                .fetch()
                .rowsUpdated()
                .then();
    }

    private Flux<OrderItem> findItemsByOrderId(UUID orderId) {
        return databaseClient.sql("""
                        SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price, b.product_name
                        FROM order_items oi
                        LEFT JOIN businesses b ON b.product_id = oi.product_id
                        WHERE oi.order_id = :orderId
                        """)
                .bind("orderId", orderId)
                .map((row, meta) -> {
                    Integer itemId = row.get("id", Integer.class);
                    UUID productId = row.get("product_id", UUID.class);
                    Integer quantity = row.get("quantity", Integer.class);
                    BigDecimal price = row.get("price", BigDecimal.class);
                    String productName = row.get("product_name", String.class);
                    if (productName == null || productName.isBlank()) {
                        productName = "Product " + productId.toString().substring(0, 8);
                    }
                    return OrderItem.builder()
                            .id(new OrderItemId(itemId))
                            .orderId(new OrderId(orderId))
                            .product(new Product(productId, productName))
                            .quantity(quantity)
                            .price(new Money(price))
                            .build();
                })
                .all();
    }

    private Order toDomain(OrderRow row, List<OrderItem> items) {
        return Order.builder()
                .id(new OrderId(row.id()))
                .customerId(new CustomerId(row.customerId()))
                .businessId(new BusinessId(row.businessId()))
                .deliveryAddress(new StreetAddress(
                        row.street() != null ? row.street() : "N/A",
                        row.postalCode() != null ? row.postalCode() : "12000",
                        row.city() != null ? row.city() : "Phnom Penh"
                ))
                .price(new Money(row.price()))
                .items(items)
                .trackingId(new TrackingId(row.trackingId()))
                .orderStatus(row.orderStatus() != null
                        ? OrderStatus.valueOf(row.orderStatus())
                        : OrderStatus.PENDING)
                .build();
    }

    private record OrderRow(
            UUID id,
            UUID customerId,
            UUID businessId,
            BigDecimal price,
            UUID trackingId,
            String orderStatus,
            String street,
            String postalCode,
            String city
    ) {}
}