package kh.edu.istad.platform.order.restapi.controller;

import kh.edu.istad.platform.order.domain.dto.CreateOrderCommand;
import kh.edu.istad.platform.order.domain.dto.CreateOrderResult;
import kh.edu.istad.platform.order.domain.dto.MarkOrderPaidRequest;
import kh.edu.istad.platform.order.domain.dto.OrderDetailResponse;
import kh.edu.istad.platform.order.domain.usecase.CreateOrderUseCase;
import kh.edu.istad.platform.order.domain.usecase.GetOrderUseCase;
import kh.edu.istad.platform.order.domain.usecase.MarkOrderPaidUseCase;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/orders")
public class OrderController {

    private final CreateOrderUseCase createOrderUseCase;
    private final GetOrderUseCase getOrderUseCase;
    private final MarkOrderPaidUseCase markOrderPaidUseCase;

    @Value("${app.internal-api-key:istad-payment-internal-secret-2026}")
    private String internalApiKey;

    @PostMapping
    public Mono<ResponseEntity<CreateOrderResult>> createOrder(
            @RequestBody CreateOrderCommand command
    ) {
        return createOrderUseCase.execute(command)
                .map(result ->
                        ResponseEntity.status(HttpStatus.CREATED)
                                .body(result)
                );
    }

    @GetMapping("/{orderId}")
    public Mono<ResponseEntity<OrderDetailResponse>> getOrderById(
            @PathVariable UUID orderId
    ) {
        return getOrderUseCase.execute(orderId)
                .map(ResponseEntity::ok)
                .defaultIfEmpty(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{orderId}/payment-status")
    public Mono<ResponseEntity<Void>> updatePaymentStatus(
            @PathVariable UUID orderId,
            @RequestHeader(value = "X-Internal-Api-Key", required = false) String apiKey,
            @RequestBody MarkOrderPaidRequest request
    ) {
        if (!internalApiKey.equals(apiKey)) {
            return Mono.just(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
        }
        return markOrderPaidUseCase.execute(orderId, request)
                .thenReturn(ResponseEntity.noContent().build());
    }
}
