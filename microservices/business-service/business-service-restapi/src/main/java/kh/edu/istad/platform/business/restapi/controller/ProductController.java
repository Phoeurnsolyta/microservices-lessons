package kh.edu.istad.platform.business.restapi.controller;

import kh.edu.istad.platform.business.domain.dto.ProductQueryResult;
import kh.edu.istad.platform.business.domain.usecase.QueryProductUseCase;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final QueryProductUseCase queryProductUseCase;

    public ProductController(QueryProductUseCase queryProductUseCase) {
        this.queryProductUseCase = queryProductUseCase;
    }

    @GetMapping
    public Flux<ProductQueryResult> getAllProducts() {
        return queryProductUseCase.findAll();
    }

    @GetMapping("/{id}")
    public Mono<ResponseEntity<ProductQueryResult>> getProductById(@PathVariable UUID id) {
        return queryProductUseCase.findById(id)
                .map(ResponseEntity::ok)
                .defaultIfEmpty(ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<ProductQueryResult> createProduct(@RequestBody ProductQueryResult request) {
        return queryProductUseCase.create(request);
    }
}