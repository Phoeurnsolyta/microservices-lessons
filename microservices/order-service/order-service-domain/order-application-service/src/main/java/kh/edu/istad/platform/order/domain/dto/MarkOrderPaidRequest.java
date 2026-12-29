package kh.edu.istad.platform.order.domain.dto;

public record MarkOrderPaidRequest(
        String status,
        String paymentId,
        String paymentMethod,
        String transactionRef
) {}
