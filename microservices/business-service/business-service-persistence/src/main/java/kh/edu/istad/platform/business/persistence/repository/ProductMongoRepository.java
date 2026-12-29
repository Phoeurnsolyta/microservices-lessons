package kh.edu.istad.platform.business.persistence.repository;

import kh.edu.istad.platform.business.persistence.document.ProductDocument;
import org.springframework.data.mongodb.repository.ReactiveMongoRepository;
import reactor.core.publisher.Flux;
import java.util.UUID;

public interface ProductMongoRepository extends ReactiveMongoRepository<ProductDocument, UUID> {
    Flux<ProductDocument> findByAvailableTrue();
}
