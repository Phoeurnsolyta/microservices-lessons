package kh.edu.istad.platform.business.domain.usecase;

import kh.edu.istad.platform.business.domain.dto.ProductQueryResult;
import kh.edu.istad.platform.business.domain.port.out.ProductQueryRepository;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Component
public class QueryProductUseCase {

    private final ProductQueryRepository productRepository;

    public QueryProductUseCase(ProductQueryRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Flux<ProductQueryResult> findAll() {
        return productRepository.findAllAvailable();
    }

    public Mono<ProductQueryResult> findById(UUID id) {
        return productRepository.findById(id);
    }

    public Mono<ProductQueryResult> create(ProductQueryResult product) {
        ProductQueryResult toSave = new ProductQueryResult(
                product.id() != null ? product.id() : UUID.randomUUID(),
                product.businessId() != null ? product.businessId() : UUID.randomUUID(),
                product.name(),
                product.description(),
                product.price(),
                product.quantity(),
                product.available()
        );
        return productRepository.save(toSave);
    }
}
