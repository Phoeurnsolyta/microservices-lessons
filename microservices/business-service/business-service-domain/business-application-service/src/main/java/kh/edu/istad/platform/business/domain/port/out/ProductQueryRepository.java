package kh.edu.istad.platform.business.domain.port.out;

import kh.edu.istad.platform.business.domain.dto.ProductQueryResult;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import java.util.UUID;

public interface ProductQueryRepository {
    Flux<ProductQueryResult> findAllAvailable();
    Mono<ProductQueryResult> findById(UUID id);
    Mono<ProductQueryResult> save(ProductQueryResult product);
}
