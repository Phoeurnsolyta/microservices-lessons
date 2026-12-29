package kh.edu.istad.platform.order.domain.dto;

import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.UUID;

public record OrderDetailResponse(
        UUID id,
        String orderNumber,
        UUID trackingId,
        UUID customerId,
        UUID businessId,
        BigDecimal totalAmount,
        String currency,
        String status,
        ZonedDateTime createdAt,
        List<OrderItemResponse> items
) {
    public record OrderItemResponse(
            UUID productId,
            String productName,
            int quantity,
            BigDecimal price,
            BigDecimal subTotal
    ) {}
}
