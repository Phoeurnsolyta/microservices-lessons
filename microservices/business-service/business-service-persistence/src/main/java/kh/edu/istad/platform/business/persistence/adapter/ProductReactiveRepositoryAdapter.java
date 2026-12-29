package kh.edu.istad.platform.business.persistence.adapter;

import kh.edu.istad.platform.business.domain.dto.ProductQueryResult;
import kh.edu.istad.platform.business.domain.port.out.ProductQueryRepository;
import kh.edu.istad.platform.business.persistence.document.ProductDocument;
import kh.edu.istad.platform.business.persistence.repository.ProductMongoRepository;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Component
public class ProductReactiveRepositoryAdapter implements ProductQueryRepository {

    private final ProductMongoRepository mongoRepository;

    public ProductReactiveRepositoryAdapter(ProductMongoRepository mongoRepository) {
        this.mongoRepository = mongoRepository;
    }

    @Override
    public Flux<ProductQueryResult> findAllAvailable() {
        return mongoRepository.findByAvailableTrue().map(this::toResult);
    }

    @Override
    public Mono<ProductQueryResult> findById(UUID id) {
        return mongoRepository.findById(id).map(this::toResult);
    }

    @Override
    public Mono<ProductQueryResult> save(ProductQueryResult product) {
        ProductDocument doc = new ProductDocument(
                product.id(),
                product.businessId(),
                product.name(),
                product.description(),
                product.price(),
                product.quantity(),
                product.available()
        );
        return mongoRepository.save(doc).map(this::toResult);
    }

    private ProductQueryResult toResult(ProductDocument doc) {
        return new ProductQueryResult(
                doc.id(),
                doc.businessId(),
                doc.name(),
                doc.description(),
                doc.price(),
                doc.quantity(),
                doc.available()
        );
    }
}
